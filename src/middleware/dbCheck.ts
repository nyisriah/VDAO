import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';

export const dbCheck = (req: Request, res: Response, next: NextFunction) => {
  const state = mongoose.connection.readyState;
  if (state !== 1) {
    logger.warn(`Database not ready (readyState: ${state}). Blocking request to ${req.originalUrl}`);
    return next(new AppError('Database connection is not established. Please check MONGODB_URI.', 503));
  }
  next();
};
