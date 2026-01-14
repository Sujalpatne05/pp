import type { ApiResponse } from '@/services/api';
import api from '@/services/api';
import { useCallback, useEffect, useState } from 'react';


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
export const useFactories = () => useBackendResource('outlets');
export const useCustomers = () => useBackendResource('customers');
export const useProducts = () => useBackendResource('products');
export const useSuppliers = () => useBackendResource('suppliers');
export const useRMWastes = () => useBackendResource('rm-wastes');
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
// ================================
// Check-in / Check-out LIST hook
// ================================

export interface CheckInOutRecord {
  id?: string;
  employeeName?: string;
  date?: string;
  inTime?: string;
  outTime?: string;
  note?: string;
}


export function useCheckInOutList() {
  const [data, setData] = useState<CheckInOutRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchByDateRange = async (fromDate: string, toDate: string) => {
    try {
      setLoading(true);
      setError(null);

      const response: ApiResponse<CheckInOutRecord[]> =
  await api.get(`attendance?fromDate=${fromDate}&toDate=${toDate}`);


      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError(response.error || 'Failed to fetch attendance');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error occurred';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    data,
    fetchByDateRange,
    loading,
    error,
  };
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

export interface RawMaterial {
  id: string;
  name: string;
  stock: number;
  unit: string;
  price: number;
}

export interface RMWaste {
  id: string;
  rawMaterialId: string;
  quantity: number;
  date: string;
  reason: string;
}

// ✅ Raw Materials hook
export const useRawMaterials = () => {
  const [data, setData] = useState<RawMaterial[]>([
    {
      id: "1",
      name: "Cotton Fabric",
      stock: 150,
      unit: "kg",
      price: 8
    },
    {
      id: "2",
      name: "Polyester Thread",
      stock: 25,
      unit: "rolls",
      price: 5
    },
    {
      id: "3",
      name: "Dye Powder",
      stock: 80,
      unit: "kg",
      price: 10
    }
  ]);
  const [loading, setLoading] = useState(false);

  const update = async (id: string, updates: Partial<RawMaterial>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setData(prev => prev.map(item => 
        item.id === id ? { ...item, ...updates } : item
      ));
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Failed to update' };
    } finally {
      setLoading(false);
    }
  };

  return { data, update, loading };
};

// ✅ RM Waste hook
export const useRMWaste = () => {
  const [loading, setLoading] = useState(false);

  const create = async (waste: Omit<RMWaste, 'id'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true, data: { ...waste, id: Date.now().toString() } };
    } catch (err) {
      return { success: false, error: 'Failed to record waste' };
    } finally {
      setLoading(false);
    }
  };

  return { create, loading };
};


