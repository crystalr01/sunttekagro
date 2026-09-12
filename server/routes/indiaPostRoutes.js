import express from 'express';
import {
  checkStatus,
  searchPincodeHandler,
  calculateTariffHandler,
  bookConsignmentHandler,
  generateLabelHandler,
  trackConsignmentHandler,
  handleWebhookHandler
} from '../controllers/indiaPostController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Logistics Status & Diagnostics
router.get('/status', protect, admin, checkStatus);

// Pincode Search & Verification
router.get('/pincode/:pincode', searchPincodeHandler);

// Tariff Calculation
router.post('/tariff', protect, admin, calculateTariffHandler);

// Consignment Booking
router.post('/book', protect, admin, bookConsignmentHandler);

// Shipping Label Generation
router.post('/label', protect, admin, generateLabelHandler);

// Consignment Tracking (Public for customers and admins)
router.get('/track/:trackingNumber', trackConsignmentHandler);

// India Post Webhook for delivery event updates
router.post('/webhook', handleWebhookHandler);

export default router;
