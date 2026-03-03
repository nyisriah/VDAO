import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { BookingService } from '../services/bookingService';
import { AuditService } from '../services/auditService';
import asyncHandler from 'express-async-handler';

export class BookingController {
  static createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const booking = await BookingService.createBooking(req.user._id, req.body);
    await AuditService.log(req, 'BOOKING_CREATE', 'Booking', booking._id.toString());
    res.status(201).json({ success: true, data: booking });
  });

  static initiatePayment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await BookingService.initiatePayment(req.params.id, req.user._id, req.body.method);
    await AuditService.log(req, 'PAYMENT_INITIATE', 'Booking', req.params.id);
    res.status(200).json({ success: true, data: result });
  });

  static webhook = asyncHandler(async (req: AuthRequest, res: Response) => {
    const signature = req.headers['x-xendit-signature'] as string;
    const { external_id, status, details } = req.body;
    
    const result = await BookingService.handlePaymentWebhook(external_id, status, req.body, signature);
    
    await AuditService.log(req, 'PAYMENT_WEBHOOK', 'Payment', result._id.toString(), { status });
    
    res.status(200).json({ success: true, data: result });
  });

  static getMyBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const bookings = await BookingService.getMyBookings(req.user._id);
    res.status(200).json({ success: true, data: bookings });
  });

  static getVillaBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
    const bookings = await BookingService.getVillaBookings(req.params.villaId, req.user._id);
    res.status(200).json({ success: true, data: bookings });
  });

  static cancelBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
    const booking = await BookingService.cancelBooking(req.params.id, req.user._id, req.user.role);
    await AuditService.log(req, 'BOOKING_CANCEL', 'Booking', booking._id.toString());
    res.status(200).json({ success: true, data: booking });
  });
}
