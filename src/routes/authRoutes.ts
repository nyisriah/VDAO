import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema, tonLoginChallengeSchema, tonLoginVerifySchema, updateProfileSchema, changePasswordSchema, applyHostSchema, handleHostRequestSchema } from '../validations/authValidation';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts, please try again after 15 minutes'
});

const hostApplyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many host applications, please try again after an hour'
});

router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/ton-challenge', authLimiter, validate(tonLoginChallengeSchema), AuthController.getTonChallenge);
router.post('/ton-verify', authLimiter, validate(tonLoginVerifySchema), AuthController.verifyTonLogin);
router.post('/logout', AuthController.logout);
router.get('/me', authenticate, AuthController.getMe);
router.patch('/update-profile', authenticate, validate(updateProfileSchema), AuthController.updateProfile);
router.patch('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);

// Host Application Flow
router.post('/apply-host', authenticate, hostApplyLimiter, validate(applyHostSchema), AuthController.applyForHost);
router.get('/host-requests', authenticate, authorize('ADMIN'), AuthController.getHostRequests);
router.patch('/host-requests/:id', authenticate, authorize('ADMIN'), validate(handleHostRequestSchema), AuthController.handleHostRequest);

export default router;
