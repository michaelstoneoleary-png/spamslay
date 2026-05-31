import axios from 'axios';

export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  subscription_status: 'free' | 'active' | 'cancelled' | 'paused';
}

export interface Broker {
  id: string;
  name: string;
  category: string;
  submit_method: string;
  is_fcra_covered: boolean;
  avg_completion_days: number;
  is_active: boolean;
}

export interface RemovalRequest {
  id: string;
  user_id: string;
  status: 'queued' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface RequestBroker {
  id: string;
  broker_id: string;
  broker_name: string;
  category: string;
  status: 'queued' | 'submitted' | 'confirmed' | 'failed' | 'skipped';
  retries: number;
  submitted_at?: string;
  confirmed_at?: string;
  error_message?: string;
}

export const authApi = {
  signup: (data: object) => api.post<User>('/auth/signup', data),
  login: (email: string, password: string) =>
    api.post<User>('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<User>('/auth/me'),
};

export const brokersApi = {
  list: () => api.get<Broker[]>('/brokers'),
};

export const requestsApi = {
  create: () => api.post<RemovalRequest>('/requests'),
  list: () => api.get<RemovalRequest[]>('/requests'),
  get: (id: string) =>
    api.get<{ request: RemovalRequest; brokers: RequestBroker[] }>(`/requests/${id}`),
  cancel: (id: string) => api.post(`/requests/${id}/cancel`),
};
