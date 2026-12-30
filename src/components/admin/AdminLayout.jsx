import {
  Archive,
  BarChart3,
  Building2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { adminApi } from '../../services/adminApi';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, roles: [] },
    ],
  },
  {
    label: 'Penjualan',
    items: [
      { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList, roles: ['super_admin', 'admin_pesanan', 'admin_keuangan'] },
      { to: '/admin/payments', label: 'Verifikasi Bayar', icon: CreditCard, roles: ['super_admin', 'admin_keuangan'] },
      { to: '/admin/coupons', label: 'Voucher & Promo', icon: Ticket, roles: ['super_admin', 'admin_keuangan'] },
    ],
  },
  {
    label: 'Katalog & Stok',
    items: [
      { to: '/admin/products', label: 'Produk & Stok', icon: Package, roles: ['super_admin', 'admin_produk', 'admin_keuangan'] },
      { to: '/admin/bundles', label: 'Paket & Bundling', icon: Gift, roles: ['super_admin', 'admin_produk', 'admin_keuangan'] },
      { to: '/admin/categories', label: 'Kategori', icon: FolderTree, roles: ['super_admin', 'admin_produk'] },
      { to: '/admin/inventory', label: 'Riwayat Stok', icon: Archive, roles: ['super_admin', 'admin_produk', 'admin_keuangan'] },
    ],
  },
  {
    label: 'Pengadaan (PO)',
    items: [
      { to: '/admin/purchase-orders', label: 'Purchase Orders (PO)', icon: FileSpreadsheet, roles: ['super_admin', 'admin_produk', 'admin_keuangan'] },
      { to: '/admin/suppliers', label: 'Supplier / Vendor', icon: Building2, roles: ['super_admin', 'admin_produk', 'admin_keuangan'] },
    ],
  },
  {
    label: 'Laporan & Sistem',
    items: [
      { to: '/admin/reports', label: 'Laporan & Ekspor', icon: BarChart3, roles: ['super_admin', 'admin_keuangan'] },
      { to: '/admin/settings', label: 'Pengaturan Toko & PO', icon: Settings, roles: ['super_admin'] },
      { to: '/admin/users', label: 'Manajemen Admin', icon: Users, roles: ['super_admin'] },
    ],
  },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, user, hasRole, clearAuth } = useAdminAuthStore();

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // ignore token revocation failure on logout
    }
    clearAuth();
    toast.success('Berhasil keluar dari panel admin.');
    navigate('/admin/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs font-semibold transition-colors ${
      isActive
        ? 'bg-[#C9A24D] text-[#191C1E]'
        : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/15 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/icon_logo.png"
            alt="Logo Milad 2 Abad Panyeppen"
            className="w-9 h-9 rounded-sm bg-white p-0.5 object-contain shrink-0"
          />
          <div>
            <div className="text-sm font-semibold text-white leading-none">Panyeppen Admin</div>
            <div className="text-[10px] text-[#C9A24D] uppercase tracking-widest mt-1">
              {user.role_label || user.role}
            </div>
          </div>
        </div>
        <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/80">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => hasRole(item.roles));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label} className="space-y-1.5">
              <div className="px-3 text-[10px] font-semibold uppercase tracking-widest text-white/50">
                {group.label}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/15 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-sm bg-white/10 text-xs font-semibold text-white hover:bg-white/15"
        >
          <span>Lihat Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-sm text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar ({user.name})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-[#191C1E]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#13462E] border-r border-[#E5E7EB]">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-[#13462E] h-full">{renderSidebarContent()}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E7EB] px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-sm border border-[#E5E7EB]"
              aria-label="Menu Admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-[#13462E]">
              Panel Administrasi — Panyeppen Heritage Store
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-[#5C5F60]">{user.email}</span>
            <span className="px-2.5 py-1 rounded-sm bg-[#EBF3EA] text-[#13462E] font-semibold">
              {user.role_label || user.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
