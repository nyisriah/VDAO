import Booking, { BookingStatus, PaymentMethod, PayoutStatus } from '../models/Booking';
import Villa from '../models/Villa';
import Payment, { PaymentStatus } from '../models/Payment';
import { AppError } from '../utils/AppError';
import { differenceInDays } from 'date-fns';
import mongoose from 'mongoose';
import crypto from 'crypto';
import logger from '../utils/logger';

export class BookingService {
  static async createBooking(userId: string, bookingData: any) {
    const { villaId, dateStart, dateEnd } = bookingData;
    const start = new Date(dateStart);
    const end = new Date(dateEnd);

    // Start Session for Transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const villa = await Villa.findOne({ _id: villaId, isDeleted: false }).session(session);
      if (!villa) throw new AppError('Villa not found', 404);

      if (villa.hostId.toString() === userId) {
        throw new AppError('You cannot book your own villa', 400);
      }

      // Overlap Protection INSIDE Transaction
      const overlap = await Booking.findOne({
        villaId,
        isDeleted: false,
        status: { $in: [BookingStatus.CONFIRMED, BookingStatus.WAITING_PAYMENT] },
        $or: [
          { dateStart: { $lt: end }, dateEnd: { $gt: start } }
        ]
      }).session(session);

      if (overlap) {
        throw new AppError('Villa is already booked for the selected dates', 400);
      }

      const days = differenceInDays(end, start);
      if (days <= 0) throw new AppError('Invalid date range', 400);

      let pricePerNight = villa.pricing.weekday;
      const seasonal = villa.seasonalPricing.find(s => start >= s.startDate && start <= s.endDate);
      if (seasonal) pricePerNight = seasonal.price;

      const totalPrice = days * pricePerNight;
      const commissionPercentage = villa.isDaoVilla ? 0 : 15;
      const commissionAmount = (totalPrice * commissionPercentage) / 100;
      const hostPayout = totalPrice - commissionAmount;

      const booking = await Booking.create([{
        villaId,
        userId,
        dateStart: start,
        dateEnd: end,
        totalPrice,
        commissionAmount,
        hostPayout,
        status: BookingStatus.PENDING_APPROVAL,
        payoutStatus: PayoutStatus.PENDING
      }], { session });

      await session.commitTransaction();
      return booking[0];
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async initiatePayment(bookingId: string, userId: string, method: PaymentMethod) {
    const booking = await Booking.findOne({ _id: bookingId, isDeleted: false }).populate('villaId');
    if (!booking) throw new AppError('Booking not found', 404);

    if (booking.userId.toString() !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (booking.status !== BookingStatus.PENDING_APPROVAL) {
      throw new AppError(`Cannot pay for booking in ${booking.status} status`, 400);
    }

    const villa: any = booking.villaId;
    let finalAmount = booking.totalPrice;
    if (method === PaymentMethod.CRYPTO && villa.isDaoVilla) {
      finalAmount = finalAmount * 0.9;
    }

    booking.paymentMethod = method;
    booking.status = BookingStatus.WAITING_PAYMENT;
    await booking.save();

    const externalId = `INV-${booking._id}-${Date.now()}`;
    const payment = await Payment.create({
      bookingId: booking._id,
      amount: finalAmount,
      method,
      externalId,
      status: PaymentStatus.PENDING
    });

    booking.paymentId = payment._id as any;
    await booking.save();

    return { booking, payment };
  }

  static async verifyXenditWebhook(signature: string, payload: any) {
    const webhookSecret = process.env.XENDIT_WEBHOOK_SECRET;
    if (!webhookSecret) {
      logger.error('XENDIT_WEBHOOK_SECRET missing');
      return false;
    }

    // 1. Validate timestamp freshness (Prevent Replay Attacks)
    // Xendit usually sends 'created' or 'updated' in the payload
    const eventTime = payload.created || payload.updated;
    if (eventTime) {
      const eventDate = new Date(eventTime);
      const now = new Date();
      const diffMinutes = Math.abs(now.getTime() - eventDate.getTime()) / (1000 * 60);
      
      if (diffMinutes > 10) { // Reject if older than 10 minutes
        logger.warn('Webhook rejected: Timestamp too old');
        return false;
      }
    }

    try {
      const hmac = crypto.createHmac('sha256', webhookSecret);
      const expectedSignature = hmac.update(JSON.stringify(payload)).digest('hex');
      
      // Constant time comparison to prevent timing attacks
      return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      );
    } catch (err) {
      logger.error('Webhook verification error', err);
      return false;
    }
  }

  static async handlePaymentWebhook(externalId: string, status: PaymentStatus, details: any, signature?: string) {
    // 1. Signature Verification (MANDATORY for production)
    if (!signature) {
      logger.warn(`Webhook received without signature for ${externalId}`);
      throw new AppError('Missing signature', 401);
    }

    const isValid = await this.verifyXenditWebhook(signature, details);
    if (!isValid) {
      logger.warn(`Invalid webhook signature attempt for ${externalId}`);
      throw new AppError('Invalid signature', 401);
    }

    const payment = await Payment.findOne({ externalId });
    if (!payment) throw new AppError('Payment record not found', 404);

    if (payment.status === PaymentStatus.COMPLETED) {
      return payment;
    }

    payment.status = status;
    payment.details = details;
    await payment.save();

    if (status === PaymentStatus.COMPLETED) {
      const booking = await Booking.findByIdAndUpdate(payment.bookingId, { 
        status: BookingStatus.CONFIRMED,
        payoutStatus: PayoutStatus.PENDING
      }, { new: true });
      
      logger.info(`Booking ${payment.bookingId} confirmed via verified payment ${externalId}`);
    }

    return payment;
  }

  static async getMyBookings(userId: string) {
    return await Booking.find({ userId, isDeleted: false })
      .populate('villaId')
      .sort({ createdAt: -1 });
  }

  static async getVillaBookings(villaId: string, hostId: string) {
    const villa = await Villa.findOne({ _id: villaId, hostId });
    if (!villa) throw new AppError('Villa not found or unauthorized', 404);

    return await Booking.find({ villaId, isDeleted: false })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
  }

  static async cancelBooking(bookingId: string, userId: string, userRole: string) {
    const booking = await Booking.findOne({ _id: bookingId, isDeleted: false });
    if (!booking) throw new AppError('Booking not found', 404);

    // 1. Ownership Check
    const villa = await Villa.findById(booking.villaId);
    if (!villa) throw new AppError('Villa not found', 404);

    const isGuest = booking.userId.toString() === userId;
    const isHost = villa.hostId.toString() === userId;
    const isAdmin = userRole === 'ADMIN';

    if (!isGuest && !isHost && !isAdmin) {
      throw new AppError('Unauthorized: You can only cancel your own bookings', 403);
    }

    // 2. Status Check
    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError('Booking is already cancelled', 400);
    }

    // 3. Date Check (Strict Policy)
    const now = new Date();
    const checkInDate = new Date(booking.dateStart);
    
    if (now >= checkInDate) {
      throw new AppError('Cannot cancel after check-in date', 400);
    }

    // 4. Confirmed Booking Policy
    if (booking.status === BookingStatus.CONFIRMED) {
      // Hosts cannot cancel confirmed bookings arbitrarily
      if (isHost && !isAdmin) {
        throw new AppError('Hosts cannot cancel confirmed bookings. Please contact admin.', 400);
      }

      // Guests have a 48h limit
      if (isGuest) {
        const daysUntilCheckIn = differenceInDays(checkInDate, now);
        if (daysUntilCheckIn < 2) {
          throw new AppError('Confirmed bookings cannot be cancelled less than 48 hours before check-in', 400);
        }
      }
    }

    booking.status = BookingStatus.CANCELLED;
    await booking.save();
    
    logger.info(`Booking ${bookingId} cancelled by user ${userId} (${userRole})`);
    return booking;
  }
}
