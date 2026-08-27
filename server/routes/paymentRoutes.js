import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createPaymentSession, verifyPayment } from '../controllers/paymentController.js';

const router = express.Router();

router.post('/create', protect, createPaymentSession);
router.post('/verify', protect, verifyPayment);

export default router;
