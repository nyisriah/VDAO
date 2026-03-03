import AuditLog from '../models/AuditLog';
import { Request } from 'express';
import logger from '../utils/logger';

export class AuditService {
  static async log(req: Request, action: string, entityType: string, entityId?: string, details?: any) {
    try {
      const userId = (req as any).user?._id;
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];

      await AuditLog.create({
        userId,
        action,
        entityType,
        entityId,
        ipAddress,
        userAgent,
        details,
        timestamp: new Date()
      });

      logger.info(`Audit Log: ${action} - ${entityType} - ${entityId} by ${userId || 'Anonymous'}`);
    } catch (error) {
      logger.error('Failed to create audit log', error);
    }
  }
}
