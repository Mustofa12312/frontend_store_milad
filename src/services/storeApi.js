import { apiClient } from './api';

export const storeApi = {
  getStoreConfig: async () => {
    const { data } = await apiClient.get('/store-config');
    return data.data;
  },

  getCategories: async () => {
    const { data } = await apiClient.get('/categories');
    return data.data;
  },

  getProducts: async (params = {}) => {
    const { data } = await apiClient.get('/products', { params });
    return data;
  },

  getFeaturedProducts: async () => {
    const { data } = await apiClient.get('/products/featured');
    return data.data;
  },

  getBestSellers: async () => {
    const { data } = await apiClient.get('/products/best-sellers');
    return data.data;
  },

  getProductDetail: async (slug) => {
    const { data } = await apiClient.get(`/products/${slug}`);
    return data.data;
  },

  validateCoupon: async ({ code, subtotal }) => {
    const { data } = await apiClient.post('/coupons/validate', { code, subtotal });
    return data;
  },

  checkout: async (payload, idempotencyKey) => {
    const { data } = await apiClient.post('/checkout', payload, {
      headers: {
        'X-Idempotency-Key': idempotencyKey,
      },
    });
    return data;
  },

  trackOrder: async (orderNumber, phone) => {
    const { data } = await apiClient.get(`/orders/${encodeURIComponent(orderNumber)}`, {
      params: { phone },
    });
    return data.data;
  },

  uploadPaymentProof: async (orderNumber, formData) => {
    const { data } = await apiClient.post(
      `/orders/${encodeURIComponent(orderNumber)}/payment-proof`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return data;
  },

  getInvoiceUrl: (orderNumber, phone) => {
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    return `${base}/orders/${encodeURIComponent(orderNumber)}/invoice?phone=${encodeURIComponent(phone)}`;
  },
};
