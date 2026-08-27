import express from 'express';
import { registerUser, loginUser, getUserProfile, deactivateAccount } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.post('/deactivate', protect, deactivateAccount);

export default router;
