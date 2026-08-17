import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import prisma from '../config/prisma';
import { errorResponse } from '../utils/response';
import * as XLSX from 'xlsx';

const IDR = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 });

const CATEGORY_LABELS: Record<string, string> = {
  MAKAN: 'Makan', MINUM: 'Minum', TRANSPORT: 'Transport', KOS: 'Kos',
  KULIAH: 'Kuliah', INTERNET: 'Internet', BELANJA: 'Belanja',
  HIBURAN: 'Hiburan', KESEHATAN: 'Kesehatan', LAINNYA: 'Lainnya'
};

export const exportTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { format = 'xlsx', startDate, endDate } = req.query;

    const student = await prisma.student.findUnique({
      where: { userId },
      include: { wallet: true, user: { select: { name: true } } }
    });
    if (!student?.wallet) return errorResponse(res, 'Wallet tidak ditemukan', 404);

    const where: any = { walletId: student.wallet.id };
    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) where.transactionDate.gte = new Date(startDate as string);
      if (endDate) {
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: 'desc' }
    });

    const fileName = `SAVERA_${student.user.name.replace(/\s+/g, '_')}_${Date.now()}`;

    const data = transactions.map((t, idx) => ({
      'No': idx + 1,
      'Tanggal': new Date(t.transactionDate).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      'Tipe': t.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran',
      'Kategori': t.category ? (CATEGORY_LABELS[t.category] || t.category) : (t.customCategory || '-'),
      'Sumber': t.source || '-',
      'Nominal': parseFloat(t.amount.toString()),
      'Saldo Setelah': parseFloat(t.remainingBalance.toString()),
      'Catatan': t.note || '-'
    }));

    if (format === 'csv') {
      if (data.length === 0) {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}.csv"`);
        return res.send('\uFEFF' + Object.keys(data[0] || { 'No Data': '' }).join(',') + '\n');
      }
      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(row =>
        Object.values(row).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
      );
      const csv = '\uFEFF' + [headers, ...rows].join('\n'); // BOM for Excel UTF-8
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.csv"`);
      return res.send(csv);
    }

    // XLSX
    const ws = XLSX.utils.json_to_sheet(data);
    // Set column widths
    ws['!cols'] = [{ wch: 4 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 30 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transaksi');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}.xlsx"`);
    return res.send(buffer);
  } catch (error: any) {
    console.error('Export error:', error);
    return errorResponse(res, error.message, 500);
  }
};
