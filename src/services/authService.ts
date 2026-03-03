import User, { UserRole } from '../models/User';
import HostRequest, { HostRequestStatus } from '../models/HostRequest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import nacl from 'tweetnacl';
import * as naclUtil from 'tweetnacl-util';
import { AppError } from '../utils/AppError';
import { Response } from 'express';

export class AuthService {
  static async register(userData: any) {
    const { name, email, password } = userData;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('Email already exists', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: UserRole.GUEST
    });

    return user;
  }

  static async login(credentials: any) {
    const { email, password } = credentials;
    
    const user = await User.findOne({ email, isDeleted: false }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password!))) {
      throw new AppError('Incorrect email or password', 401);
    }

    if (user.isSuspended) {
      throw new AppError('Account suspended', 403);
    }

    return user;
  }

  static async getTonChallenge(walletAddress: string) {
    const nonce = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes TTL
    
    await User.findOneAndUpdate(
      { walletAddress },
      { authNonce: nonce, authNonceExpires: expires },
      { upsert: true, new: true }
    );

    return { nonce };
  }

  static async verifyTonLogin(walletAddress: string, signature: string, publicKey: string) {
    const user = await User.findOne({ walletAddress, isDeleted: false }).select('+authNonce +authNonceExpires');
    if (!user || !user.authNonce || !user.authNonceExpires) {
      throw new AppError('Challenge not found. Please request a nonce first.', 400);
    }

    // Check TTL
    if (new Date() > user.authNonceExpires) {
      throw new AppError('Nonce expired. Please request a new one.', 400);
    }

    try {
      const message = Buffer.from(user.authNonce);
      const signatureBuffer = naclUtil.decodeBase64(signature);
      const publicKeyBuffer = naclUtil.decodeBase64(publicKey);

      const isValid = nacl.sign.detached.verify(message, signatureBuffer, publicKeyBuffer);
      if (!isValid) {
        throw new AppError('Invalid signature', 401);
      }

      // Mark nonce as used (Clear it)
      user.authNonce = undefined;
      user.authNonceExpires = undefined;
      
      if (!user.name) {
        user.name = `TON User ${walletAddress.slice(0, 6)}`;
        user.email = `${walletAddress}@ton.local`;
      }
      
      await user.save();

      return user;
    } catch (err) {
      throw new AppError('Cryptographic verification failed', 401);
    }
  }

  static async updateProfile(userId: string, updateData: any) {
    const { name, email } = updateData;
    
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new AppError('Email already exists', 400);
      }
      user.email = email;
    }

    if (name) user.name = name;
    
    await user.save();
    return user;
  }

  static async changePassword(userId: string, passwordData: any) {
    const { currentPassword, newPassword } = passwordData;
    
    const user = await User.findById(userId).select('+password');
    if (!user || !user.password) {
      throw new AppError('User not found or password not set', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new AppError('Current password incorrect', 401);
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
  }

  static async applyForHost(userId: string, reason: string) {
    const existingRequest = await HostRequest.findOne({ userId, status: HostRequestStatus.PENDING });
    if (existingRequest) {
      throw new AppError('You already have a pending host request', 400);
    }

    const user = await User.findById(userId);
    if (user?.role === UserRole.HOST) {
      throw new AppError('You are already a host', 400);
    }

    return await HostRequest.create({ userId, reason });
  }

  static async getHostRequests() {
    return await HostRequest.find().populate('userId', 'name email');
  }

  static async handleHostRequest(requestId: string, status: HostRequestStatus, adminNote?: string) {
    const request = await HostRequest.findById(requestId);
    if (!request) {
      throw new AppError('Request not found', 404);
    }

    if (request.status !== HostRequestStatus.PENDING) {
      throw new AppError('Request already handled', 400);
    }

    request.status = status;
    request.adminNote = adminNote;
    await request.save();

    if (status === HostRequestStatus.APPROVED) {
      await User.findByIdAndUpdate(request.userId, { role: UserRole.HOST });
    }

    return request;
  }

  static sendTokenResponse(user: any, res: Response) {
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    const cookieOptions = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const
    };

    res.cookie('token', token, cookieOptions);

    return {
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress
      }
    };
  }
}
