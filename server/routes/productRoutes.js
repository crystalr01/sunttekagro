import express from 'express';
import { getProducts, getProductBySlug, createProduct, updateProduct, deleteProduct, generateProductQr } from '../controllers/productController.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);
router.post('/:id/qrcode', generateProductQr);

export default router;
