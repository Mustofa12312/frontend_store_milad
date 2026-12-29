import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowRight, ClipboardList, CreditCard, FileSpreadsheet, Package, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi, openProtectedBlob } from '../../services/adminApi';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';
import { formatRupiah } from '../../utils/formatters';

export function AdminDashboardPage() {
  useDocumentTitle('Dashboard Admin');
  const { hasRole } = useAdminAuthStore();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.dashboard,
  });

  const { data: poResp } = useQuery({
    queryKey: ['admin-dashboard-pos'],
    queryFn: () => adminApi.getPurchaseOrders({ per_page: 5 }),
    enabled: hasRole(['super_admin', 'admin_produk', 'admin_keuangan']),
  });

  const { data: lowStockResp } = useQuery({
    queryKey: ['admin-dashboard-low-stock'],
    queryFn: () => adminApi.getProducts({ low_stock: 1, per_page: 5 }),
    enabled: hasRole(['super_admin', 'admin_produk', 'admin_keuangan']),
  });

  const cards = [
    {
      label: 'Total Omzet (Lunas)',
      value: isLoading ? '...' : formatRupiah(stats?.total_revenue || 0),
      sub: `${stats?.total_transactions || 0} total transaksi`,
      icon: TrendingUp,
      tone: 'text-[#13462E] bg-[#EBF3EA]',
    },
    {
      label: 'Menunggu Verifikasi',
      value: isLoading ? '...' : String(stats?.waiting_verification ?? 0),
      sub: `${stats?.pending_payment ?? 0} menunggu pembayaran`,
      icon: CreditCard,
      tone: 'text-[#937121] bg-[#FFEFD4]',
    },
    {
      label: 'Pesanan Diproses',
      value: isLoading ? '...' : String(stats?.processing ?? 0),
      sub: 'Siap dikemas atau diambil',
      icon: ClipboardList,
      tone: 'text-[#13462E] bg-[#ECEFF4]',
    },
    {
      label: 'Produk & Stok Menipis',
      value: isLoading ? '...' : `${stats?.total_products ?? 0} Produk`,
      sub: `${stats?.low_stock_products ?? 0} di bawah batas min.`,
      icon: Package,
      tone: stats?.low_stock_products > 0 ? 'text-[#BA1A1A] bg-rose-50' : 'text-[#13462E] bg-[#EBF3EA]',
    },
    {
      label: 'Purchase Order Aktif',
      value: isLoading ? '...' : `${stats?.active_purchase_orders ?? 0} PO`,
      sub: `Sisa tagihan: ${formatRupiah(stats?.unpaid_po_balance || 0)}`,
      icon: FileSpreadsheet,
      tone: 'text-[#13462E] bg-[#FFEFD4]',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Dashboard Overview</h1>
          <p className="text-sm text-[#5C5F60]">Ringkasan operasional penjualan, pembayaran, stok, dan Purchase Order.</p>
        </div>
        {hasRole(['super_admin', 'admin_produk']) && (
          <Link
            to="/admin/purchase-orders"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
          >
            <span>Kelola Purchase Order (PO)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-[#E5E7EB] rounded-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5C5F60]">{card.label}</span>
                <span className={`w-8 h-8 rounded-sm flex items-center justify-center ${card.tone}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-xl font-semibold text-[#191C1E] tabular-nums">{card.value}</div>
              <div className="text-xs text-[#5C5F60]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Purchase Orders */}
        {hasRole(['super_admin', 'admin_produk', 'admin_keuangan']) && (
          <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">Purchase Order Terbaru</h2>
              <Link to="/admin/purchase-orders" className="text-xs font-semibold text-[#13462E] hover:underline">
                Lihat Semua &rarr;
              </Link>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {(poResp?.data || []).length === 0 ? (
                <div className="p-6 text-sm text-[#5C5F60]">Belum ada Purchase Order.</div>
              ) : (
                (poResp?.data || []).map((po) => (
                  <div key={po.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <div className="font-mono font-semibold text-[#13462E]">{po.po_number}</div>
                      <div className="text-xs text-[#5C5F60]">{po.supplier?.name} · {po.status} · {po.payment_status}</div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="font-semibold tabular-nums">{formatRupiah(po.grand_total)}</div>
                      <button
                        type="button"
                        onClick={() => openProtectedBlob(`/admin/purchase-orders/${po.id}/pdf`)}
                        className="text-[11px] font-semibold text-[#13462E] hover:underline"
                      >
                        Cetak PO
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Low Stock Alert */}
        {hasRole(['super_admin', 'admin_produk', 'admin_keuangan']) && (
          <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#C9A24D]" /> Peringatan Stok Minimum
              </h2>
              <Link to="/admin/products" className="text-xs font-semibold text-[#13462E] hover:underline">
                Kelola Produk &rarr;
              </Link>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {(lowStockResp?.data || []).length === 0 ? (
                <div className="p-6 text-sm text-[#5C5F60]">Semua stok produk di atas batas minimum.</div>
              ) : (
                (lowStockResp?.data || []).map((p) => (
                  <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <div className="font-semibold text-[#191C1E]">{p.name}</div>
                      <div className="text-xs text-[#5C5F60]">SKU: {p.sku} · Batas min: {p.min_stock_threshold}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-sm bg-rose-50 text-[#BA1A1A] border border-rose-200 text-xs font-semibold tabular-nums">
                      Sisa: {p.available_stock}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
