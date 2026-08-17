import { useState, useEffect, useCallback } from 'react';
import { transactionService } from '@/services/transaction.service';
import { Transaction } from '@/types';

interface UseTransactionsOptions {
  type?: string;
  category?: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

export function useTransactions(options: UseTransactionsOptions = {}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Remove empty string params
      const params: any = {};
      if (options.type) params.type = options.type;
      if (options.category) params.category = options.category;
      if (options.startDate) params.startDate = options.startDate;
      if (options.endDate) params.endDate = options.endDate;
      if (options.page) params.page = options.page;
      if (options.limit) params.limit = options.limit;

      const res = await transactionService.getAll(params);
      setTransactions(res.data.data.transactions);
      setTotal(res.data.data.total);
      setTotalPages(res.data.data.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat transaksi');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(options)]); // eslint-disable-line

  useEffect(() => { fetchData(); }, [fetchData]);
  return { transactions, total, totalPages, loading, error, refetch: fetchData };
}
