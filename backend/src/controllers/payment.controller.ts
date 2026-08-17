import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { successResponse, errorResponse } from '../utils/response';

// Midtrans client - gracefully handle if not installed yet
let snap: any = null;
let coreApi: any = null;
try {
  const midtransClient = require('midtrans-client');
  snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
  });
  coreApi = new midtransClient.CoreApi({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
  });
} catch {
  console.warn('⚠️  midtrans-client not installed. Run: npm install midtrans-client');
}

const PAYMENT_METHODS = [
  {
    id: 'GOPAY', name: 'GoPay', icon: '💚', category: 'ewallet',
    description: 'Bayar dengan GoPay', minAmount: 1000, maxAmount: 20000000
  },
  {
    id: 'DANA', name: 'DANA', icon: '🔵', category: 'ewallet',
    description: 'Bayar dengan DANA', minAmount: 1000, maxAmount: 20000000
  },
  {
    id: 'OVO', name: 'OVO', icon: '💜', category: 'ewallet',
    description: 'Bayar dengan OVO', minAmount: 1000, maxAmount: 10000000
  },
  {
    id: 'SHOPEEPAY', name: 'ShopeePay', icon: '🧡', category: 'ewallet',
    description: 'Bayar dengan ShopeePay', minAmount: 1000, maxAmount: 10000000
  },
  {
    id: 'LINKAJA', name: 'LinkAja', icon: '❤️', category: 'ewallet',
    description: 'Bayar dengan LinkAja', minAmount: 1000, maxAmount: 10000000
  },
  {
    id: 'QRIS', name: 'QRIS', icon: '📱', category: 'qris',
    description: 'Scan QRIS dari aplikasi apapun', minAmount: 1500, maxAmount: 10000000
  },
  {
    id: 'BCA_VA', name: 'BCA Virtual Account', icon: '🏦', category: 'bank_transfer',
    description: 'Transfer ke Virtual Account BCA', minAmount: 10000, maxAmount: 999999999
  },
  {
    id: 'BNI_VA', name: 'BNI Virtual Account', icon: '🏦', category: 'bank_transfer',
    description: 'Transfer ke Virtual Account BNI', minAmount: 10000, maxAmount: 999999999
  },
  {
    id: 'BRI_VA', name: 'BRI Virtual Account', icon: '🏦', category: 'bank_transfer',
    description: 'Transfer ke Virtual Account BRI', minAmount: 10000, maxAmount: 999999999
  },
  {
    id: 'MANDIRI_VA', name: 'Mandiri Virtual Account', icon: '🏦', category: 'bank_transfer',
    description: 'Transfer ke Virtual Account Mandiri', minAmount: 10000, maxAmount: 999999999
  },
  {
    id: 'PERMATA_VA', name: 'Permata Virtual Account', icon: '🏦', category: 'bank_transfer',
    description: 'Transfer ke Virtual Account Permata', minAmount: 10000, maxAmount: 999999999
  },
  {
    id: 'INDOMARET', name: 'Indomaret', icon: '🏪', category: 'retail',
    description: 'Bayar tunai di Indomaret', minAmount: 5000, maxAmount: 5000000
  },
  {
    id: 'ALFAMART', name: 'Alfamart', icon: '🏪', category: 'retail',
    description: 'Bayar tunai di Alfamart', minAmount: 5000, maxAmount: 5000000
  },
  {
    id: 'CREDIT_CARD', name: 'Kartu Kredit/Debit', icon: '💳', category: 'card',
    description: 'Visa / Mastercard / JCB', minAmount: 10000, maxAmount: 999999999
  },
];

export const getPaymentMethods = async (req: Request, res: Response) => {
  return successResponse(res, { methods: PAYMENT_METHODS });
};



