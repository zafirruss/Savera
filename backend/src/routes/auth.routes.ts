import { Router } from 'express';
import { register, login, refreshToken, sendOtp, verifyOtp, getMe, googleCallback, forgotPassword } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/otp/send', sendOtp);
router.post('/otp/verify', verifyOtp);
router.get('/me', authenticate, getMe);
router.post('/forgot-password', forgotPassword);
router.get('/google', (req, res) => res.json({ message: 'Configure Google OAuth with passport' }));
router.get('/google/callback', googleCallback);
export default router;
