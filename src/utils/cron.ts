import cron from 'node-cron';
import Booking, { BookingStatus } from '../models/Booking';
import { subMinutes } from 'date-fns';

export const setupCronJobs = () => {
  // Every 10 minutes, expire bookings that haven't been paid within 30 minutes
  cron.schedule('*/10 * * * *', async () => {
    console.log('Running Booking Expiration Job...');
    
    const expiryTime = subMinutes(new Date(), 30);
    
    try {
      const result = await Booking.updateMany(
        {
          status: BookingStatus.WAITING_PAYMENT,
          updatedAt: { $lt: expiryTime }
        },
        {
          $set: { status: BookingStatus.EXPIRED }
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`Expired ${result.modifiedCount} bookings.`);
      }
    } catch (error) {
      console.error('Error in Booking Expiration Job:', error);
    }
  });
};
