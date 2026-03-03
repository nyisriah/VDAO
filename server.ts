import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { createServer as createViteServer } from 'vite';

import authRoutes from './src/routes/authRoutes';
import villaRoutes from './src/routes/villaRoutes';
import bookingRoutes from './src/routes/bookingRoutes';
import blogRoutes from './src/routes/blogRoutes';
import blogAdminRoutes from './src/routes/blogAdminRoutes';
import { errorHandler } from './src/middleware/errorHandler';
import { dbCheck } from './src/middleware/dbCheck';
import { setupCronJobs } from './src/utils/cron';
import logger from './src/utils/logger';

dotenv.config();

const app = express();
const PORT = 3000;

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  xssFilter: true,
  frameguard: true,
  hsts: process.env.NODE_ENV === 'production',
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));

app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(mongoSanitize());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://irpanvdao:A2ZUb!_eF3JUdi5@vdao.bgwypfb.mongodb.net/?appName=vdao';
mongoose.set('bufferCommands', false);

async function connectDB(retries = 5) {
  while (retries > 0) {
    try {
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 10000,
      });
      logger.info('Connected to MongoDB');
      setupCronJobs();
      return;
    } catch (err) {
      retries -= 1;
      logger.error(`MongoDB connection error (retries left: ${retries}):`, err);
      if (retries === 0) {
        logger.error('Could not connect to MongoDB after multiple attempts.');
      } else {
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
}

import { BookingController } from './src/controllers/bookingController';

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Villadao API is running',
    dbStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Webhook Route (Public - No Auth, No DB Check needed if we want it fast, but dbCheck is fine)
app.post('/api/payments/webhook', BookingController.webhook);

// API Routes (With DB Check)
app.use('/api', dbCheck);
app.use('/api/auth', authRoutes);
app.use('/api/villas', villaRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/admin/blog', blogAdminRoutes);

// Global Error Handler
app.use(errorHandler);

// Vite Integration
async function setupVite() {
  // Connect to DB first
  await connectDB();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    logger.info(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();
