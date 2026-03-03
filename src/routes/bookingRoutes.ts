import { Router } from 'express';
import { BookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBookingSchema, initiatePaymentSchema } from '../validations/authValidation';

const router = Router();

router.use(authenticate);

router.get('/my', BookingController.getMyBookings);
router.get('/villa/:villaId', BookingController.getVillaBookings);
router.post('/', validate(createBookingSchema), BookingController.createBooking);
router.post('/:id/pay', validate(initiatePaymentSchema), BookingController.initiatePayment);
router.patch('/:id/cancel', BookingController.cancelBooking);

export default router;
