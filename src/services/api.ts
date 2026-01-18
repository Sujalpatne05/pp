// API Service for Backend Connection
// Base URL for the backend API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// API Response interface
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  total?: number;
  lastUpdated?: string;
}

// Generic API Service Class
class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  // Generic request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Attach auth token if present
    const token = (typeof window !== 'undefined') ? localStorage.getItem('token') : null;
    if (token) {
      (config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  // GET - Fetch all records or single record
  async get<T>(resource: string, id?: string): Promise<ApiResponse<T>> {
    const endpoint = id ? `/${resource}/${id}` : `/${resource}`;
    return this.request<T>(endpoint);
  }

  // POST - Create new record
  async post<T>(resource: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(`/${resource}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT - Update existing record
  async put<T>(resource: string, id: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(`/${resource}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE - Remove record
  async delete<T>(resource: string, id: string): Promise<ApiResponse<T>> {
    return this.request<T>(`/${resource}/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async health(): Promise<ApiResponse> {
    return this.request('/health');
  }

  // Get all data
  async getAllData(): Promise<ApiResponse> {
    return this.request('/all-data');
  }

  // Backup
  async backup(): Promise<ApiResponse> {
    return this.request('/backup');
  }

  // Clear all data
  async clearAll(): Promise<ApiResponse> {
    return this.request('/clear-all', { method: 'POST' });
  }

  // Auth helpers
  async login(credentials: { email?: string; username?: string; password: string }): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
  }

  async me(): Promise<ApiResponse> {
    return this.request('/auth/me');
  }
}

// Create singleton instance
const api = new ApiService();

// Resource-specific functions for convenience
export const usersApi = {
  getAll: () => api.get('users'),
  getById: (id: string) => api.get('users', id),
  create: (data: any) => api.post('users', data),
  update: (id: string, data: any) => api.put('users', id, data),
  delete: (id: string) => api.delete('users', id),
};

export const attendanceApi = {
  getAll: () => api.get('attendance'),
  getById: (id: string) => api.get('attendance', id),
  create: (data: any) => api.post('attendance', data),
  update: (id: string, data: any) => api.put('attendance', id, data),
  delete: (id: string) => api.delete('attendance', id),
};

export const ordersApi = {
  getAll: () => api.get('orders'),
  getById: (id: string) => api.get('orders', id),
  create: (data: any) => api.post('orders', data),
  update: (id: string, data: any) => api.put('orders', id, data),
  delete: (id: string) => api.delete('orders', id),
};

export const productionApi = {
  getAll: () => api.get('production'),
  getById: (id: string) => api.get('production', id),
  create: (data: any) => api.post('production', data),
  update: (id: string, data: any) => api.put('production', id, data),
  delete: (id: string) => api.delete('production', id),
};

export const salesApi = {
  getAll: () => api.get('sales'),
  getById: (id: string) => api.get('sales', id),
  create: (data: any) => api.post('sales', data),
  update: (id: string, data: any) => api.put('sales', id, data),
  delete: (id: string) => api.delete('sales', id),
};

export const purchasesApi = {
  getAll: () => api.get('purchases'),
  getById: (id: string) => api.get('purchases', id),
  create: (data: any) => api.post('purchases', data),
  update: (id: string, data: any) => api.put('purchases', id, data),
  delete: (id: string) => api.delete('purchases', id),
};

export const inventoryApi = {
  getAll: () => api.get('inventory'),
  getById: (id: string) => api.get('inventory', id),
  create: (data: any) => api.post('inventory', data),
  update: (id: string, data: any) => api.put('inventory', id, data),
  delete: (id: string) => api.delete('inventory', id),
};

export const expensesApi = {
  getAll: () => api.get('expenses'),
  getById: (id: string) => api.get('expenses', id),
  create: (data: any) => api.post('expenses', data),
  update: (id: string, data: any) => api.put('expenses', id, data),
  delete: (id: string) => api.delete('expenses', id),
};

export const paymentsApi = {
  getAll: () => api.get('payments'),
  getById: (id: string) => api.get('payments', id),
  create: (data: any) => api.post('payments', data),
  update: (id: string, data: any) => api.put('payments', id, data),
  delete: (id: string) => api.delete('payments', id),
};

export const payrollApi = {
  getAll: () => api.get('payroll'),
  getById: (id: string) => api.get('payroll', id),
  create: (data: any) => api.post('payroll', data),
  update: (id: string, data: any) => api.put('payroll', id, data),
  delete: (id: string) => api.delete('payroll', id),
};

export const outletsApi = {
  getAll: () => api.get('outlets'),
  getById: (id: string) => api.get('outlets', id),
  create: (data: any) => api.post('outlets', data),
  update: (id: string, data: any) => api.put('outlets', id, data),
  delete: (id: string) => api.delete('outlets', id),
};

export const partiesApi = {
  getAll: () => api.get('parties'),
  getById: (id: string) => api.get('parties', id),
  create: (data: any) => api.post('parties', data),
  update: (id: string, data: any) => api.put('parties', id, data),
  delete: (id: string) => api.delete('parties', id),
};

export const quotationsApi = {
  getAll: () => api.get('quotations'),
  getById: (id: string) => api.get('quotations', id),
  create: (data: any) => api.post('quotations', data),
  update: (id: string, data: any) => api.put('quotations', id, data),
  delete: (id: string) => api.delete('quotations', id),
};

export const wastesApi = {
  getAll: () => api.get('wastes'),
  getById: (id: string) => api.get('wastes', id),
  create: (data: any) => api.post('wastes', data),
  update: (id: string, data: any) => api.put('wastes', id, data),
  delete: (id: string) => api.delete('wastes', id),
};

export const settingsApi = {
  getAll: () => api.get('settings'),
  getById: (id: string) => api.get('settings', id),
  create: (data: any) => api.post('settings', data),
  update: (id: string, data: any) => api.put('settings', id, data),
  delete: (id: string) => api.delete('settings', id),
};

export const reportsApi = {
  getAll: () => api.get('reports'),
  getById: (id: string) => api.get('reports', id),
  create: (data: any) => api.post('reports', data),
  update: (id: string, data: any) => api.put('reports', id, data),
  delete: (id: string) => api.delete('reports', id),
};

export const accountingApi = {
  getAll: () => api.get('accounting'),
  getById: (id: string) => api.get('accounting', id),
  create: (data: any) => api.post('accounting', data),
  update: (id: string, data: any) => api.put('accounting', id, data),
  delete: (id: string) => api.delete('accounting', id),
};

// Export main API instance and types
export default api;
export type { ApiResponse };
