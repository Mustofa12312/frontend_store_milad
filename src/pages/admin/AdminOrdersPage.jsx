import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, FileDown, MessageCircle, Tag, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi, openProtectedBlob } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';
import { formatDateTimeWIB, formatRupiah, normalizeWhatsApp, ORDER_STATUS_META } from '../../utils/formatters';

export function AdminOrdersPage() {
  useDocumentTitle('Manajemen Pesanan');
  const qc = useQueryClient();
  const { hasRole } = useAdminAuthStore();

  const [statusFilter, setStatusFilter] = useState('');
  const [preorderFilter, setPreorderFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [courier, setCourier] = useState('');
  const [trackingNo, setTrackingNo] = useState('');
  const [statusDesc, setStatusDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: ordersResp, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, preorderFilter, search],
    queryFn: () =>
      adminApi.getOrders({
        status: statusFilter || undefined,
        is_preorder: preorderFilter !== '' ? preorderFilter : undefined,
        search: search || undefined,
        per_page: 30,
      }),
  });

  const { data: orderDetail, refetch: refetchDetail } = useQuery({
    queryKey: ['admin-order-detail', selectedOrderId],
    queryFn: () => adminApi.getOrder(selectedOrderId),
    enabled: Boolean(selectedOrderId),
  });

  const openOrder = (ord) => {
    setSelectedOrderId(ord.id);
    setNewStatus(ord.order_status);
    setCourier(ord.shipping_courier || '');
    setTrackingNo(ord.tracking_number || '');
    setStatusDesc('');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!orderDetail) return;
    setSaving(true);
    try {
      await adminApi.updateOrderStatus(orderDetail.id, {
        status: newStatus,
        shipping_courier: courier || null,
        tracking_number: trackingNo || null,
        description: statusDesc || null,
      });
      toast.success('Status pesanan diperbarui.');
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      refetchDetail();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Manajemen Pesanan</h1>
        <p className="text-sm text-[#5C5F60]">Pantau seluruh pesanan pelanggan, ubah status pengiriman, dan cetak invoice atau label.</p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor pesanan, nama, atau WhatsApp..."
          className="flex-1 min-w-[200px] rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white">
          <option value="">Semua Status</option>
          {Object.entries(ORDER_STATUS_META).map(([k, meta]) => (
            <option key={k} value={k}>{meta.label}</option>
          ))}
        </select>
        <select value={preorderFilter} onChange={(e) => setPreorderFilter(e.target.value)} className="rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white">
          <option value="">Semua Tipe</option>
          <option value="0">Ready Stock</option>
          <option value="1">Pre-Order</option>
        </select>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">No. Pesanan</th>
              <th className="py-3 px-4">Pembeli</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Pembayaran</th>
              <th className="py-3 px-4">Status Pesanan</th>
              <th className="py-3 px-4">Tanggal</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={7} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (ordersResp?.data || []).map((ord) => (
              <tr key={ord.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-mono font-semibold text-[#13462E]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{ord.order_number}</span>
                    {ord.is_preorder && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 font-sans text-[10px] font-semibold uppercase">
                        PO
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="font-semibold">{ord.customer_name}</div>
                  <div className="text-xs text-[#5C5F60]">{ord.customer_phone}</div>
                </td>
                <td className="py-3 px-4 font-semibold tabular-nums">{formatRupiah(ord.grand_total)}</td>
                <td className="py-3 px-4"><PaymentStatusBadge status={ord.payment_status} /></td>
                <td className="py-3 px-4"><OrderStatusBadge status={ord.order_status} /></td>
                <td className="py-3 px-4 text-xs">{formatDateTimeWIB(ord.created_at)}</td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openOrder(ord)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => openProtectedBlob(`/admin/orders/${ord.id}/invoice`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => openProtectedBlob(`/admin/orders/${ord.id}/label`)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                  >
                    <Tag className="w-3.5 h-3.5" /> Label
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedOrderId && orderDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-[#E5E7EB] max-w-3xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xl font-semibold text-[#13462E]">{orderDetail.order_number}</span>
                  {orderDetail.is_preorder && (
                    <span className="px-2 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                      Pre-Order
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#5C5F60]">{orderDetail.customer_name} · {orderDetail.customer_phone}</div>
              </div>
              <button type="button" onClick={() => setSelectedOrderId(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-4 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><strong>Pengambilan:</strong> {orderDetail.fulfillment_method === 'pickup' ? 'Ambil di Lokasi' : 'Pengiriman Ekspedisi'}</div>
                {orderDetail.customer_phone && (
                  <a
                    href={`https://wa.me/${normalizeWhatsApp(orderDetail.customer_phone)}?text=${encodeURIComponent(
                      `Assalamu'alaikum ${orderDetail.customer_name}, kami dari Panitia Panyeppen Heritage Store terkait pesanan ${orderDetail.order_number}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#13462E] text-white font-semibold hover:bg-[#191C1E]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Chat WA Pembeli
                  </a>
                )}
              </div>
              {orderDetail.shipping_address && <div><strong>Alamat:</strong> {orderDetail.shipping_address}</div>}
              {orderDetail.shipping_courier && (
                <div><strong>Pengiriman:</strong> {orderDetail.shipping_courier} · Resi: <span className="font-mono">{orderDetail.tracking_number || '-'}</span></div>
              )}
              {orderDetail.notes && <div><strong>Catatan Pembeli:</strong> {orderDetail.notes}</div>}
            </div>

            <div className="border border-[#E5E7EB] rounded-sm overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F5F7] border-b border-[#E5E7EB]">
                  <tr>
                    <th className="p-2.5">Produk</th>
                    <th className="p-2.5 text-right">Harga</th>
                    <th className="p-2.5 text-right">Qty</th>
                    <th className="p-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {(orderDetail.items || []).map((item) => {
                    const variantText = item.variant_snapshot
                      ? Object.entries(item.variant_snapshot)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(', ')
                      : '';
                    return (
                      <tr key={item.id}>
                        <td className="p-2.5">
                          <div className="font-semibold">
                            <span>{item.product_name}</span>
                            {item.is_preorder && (
                              <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                                PO
                              </span>
                            )}
                          </div>
                          {variantText && <div className="text-[11px] text-[#5C5F60]">{variantText}</div>}
                        </td>
                        <td className="p-2.5 text-right tabular-nums">{formatRupiah(item.price)}</td>
                        <td className="p-2.5 text-right tabular-nums">{item.quantity}</td>
                        <td className="p-2.5 text-right tabular-nums font-semibold">{formatRupiah(item.subtotal)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#5C5F60]">Subtotal</span>
                <span className="tabular-nums">{formatRupiah(orderDetail.subtotal)}</span>
              </div>
              {Number(orderDetail.discount_total) > 0 && (
                <div className="flex justify-between text-[#1E5037]">
                  <span>Diskon{orderDetail.coupon_code ? ` (${orderDetail.coupon_code})` : ''}</span>
                  <span className="tabular-nums">- {formatRupiah(orderDetail.discount_total)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C5F60]">Ongkos Kirim</span>
                <span className="tabular-nums">{Number(orderDetail.shipping_cost) > 0 ? formatRupiah(orderDetail.shipping_cost) : 'Gratis'}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#13462E] pt-1.5 border-t border-[#E5E7EB]">
                <span>Total Tagihan</span>
                <span className="tabular-nums">{formatRupiah(orderDetail.grand_total)}</span>
              </div>
            </div>

            {(orderDetail.status_histories || []).length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-xs uppercase tracking-wider text-[#5C5F60]">Riwayat Status</h3>
                <div className="space-y-2 border-l-2 border-[#C9A24D]/60 pl-3 ml-1">
                  {orderDetail.status_histories.map((hist) => (
                    <div key={hist.id} className="text-xs">
                      <span className="font-semibold text-[#13462E]">{hist.status}</span>
                      <span className="text-[#5C5F60]"> · {formatDateTimeWIB(hist.created_at)}</span>
                      {hist.description && <div className="text-[#5C5F60]">{hist.description}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasRole(['super_admin', 'admin_pesanan']) && (
              <form onSubmit={handleUpdateStatus} className="border border-[#E5E7EB] rounded-sm p-4 space-y-3 bg-[#F4F5F7]">
                <h3 className="font-semibold text-sm text-[#13462E]">Perbarui Status Pesanan</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="rounded-sm border border-[#E5E7EB] bg-white px-3 py-2">
                    {Object.entries(ORDER_STATUS_META).map(([k, meta]) => (
                      <option key={k} value={k}>{meta.label}</option>
                    ))}
                  </select>
                  <input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Ekspedisi (JNE/J&T)" className="rounded-sm border border-[#E5E7EB] bg-white px-3 py-2" />
                  <input value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="Nomor Resi" className="rounded-sm border border-[#E5E7EB] bg-white px-3 py-2" />
                </div>
                <input value={statusDesc} onChange={(e) => setStatusDesc(e.target.value)} placeholder="Keterangan perubahan status..." className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs" />
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold">
                  {saving ? 'Menyimpan...' : 'Simpan Status'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
