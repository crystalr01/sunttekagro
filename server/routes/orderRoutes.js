import express from 'express';
import { 
  createOrder, 
  getMyOrders, 
  getOrderById, 
  updateOrderStatus, 
  cancelOrder, 
  getAllOrders,
  sendOrderOtp,
  verifyOrderOtp
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/send-otp', protect, sendOrderOtp);
router.post('/verify-otp', protect, verifyOrderOtp);
router.post('/', protect, createOrder);
router.get('/', protect, admin, getAllOrders);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);

export default router;
