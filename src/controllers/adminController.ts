import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { User } from "../models/User.ts";
import { Villa } from "../models/Villa.ts";
import { Booking } from "../models/Booking.ts";
import { AuditLog } from "../models/AuditLog.ts";
import jwt from "jsonwebtoken";

// Middleware to verify admin
const verifyAdmin = async (req: Request) => {
  const token = req.cookies.token;
  if (!token) return false;
  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || "secret");
    const user = await User.findById(decoded.id);
    return user?.role === "ADMIN";
  } catch {
    return false;
  }
};

// Get Admin Stats
export const getStats = asyncHandler(async (req: Request, res: Response) => {
  if (!(await verifyAdmin(req))) {
    res.status(403).json({ success: false, message: "Admin access required" });
    return;
  }

  const [totalUsers, totalVillas, totalBookings, revenueData] = await Promise.all([
    User.countDocuments({ isDeleted: false }),
    Villa.countDocuments({ isDeleted: false }),
    Booking.countDocuments({ isDeleted: false }),
    Booking.aggregate([
      { $match: { status: "COMPLETED", isDeleted: false } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } }
    ])
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalVillas,
      totalBookings,
      revenue: revenueData[0]?.total || 0,
    }
  });
});

// Promote User to Admin
export const promoteToAdmin = asyncHandler(async (req: Request, res: Response) => {
  if (!(await verifyAdmin(req))) {
    res.status(403).json({ success: false, message: "Admin access required" });
    return;
  }

  const { email } = req.body;
  const user = await User.findOne({ email, isDeleted: false });

  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }

  user.role = "ADMIN";
  await user.save();

  // Audit Log
  await AuditLog.create({
    userId: (req as any).user?._id, // Assuming auth middleware sets this
    action: "PROMOTE_TO_ADMIN",
    entityType: "USER",
    entityId: user._id,
    details: { promotedEmail: email },
    ipAddress: req.ip,
  });

  res.json({ success: true, message: `User ${email} promoted to Admin` });
});
