import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import prisma from './config/prisma.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import userRoutes from './routes/userRoutes.js';
import subscriberRoutes from './routes/subscriberRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import indiaPostRoutes from './routes/indiaPostRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import settingRoutes from './routes/settingRoutes.js';
import giftRoutes from './routes/giftRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { initCleanupJob } from './jobs/cleanupJob.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root .env first, then local .env if available
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();

// Initialize background jobs
initCleanupJob();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl}`);
  next();
});

const ensureAdminExists = async () => {
  try {
    const password = await bcrypt.hash('admin123', 10);
    const emails = ['admin@sunttekagro.com', 'admin@sunttekagriculture.com'];
    for (const email of emails) {
      await prisma.user.upsert({
        where: { email },
        update: { role: 'ADMIN', password },
        create: { name: 'Admin User', email, password, role: 'ADMIN' }
      });
    }
    console.log('✅ Admin users ensured successfully.');
  } catch (err) {
    console.error('Error ensuring admin user:', err.message);
  }
};

const ensureInitialStoreExists = async () => {
  try {
    const count = await prisma.store.count();
    if (count === 0) {
      await prisma.store.create({
        data: {
          name: 'Sunttekagro HQ & Flagship Store',
          city: 'Sangli',
          address: 'SUNTTEK AGRICULTURE PRODUCTS, Sankalp Enclave, Shop No-7, 100 footi Road, Visharambhag Sangli',
          phone: '+91 9372219396',
          mapsUrl: 'https://maps.google.com/?q=Sankalp+Enclave+Vishrambag+Sangli',
          hours: '10:00 AM - 9:00 PM'
        }
      });
      console.log('✅ Initial Sangli store created in database.');
    }
  } catch (err) {
    console.error('Error ensuring initial store:', err.message);
  }
};

const cleanProductSubtitles = async () => {
  try {
    const updated = await prisma.product.updateMany({
      where: {
        subtitle: {
          contains: 'Stunning indoor plant for your space'
        }
      },
      data: {
        subtitle: null
      }
    });
    if (updated.count > 0) {
      console.log(`✅ Cleaned ${updated.count} products with default subtitle in database.`);
    }
  } catch (err) {
    console.error('Error cleaning product subtitles:', err.message);
  }
};

// Create a base router for all API routes
const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/orders', orderRoutes);
apiRouter.use('/payments', paymentRoutes);
apiRouter.use('/coupons', couponRoutes);
apiRouter.use('/reviews', reviewRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/subscribers', subscriberRoutes);
apiRouter.use('/stores', storeRoutes);
apiRouter.use('/india-post', indiaPostRoutes);
apiRouter.use('/offers', offerRoutes);
apiRouter.use('/settings', settingRoutes);
apiRouter.use('/gifts', giftRoutes);

// Mount on both /api (for local dev) and / (for Vercel serverless functions where /api is stripped)
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Health Check
apiRouter.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Sunttekagro Node.js + Express + PostgreSQL API Server is running 🌿' });
});

apiRouter.get('/setup-admin', async (req, res) => {
  await ensureAdminExists();
  await ensureInitialStoreExists();
  await cleanProductSubtitles();
  res.json({ status: 'ok', message: 'Admin accounts and initial store created/updated.' });
});

// Error Handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

app.listen(PORT, async () => {
  console.log(`🚀 Sunttekagro Express API Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  await ensureAdminExists();
  await ensureInitialStoreExists();
  await cleanProductSubtitles();
});

export default app;