export const createProUpgrade = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { planType = 'monthly', paymentChannel } = req.body;

    const prices: Record<string, number> = { monthly: 29000, yearly: 249000 };
    const amount = prices[planType];
    if (!amount) return errorResponse(res, 'Tipe plan tidak valid', 400);

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, phone: true } });
    if (!user) return errorResponse(res, 'User tidak ditemukan', 404);

    const orderId = `SAVERA-PRO-${planType.toUpperCase()}-${userId.slice(-8)}-${Date.now()}`;
    const expiresAt = planType === 'yearly'
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const payment = await prisma.payment.create({
      data: {
        userId,
        orderId,
        type: 'UPGRADE_PRO',
        amount,
        channel: (paymentChannel as any) || null,
        status: 'PENDING',
        planType,
        expiresAt,
        expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      }
    });

    if (snap && process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_SERVER_KEY !== 'SB-Mid-server-xxxxxxxxxxxxxx') {
      try {
        const parameter = {
          transaction_details: { order_id: orderId, gross_amount: amount },
          customer_details: { first_name: user.name, email: user.email || `${userId}@savera.app` },
          item_details: [{ id: `PRO-${planType}`, price: amount, quantity: 1, name: `SAVERA PRO - ${planType === 'yearly' ? 'Tahunan' : 'Bulanan'}` }],
          callbacks: {
            finish: `${process.env.FRONTEND_URL}/payment/finish`,
            error: `${process.env.FRONTEND_URL}/payment/error`,
          },
          expiry: { duration: 24, unit: 'hours' },
        };
        const transaction = await snap.createTransaction(parameter);
        await prisma.payment.update({
          where: { id: payment.id },
          data: { snapToken: transaction.token, snapRedirectUrl: transaction.redirect_url }
        });
        return successResponse(res, { payment, snapToken: transaction.token, redirectUrl: transaction.redirect_url, midtransEnabled: true });
      } catch (midtransError: any) {
        console.error('Midtrans PRO error:', midtransError);
      }
    }

    return successResponse(res, { payment, snapToken: null, redirectUrl: null, midtransEnabled: false, simulation: true });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

// Simulate payment success (DEV only)
export const simulatePaymentSuccess = async (req: AuthRequest, res: Response) => {
  if (process.env.NODE_ENV === 'production') return errorResponse(res, 'Not available in production', 403);
  try {
    const { orderId } = req.params;
    await processSuccessfulPayment(orderId);
    return successResponse(res, null, 'Pembayaran berhasil disimulasikan');
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

// Midtrans webhook
export const midtransWebhook = async (req: Request, res: Response) => {
  try {
    const notification = req.body;
    const orderId = notification.order_id;
    const transactionStatus = notification.transaction_status;
    const fraudStatus = notification.fraud_status;

    if (
      transactionStatus === 'capture' && fraudStatus === 'accept' ||
      transactionStatus === 'settlement'
    ) {
      await processSuccessfulPayment(orderId, notification);
    } else if (['cancel', 'deny', 'expire'].includes(transactionStatus)) {
      await prisma.payment.update({
        where: { orderId },
        data: { status: transactionStatus === 'expire' ? 'EXPIRED' : 'FAILED', midtransResponse: notification }
      });
    }

    return res.status(200).json({ status: 'OK' });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return res.status(200).json({ status: 'OK' }); // Always return 200 to Midtrans
  }
};

async function processSuccessfulPayment(orderId: string, midtransResponse?: any) {
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment || payment.status === 'SUCCESS') return;

  await prisma.payment.update({
    where: { orderId },
    data: {
      status: 'SUCCESS',
      paidAt: new Date(),
      ...(midtransResponse && { midtransResponse })
    }
  });

  if (payment.type === 'UPGRADE_PRO') {
    await prisma.user.update({
      where: { id: payment.userId },
      data: { subscriptionPlan: 'PRO', subscriptionExpiry: payment.expiresAt }
    });

    await prisma.notification.create({
      data: {
        userId: payment.userId,
        type: 'DAILY_SUMMARY',
        title: 'Selamat! Kamu Kini SAVERA PRO 👑',
        message: `Akun PRO ${payment.planType === 'yearly' ? 'tahunan' : 'bulanan'} kamu sudah aktif. Nikmati semua fitur premium!`
      }
    });
  }
}

export const getMyPayments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '10', type } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const where: any = { userId };
    if (type) where.type = type;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (pageNum - 1) * limitNum, take: limitNum }),
      prisma.payment.count({ where })
    ]);

    return successResponse(res, { payments, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

export const getPaymentDetail = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const payment = await prisma.payment.findFirst({ where: { orderId, userId: req.user!.userId } });
    if (!payment) return errorResponse(res, 'Payment tidak ditemukan', 404);
    return successResponse(res, payment);
  } catch (error: any) {
    return errorResponse(res, error.message, 500);
  }
};

function getEnabledPayments(channel: string): string[] {
  const map: Record<string, string[]> = {
    GOPAY: ['gopay'],
    DANA: ['dana'],
    OVO: ['ovo'],
    SHOPEEPAY: ['shopeepay'],
    LINKAJA: ['linkaja'],
    QRIS: ['other_qris'],
    BCA_VA: ['bca_va'],
    BNI_VA: ['bni_va'],
    BRI_VA: ['bri_va'],
    MANDIRI_VA: ['echannel'],
    PERMATA_VA: ['permata_va'],
    INDOMARET: ['indomaret'],
    ALFAMART: ['alfamart'],
    CREDIT_CARD: ['credit_card'],
  };
  return map[channel] || ['gopay', 'dana', 'ovo', 'qris', 'bca_va', 'bni_va', 'bri_va', 'credit_card'];
}
