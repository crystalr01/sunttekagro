import express from 'express';
import { addRecentlyViewed, getRecentlyViewed, adminGetUsers } from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/recently-viewed', protect, addRecentlyViewed);
router.get('/recently-viewed', protect, getRecentlyViewed);
router.get('/admin/customers', protect, admin, adminGetUsers);

export default router;
