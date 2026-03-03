import jwt from 'jsonwebtoken';
import User from '../models/User';
import { AppError } from '../utils/AppError';
import { Request, Response, NextFunction } from 'express';
import asyncHandler from 'express-async-handler';

export interface AuthRequest extends Request {
  user?: any;
}

export const authenticate = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
  let token;
  
  // 1. Read token from HttpOnly Cookie
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } 
  // 2. Fallback to Authorization header (for mobile/API clients)
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return next(new AppError('JWT_SECRET is not defined in environment variables', 500));
  }

  try {
    const decoded: any = jwt.verify(token, jwtSecret);

    const currentUser = await User.findOne({ _id: decoded.id, isDeleted: false });
    if (!currentUser) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (currentUser.isSuspended) {
      return next(new AppError('Your account has been suspended.', 403));
    }

    req.user = currentUser;
    next();
  } catch (err) {
    return next(new AppError('Invalid token or token expired', 401));
  }
});

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};
