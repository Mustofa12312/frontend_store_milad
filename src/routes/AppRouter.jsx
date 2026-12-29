import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../components/admin/AdminLayout';
import { StoreLayout } from '../components/layout/StoreLayout';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminCouponsPage } from '../pages/admin/AdminCouponsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminInventoryPage } from '../pages/admin/AdminInventoryPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { AdminPaymentsPage } from '../pages/admin/AdminPaymentsPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminPurchaseOrdersPage } from '../pages/admin/AdminPurchaseOrdersPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';
import { AdminSuppliersPage } from '../pages/admin/AdminSuppliersPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { OrderSuccessPage } from '../pages/OrderSuccessPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProductsPage } from '../pages/ProductsPage';
import { TrackingPage } from '../pages/TrackingPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Storefront */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
        </Route>

        {/* Admin & Super Admin Portal */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="purchase-orders" element={<AdminPurchaseOrdersPage />} />
          <Route path="suppliers" element={<AdminSuppliersPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
