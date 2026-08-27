import express from 'express';
import { addRecentlyViewed, getRecentlyViewed, adminGetUsers, getUserAddresses, addAddress, updateAddress, deleteAddress } from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/recently-viewed', protect, addRecentlyViewed);
router.get('/recently-viewed', protect, getRecentlyViewed);
router.get('/admin/customers', protect, admin, adminGetUsers);

router.route('/addresses')
  .get(protect, getUserAddresses)
  .post(protect, addAddress);

router.route('/addresses/:id')
  .put(protect, updateAddress)
  .delete(protect, deleteAddress);
export default router;
