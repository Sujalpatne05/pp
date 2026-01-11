import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import type { ApiResponse } from '@/services/api';

// Generic hook for any resource
export function useBackendResource<T = any>(resourceName: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response: ApiResponse<T[]> = await api.get(resourceName);
      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error || 'Failed to fetch data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [resourceName]);

  const create = useCallback(
    async (item: Partial<T>) => {
      try {
        setError(null);
        const response: ApiResponse<T> = await api.post(resourceName, item);
        if (response.success && response.data) {
          setData((prev) => [...prev, response.data as T]);
          return { success: true, data: response.data };
        } else {
          setError(response.error || 'Failed to create');
          return { success: false, error: response.error };
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [resourceName]
  );

  const update = useCallback(
    async (id: string, item: Partial<T>) => {
      try {
        setError(null);
        const response: ApiResponse<T> = await api.put(resourceName, id, item);
        if (response.success && response.data) {
          setData((prev) =>
            prev.map((d: any) => (d.id === id ? response.data : d))
          );
          return { success: true, data: response.data };
        } else {
          setError(response.error || 'Failed to update');
          return { success: false, error: response.error };
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [resourceName]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        setError(null);
        const response: ApiResponse = await api.delete(resourceName, id);
        if (response.success) {
          setData((prev) => prev.filter((d: any) => d.id !== id));
          return { success: true };
        } else {
          setError(response.error || 'Failed to delete');
          return { success: false, error: response.error };
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [resourceName]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    remove,
  };
}

// Specific hooks for each resource
export const useUsers = () => useBackendResource('users');
export const useAttendance = () => useBackendResource('attendance');
export const useOrders = () => useBackendResource('orders');
export const useProduction = () => useBackendResource('production');
export const useSales = () => useBackendResource('sales');
export const usePurchases = () => useBackendResource('purchases');
export const useInventory = () => useBackendResource('inventory');
export const useExpenses = () => useBackendResource('expenses');
export const usePayments = () => useBackendResource('payments');
export const usePayroll = () => useBackendResource('payroll');
export const useOutlets = () => useBackendResource('outlets');
export const useParties = () => useBackendResource('parties');
export const useQuotations = () => useBackendResource('quotations');
export const useWastes = () => useBackendResource('wastes');
export const useSettings = () => useBackendResource('settings');
export const useReports = () => useBackendResource('reports');
export const useAccounting = () => useBackendResource('accounting');

// Dashboard stats hook
export function useDashboardStats() {
  const { data: production, loading: productionLoading } = useProduction();
  const { data: orders, loading: ordersLoading } = useOrders();
  const { data: sales, loading: salesLoading } = useSales();

  const loading = productionLoading || ordersLoading || salesLoading;

  const stats = {
    totalProductions: production.length,
    activeOrders: orders.filter((o: any) => o.status === 'active').length,
    totalRevenue: sales.reduce((sum: number, s: any) => sum + (s.amount || 0), 0),
    efficiencyRate: production.length > 0 ?
      (production.filter((p: any) => p.status === 'completed').length / production.length) * 100 : 0
  };

  return { stats, loading };
}

// Form submission helper
export function useFormSubmit<T = any>(
  resourceName: string,
  onSuccess?: (data: T) => void
) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (data: Partial<T>, id?: string) => {
    setSubmitting(true);
    setError(null);

    try {
      let response: ApiResponse<T>;

      if (id) {
        response = await api.put(resourceName, id, data);
      } else {
        response = await api.post(resourceName, data);
      }

      if (response.success && response.data) {
        onSuccess?.(response.data);
        return { success: true, data: response.data };
      } else {
        setError(response.error || 'Submission failed');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setSubmitting(false);
    }
  };

  return { submit, submitting, error };
}

// Check-in/Check-out hook for attendance
export function useCheckInOut() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkIn = async (userId: string, userName: string) => {
    setLoading(true);
    setError(null);

    try {
      const attendance = {
        userId,
        userName,
        date: new Date().toISOString().split('T')[0],
        checkIn: new Date().toISOString(),
        checkOut: null,
        status: 'present'
      };

      const response = await api.post('attendance', attendance);

      if (response.success) {
        return { success: true, data: response.data };
      } else {
        setError(response.error || 'Check-in failed');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const checkOut = async (attendanceId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.put('attendance', attendanceId, {
        checkOut: new Date().toISOString()
      });

      if (response.success) {
        return { success: true, data: response.data };
      } else {
        setError(response.error || 'Check-out failed');
        return { success: false, error: response.error };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  return { checkIn, checkOut, loading, error };
}

// Real-time data sync hook
export function useRealtimeData<T = any>(resourceName: string, interval = 5000) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response: ApiResponse<T[]> = await api.get(resourceName);
        if (response.success && response.data) {
          setData(response.data);
          setError(null);
        } else {
          setError(response.error || 'Failed to fetch data');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, interval);

    return () => clearInterval(intervalId);
  }, [resourceName, interval]);

  return { data, loading, error };
}
