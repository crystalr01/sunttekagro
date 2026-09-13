import express from 'express';
import {
  getGifts,
  getGiftById,
  createGift,
  updateGift,
  deleteGift,
  toggleGiftStatus,
  evaluateGifts
} from '../controllers/giftController.js';

const router = express.Router();

router.route('/')
  .get(getGifts)
  .post(createGift);

router.post('/evaluate', evaluateGifts);

router.patch('/:id/toggle', toggleGiftStatus);

router.route('/:id')
  .get(getGiftById)
  .put(updateGift)
  .delete(deleteGift);

export default router;
