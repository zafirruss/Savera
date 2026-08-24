import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import walletRoutes from './routes/wallet.routes';
import transactionRoutes from './routes/transaction.routes';
import budgetRoutes from './routes/budget.routes';
import savingGoalRoutes from './routes/savingGoal.routes';
import analyticsRoutes from './routes/analytics.routes';
import notificationRoutes from './routes/notification.routes';
import parentRoutes from './routes/parent.routes';
import exportRoutes from './routes/export.routes';
import adminRoutes from './routes/admin.routes';
import achievementRoutes from './routes/achievement.routes';
import subscriptionRoutes from './routes/subscription.routes';
import paymentRoutes from './routes/payment.routes';
import studentRoutes from './routes/student.routes';

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Di development: limit sangat longgar agar tidak false-positive saat hot reload & testing
// Di production: limit ketat untuk keamanan
const limiter     = rateLimit({ windowMs: 15 * 60 * 1000, max: isProd ? 100 : 10000, message: { success: false, message: 'Too many requests' } });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: isProd ? 20  : 1000,  message: { success: false, message: 'Too many auth attempts' } });

app.use('/api/auth', authLimiter);
app.use(limiter);

// Body limit: 2MB cukup untuk payload JSON normal (upload file lewat multipart)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use(compression());

// morgan: 'tiny' di production (hemat CPU/mem), 'dev' di development
app.use(morgan(isProd ? 'tiny' : 'dev'));

app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: isProd ? '7d' : 0, // cache static files 7 hari di production
}));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'SAVERA API is running', version: '1.0.0', timestamp: new Date().toISOString() });
});

// Analytics data harus selalu fresh — jangan pernah di-cache browser
// karena saldo berubah setiap kali user tambah transaksi
app.use('/api/analytics', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  next();
});


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/saving-goals', savingGoalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/parent', parentRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/student', studentRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (isProd) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
  } else {
    console.error(err.stack);
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 SAVERA Backend v1.0 running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
