import express from 'express';
import { 
  registerUser, 
  sendRegistrationOtp, 
  verifyRegistrationOtp, 
  resendRegistrationOtp, 
  loginUser, 
  getUserProfile, 
  deactivateAccount, 
  forgotPassword, 
  resetPassword 
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/send-registration-otp', sendRegistrationOtp);
router.post('/verify-registration-otp', verifyRegistrationOtp);
router.post('/resend-registration-otp', resendRegistrationOtp);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/profile', protect, getUserProfile);
router.post('/deactivate', protect, deactivateAccount);

export default router;
