import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  villaId: { type: mongoose.Schema.Types.ObjectId, ref: "Villa", required: true },
  guestId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  totalPrice: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"], 
    default: "PENDING" 
  },
  paymentId: { type: String },
  payoutStatus: { 
    type: String, 
    enum: ["PENDING", "RELEASED", "FAILED"], 
    default: "PENDING" 
  },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

export const Booking = mongoose.model("Booking", bookingSchema);
