import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AuthService } from '../services/authService';
import { AuditService } from '../services/auditService';
import asyncHandler from 'express-async-handler';

export class AuthController {
  static register = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.register(req.body);
    await AuditService.log(req, 'USER_REGISTER', 'User', user._id.toString());
    const response = AuthService.sendTokenResponse(user, res);
    res.status(201).json(response);
  });

  static login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.login(req.body);
    await AuditService.log(req, 'USER_LOGIN', 'User', user._id.toString());
    const response = AuthService.sendTokenResponse(user, res);
    res.status(200).json(response);
  });

  static getTonChallenge = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AuthService.getTonChallenge(req.body.walletAddress);
    res.status(200).json({ success: true, data: result });
  });

  static verifyTonLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.verifyTonLogin(
      req.body.walletAddress,
      req.body.signature,
      req.body.publicKey
    );
    await AuditService.log(req, 'TON_LOGIN', 'User', user._id.toString());
    const response = AuthService.sendTokenResponse(user, res);
    res.status(200).json(response);
  });

  static logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    res.status(200).json({ success: true, message: 'Logged out' });
  });

  static getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        walletAddress: req.user.walletAddress
      }
    });
  });

  static updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.updateProfile(req.user._id, req.body);
    await AuditService.log(req, 'UPDATE_PROFILE', 'User', user._id.toString());
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress
      }
    });
  });

  static changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    await AuthService.changePassword(req.user._id, req.body);
    await AuditService.log(req, 'CHANGE_PASSWORD', 'User', req.user._id.toString());
    res.status(200).json({ success: true, message: 'Password updated successfully' });
  });

  static applyForHost = asyncHandler(async (req: AuthRequest, res: Response) => {
    const request = await AuthService.applyForHost(req.user._id, req.body.reason);
    await AuditService.log(req, 'APPLY_HOST', 'HostRequest', request._id.toString());
    res.status(201).json({ success: true, data: request });
  });

  static getHostRequests = asyncHandler(async (req: AuthRequest, res: Response) => {
    const requests = await AuthService.getHostRequests();
    res.status(200).json({ success: true, data: requests });
  });

  static handleHostRequest = asyncHandler(async (req: AuthRequest, res: Response) => {
    const request = await AuthService.handleHostRequest(req.params.id, req.body.status, req.body.adminNote);
    await AuditService.log(req, 'HANDLE_HOST_REQUEST', 'HostRequest', request._id.toString());
    res.status(200).json({ success: true, data: request });
  });
}
