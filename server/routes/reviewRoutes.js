import express from 'express';
import { createReview, getProductReviews, checkCanReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/can-review/:productId', protect, checkCanReview);
router.get('/product/:id', getProductReviews);

export default router;
