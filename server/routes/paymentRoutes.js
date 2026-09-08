import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createPaymentSession, verifyPayment, cancelPayment } from '../controllers/paymentController.js';

const router = express.Router();

router.post('/create', protect, createPaymentSession);
router.post('/verify', protect, verifyPayment);
router.post('/cancel', protect, cancelPayment);

export default router;
