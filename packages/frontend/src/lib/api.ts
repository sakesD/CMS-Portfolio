import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/register' && path !== '/') {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// ─── Auth ─────────────────────────────────────
export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ─── Portfolios ───────────────────────────────
export const portfolioApi = {
  list: () => api.get('/portfolios'),
  get: (id: string) => api.get(`/portfolios/${id}`),
  create: (data: { title: string; themeConfig?: any }) =>
    api.post('/portfolios', data),
  update: (id: string, data: any) => api.patch(`/portfolios/${id}`, data),
  delete: (id: string) => api.delete(`/portfolios/${id}`),
};

// ─── Pages ────────────────────────────────────
export const pageApi = {
  list: (portfolioId: string) =>
    api.get(`/portfolios/${portfolioId}/pages`),
  get: (id: string) => api.get(`/pages/${id}`),
  create: (portfolioId: string, data: { title: string; slug?: string }) =>
    api.post(`/portfolios/${portfolioId}/pages`, data),
  update: (id: string, data: any) => api.patch(`/pages/${id}`, data),
  delete: (id: string) => api.delete(`/pages/${id}`),
  reorder: (portfolioId: string, pageIds: string[]) =>
    api.patch(`/portfolios/${portfolioId}/pages/reorder`, { pageIds }),
};

// ─── Blocks ───────────────────────────────────
export const blockApi = {
  list: (pageId: string) => api.get(`/pages/${pageId}/blocks`),
  create: (pageId: string, data: { type: string; content?: any; orderIndex?: number }) =>
    api.post(`/pages/${pageId}/blocks`, data),
  update: (id: string, data: any) => api.patch(`/blocks/${id}`, data),
  delete: (id: string) => api.delete(`/blocks/${id}`),
  reorder: (pageId: string, blockIds: string[]) =>
    api.patch(`/pages/${pageId}/blocks/reorder`, { blockIds }),
  batchUpdate: (pageId: string, blocks: any[]) =>
    api.patch(`/pages/${pageId}/blocks/batch`, { blocks }),
};

// ─── Assets ───────────────────────────────────
export const assetApi = {
  list: () => api.get('/assets'),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/assets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id: string) => api.delete(`/assets/${id}`),
};

// ─── Public ───────────────────────────────────
export const publicApi = {
  getPortfolio: (username: string) =>
    api.get(`/public/portfolio/${username}`),
  getPage: (username: string, slug: string) =>
    api.get(`/public/portfolio/${username}/pages/${slug}`),
};

export default api;
