import axios from 'axios';
import { toast } from 'sonner';
import { useAdminAuthStore } from '../stores/useAdminAuthStore';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const adminClient = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
  timeout: 25000,
});

adminClient.interceptors.request.use((config) => {
  const token = useAdminAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      useAdminAuthStore.getState().clearAuth();
    }
    return Promise.reject(err);
  }
);

export async function openProtectedBlob(url, filename = null) {
  const previewWin = !filename ? window.open('', '_blank') : null;
  try {
    const res = await adminClient.get(url, { responseType: 'blob' });
    const blobUrl = URL.createObjectURL(res.data);
    if (filename) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else if (previewWin && !previewWin.closed) {
      previewWin.location.href = blobUrl;
    } else {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  } catch (err) {
    if (previewWin && !previewWin.closed) {
      previewWin.close();
    }
    let message = 'Gagal membuka dokumen atau file tidak ditemukan.';
    const data = err?.response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        const parsed = JSON.parse(text);
        if (parsed?.message) message = parsed.message;
      } catch {
        // ignore non-json error blob
      }
    } else if (data?.message) {
      message = data.message;
    }
    toast.error(message);
  }
}

export const adminApi = {
  login: async (payload) => (await adminClient.post('/admin/login', payload)).data,
  logout: async () => (await adminClient.post('/admin/logout')).data,
  me: async () => (await adminClient.get('/admin/me')).data.data,
  dashboard: async () => (await adminClient.get('/admin/dashboard')).data.data,

  // Orders
  getOrders: async (params) => (await adminClient.get('/admin/orders', { params })).data,
  getOrder: async (id) => (await adminClient.get(`/admin/orders/${id}`)).data.data,
  updateOrderStatus: async (id, payload) => (await adminClient.patch(`/admin/orders/${id}/status`, payload)).data,

  // Customer Payments
  getPayments: async (params) => (await adminClient.get('/admin/payments', { params })).data,
  verifyPayment: async (id, payload) => (await adminClient.post(`/admin/payments/${id}/verify`, payload)).data,
  rejectPayment: async (id, payload) => (await adminClient.post(`/admin/payments/${id}/reject`, payload)).data,

  // Catalog & Inventory
  getCategories: async () => (await adminClient.get('/admin/categories')).data.data,
  createCategory: async (payload) => (await adminClient.post('/admin/categories', payload)).data,
  updateCategory: async (id, payload) => (await adminClient.patch(`/admin/categories/${id}`, payload)).data,
  uploadCategoryImage: async (id, formData) =>
    (await adminClient.post(`/admin/categories/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  deleteCategory: async (id) => (await adminClient.delete(`/admin/categories/${id}`)).data,

  getProducts: async (params) => (await adminClient.get('/admin/products', { params })).data,
  createProduct: async (payload) => (await adminClient.post('/admin/products', payload)).data,
  updateProduct: async (id, payload) => (await adminClient.patch(`/admin/products/${id}`, payload)).data,
  deleteProduct: async (id) => (await adminClient.delete(`/admin/products/${id}`)).data,
  uploadProductImage: async (id, formData) =>
    (await adminClient.post(`/admin/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  setPrimaryProductImage: async (id, imageId) =>
    (await adminClient.patch(`/admin/products/${id}/images/${imageId}/primary`)).data,
  deleteProductImage: async (id, imageId) =>
    (await adminClient.delete(`/admin/products/${id}/images/${imageId}`)).data,
  createProductVariant: async (id, payload) =>
    (await adminClient.post(`/admin/products/${id}/variants`, payload)).data,
  updateProductVariant: async (id, variantId, payload) =>
    (await adminClient.patch(`/admin/products/${id}/variants/${variantId}`, payload)).data,
  deleteProductVariant: async (id, variantId) =>
    (await adminClient.delete(`/admin/products/${id}/variants/${variantId}`)).data,
  adjustStock: async (id, payload) => (await adminClient.post(`/admin/products/${id}/adjust-stock`, payload)).data,
  getInventoryTransactions: async (params) => (await adminClient.get('/admin/inventory-transactions', { params })).data,

  // Suppliers & Purchase Orders (PO)
  getSuppliers: async (params) => (await adminClient.get('/admin/suppliers', { params })).data.data,
  createSupplier: async (payload) => (await adminClient.post('/admin/suppliers', payload)).data,
  updateSupplier: async (id, payload) => (await adminClient.patch(`/admin/suppliers/${id}`, payload)).data,

  getPurchaseOrders: async (params) => (await adminClient.get('/admin/purchase-orders', { params })).data,
  getPurchaseOrder: async (id) => (await adminClient.get(`/admin/purchase-orders/${id}`)).data.data,
  createPurchaseOrder: async (payload) => (await adminClient.post('/admin/purchase-orders', payload)).data,
  approvePurchaseOrder: async (id) => (await adminClient.post(`/admin/purchase-orders/${id}/approve`)).data,
  markOrderedPurchaseOrder: async (id) => (await adminClient.post(`/admin/purchase-orders/${id}/order`)).data,
  recordPurchaseOrderPayment: async (id, formData) =>
    (await adminClient.post(`/admin/purchase-orders/${id}/payments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  receivePurchaseOrderGoods: async (id, payload) =>
    (await adminClient.post(`/admin/purchase-orders/${id}/receive`, payload)).data,
  cancelPurchaseOrder: async (id, payload) => (await adminClient.post(`/admin/purchase-orders/${id}/cancel`, payload)).data,

  // Coupons
  getCoupons: async () => (await adminClient.get('/admin/coupons')).data.data,
  createCoupon: async (payload) => (await adminClient.post('/admin/coupons', payload)).data,
  updateCoupon: async (id, payload) => (await adminClient.patch(`/admin/coupons/${id}`, payload)).data,
  deleteCoupon: async (id) => (await adminClient.delete(`/admin/coupons/${id}`)).data,

  // Reports
  getSalesReport: async (params) => (await adminClient.get('/admin/reports/sales', { params })).data.data,
  getInventoryReport: async () => (await adminClient.get('/admin/reports/inventory')).data.data,
  getPurchaseOrderReport: async (params) => (await adminClient.get('/admin/reports/purchase-orders', { params })).data.data,

  // Settings & Users (Super Admin)
  getSettings: async () => (await adminClient.get('/admin/settings')).data.data,
  updateSettings: async (payload) => (await adminClient.patch('/admin/settings', payload)).data,
  saveQrisPayload: async (qrisPayload) =>
    (await adminClient.put('/admin/settings/qris-payload', { qris_payload: qrisPayload })).data,
  uploadQrisImage: async (formData) =>
    (await adminClient.post('/admin/settings/qris-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data,
  getUsers: async () => (await adminClient.get('/admin/users')).data.data,
  createUser: async (payload) => (await adminClient.post('/admin/users', payload)).data,
  updateUser: async (id, payload) => (await adminClient.patch(`/admin/users/${id}`, payload)).data,
};
