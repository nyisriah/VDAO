import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  walletAddress: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true, sparse: true },
  password: { type: String },
  name: { type: String },
  role: { type: String, enum: ["GUEST", "HOST", "ADMIN"], default: "GUEST" },
  profilePicture: { type: String },
  phoneNumber: { type: String },
  bio: { type: String },
  authNonce: { type: String },
  authNonceExpires: { type: Date },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
