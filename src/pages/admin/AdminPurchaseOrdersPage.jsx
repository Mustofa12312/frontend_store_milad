import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Eye, FileDown, PackageCheck, Plus, Trash2, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi, openProtectedBlob } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';
import { formatRupiah } from '../../utils/formatters';

const PO_STATUS_LABEL = {
  DRAFT: 'Draft',
  SUBMITTED: 'Diajukan',
  APPROVED: 'Disetujui',
  ORDERED: 'Dipesan ke Supplier',
  PARTIAL_RECEIVED: 'Diterima Sebagian',
  RECEIVED: 'Diterima Lengkap',
  CANCELLED: 'Dibatalkan',
};

const PO_PAYMENT_LABEL = {
  UNPAID: 'Belum Dibayar',
  DP_PAID: 'DP Terbayar',
  PAID: 'Lunas',
};

export function AdminPurchaseOrdersPage() {
  useDocumentTitle('Purchase Orders (PO)');
  const qc = useQueryClient();
  const { hasRole } = useAdminAuthStore();

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [detailPoId, setDetailPoId] = useState(null);

  // Create PO form state
  const [supplierId, setSupplierId] = useState('');
  const [paymentScheme, setPaymentScheme] = useState('dp');
  const [dpPercentage, setDpPercentage] = useState(50);
  const [expectedDate, setExpectedDate] = useState('');
  const [shippingCost, setShippingCost] = useState(0);
  const [notes, setNotes] = useState('');
  const [poItems, setPoItems] = useState([{ product_id: '', product_variant_id: '', quantity_ordered: 10, unit_cost: 0 }]);
  const [creating, setCreating] = useState(false);

  // Payment modal state
  const [paymentType, setPaymentType] = useState('dp');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentProof, setPaymentProof] = useState(null);
  const [submittingPay, setSubmittingPay] = useState(false);

  // Receive goods state
  const [deliveryNote, setDeliveryNote] = useState('');
  const [receiveNotes, setReceiveNotes] = useState('');
  const [receiveQtyMap, setReceiveQtyMap] = useState({});
  const [submittingReceive, setSubmittingReceive] = useState(false);

  const { data: listResp, isLoading } = useQuery({
    queryKey: ['admin-purchase-orders', statusFilter, search],
    queryFn: () => adminApi.getPurchaseOrders({ status: statusFilter || undefined, search: search || undefined, per_page: 30 }),
  });

  const { data: suppliers } = useQuery({
    queryKey: ['admin-suppliers-active'],
    queryFn: () => adminApi.getSuppliers({ is_active: 1 }),
  });

  const { data: productsResp } = useQuery({
    queryKey: ['admin-products-for-po'],
    queryFn: () => adminApi.getProducts({ per_page: 100 }),
  });

  const { data: detailPo, refetch: refetchDetail } = useQuery({
    queryKey: ['admin-purchase-order-detail', detailPoId],
    queryFn: () => adminApi.getPurchaseOrder(detailPoId),
    enabled: Boolean(detailPoId),
  });

  const products = productsResp?.data || [];
  const purchaseOrders = listResp?.data || [];

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ['admin-purchase-orders'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    if (detailPoId) refetchDetail();
  };

  const handleProductPick = (idx, productId) => {
    const prod = products.find((p) => String(p.id) === String(productId));
    setPoItems((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              product_id: productId,
              product_variant_id: '',
              unit_cost: prod ? Number(prod.price) : 0,
            }
          : row
      )
    );
  };

  const createSubtotal = poItems.reduce(
    (sum, item) => sum + Number(item.quantity_ordered || 0) * Number(item.unit_cost || 0),
    0
  );
  const createGrandTotal = Math.max(0, createSubtotal + Number(shippingCost || 0));
  const createDpAmount = paymentScheme === 'dp' ? Math.round(createGrandTotal * (Number(dpPercentage || 50) / 100)) : createGrandTotal;

  const handleCreatePo = async (e) => {
    e.preventDefault();
    if (!supplierId) {
      toast.error('Pilih supplier terlebih dahulu.');
      return;
    }
    const validItems = poItems.filter((i) => i.product_id && Number(i.quantity_ordered) > 0);
    if (validItems.length === 0) {
      toast.error('Tambahkan minimal 1 item produk.');
      return;
    }

    setCreating(true);
    try {
      const res = await adminApi.createPurchaseOrder({
        supplier_id: Number(supplierId),
        expected_date: expectedDate || null,
        payment_scheme: paymentScheme,
        dp_percentage: Number(dpPercentage),
        shipping_cost: Number(shippingCost || 0),
        notes: notes || null,
        items: validItems.map((i) => ({
          product_id: Number(i.product_id),
          product_variant_id: i.product_variant_id ? Number(i.product_variant_id) : null,
          quantity_ordered: Number(i.quantity_ordered),
          unit_cost: Number(i.unit_cost),
        })),
      });
      toast.success(`PO ${res.data.po_number} berhasil dibuat.`);
      setShowCreate(false);
      setPoItems([{ product_id: '', product_variant_id: '', quantity_ordered: 10, unit_cost: 0 }]);
      setNotes('');
      refreshAll();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setCreating(false);
    }
  };

  const runAction = async (fn, successMsg) => {
    try {
      await fn();
      toast.success(successMsg);
      refreshAll();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!detailPo) return;
    const fd = new FormData();
    fd.append('payment_type', paymentType);
    fd.append('payment_method', paymentMethod);
    fd.append('amount', paymentAmount);
    if (paymentRef) fd.append('reference_number', paymentRef);
    if (paymentNotes) fd.append('notes', paymentNotes);
    if (paymentProof) fd.append('proof', paymentProof);

    setSubmittingPay(true);
    try {
      await adminApi.recordPurchaseOrderPayment(detailPo.id, fd);
      toast.success('Pembayaran PO berhasil dicatat.');
      setPaymentAmount('');
      setPaymentRef('');
      setPaymentNotes('');
      setPaymentProof(null);
      refreshAll();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleReceiveGoods = async (e) => {
    e.preventDefault();
    if (!detailPo) return;
    const items = (detailPo.items || [])
      .map((item) => ({
        purchase_order_item_id: item.id,
        quantity_received: Number(receiveQtyMap[item.id] ?? 0),
      }))
      .filter((x) => x.quantity_received > 0);

    if (items.length === 0) {
      toast.error('Isi jumlah barang diterima minimal 1 item.');
      return;
    }

    setSubmittingReceive(true);
    try {
      await adminApi.receivePurchaseOrderGoods(detailPo.id, {
        delivery_note_number: deliveryNote || null,
        notes: receiveNotes || null,
        items,
      });
      toast.success('Penerimaan barang dicatat & stok produk bertambah.');
      setReceiveQtyMap({});
      setDeliveryNote('');
      setReceiveNotes('');
      refreshAll();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSubmittingReceive(false);
    }
  };

  const openDetailModal = (po) => {
    setDetailPoId(po.id);
    const remaining = Math.max(0, Number(po.grand_total) - Number(po.paid_amount));
    setPaymentType(po.payment_status === 'UNPAID' && po.payment_scheme === 'dp' ? 'dp' : 'settlement');
    setPaymentAmount(
      String(po.payment_status === 'UNPAID' && po.payment_scheme === 'dp' ? Number(po.dp_amount) : remaining)
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Purchase Orders (PO)</h1>
          <p className="text-sm text-[#5C5F60]">Pengadaan barang ke supplier dengan dukungan DP, pelunasan, dan penerimaan stok.</p>
        </div>
        {hasRole(['super_admin', 'admin_produk']) && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
          >
            <Plus className="w-4 h-4" />
            <span>Buat PO Baru</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor PO atau supplier..."
          className="flex-1 min-w-[200px] rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-[#13462E]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#13462E]"
        >
          <option value="">Semua Status PO</option>
          {Object.entries(PO_STATUS_LABEL).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">No. PO</th>
              <th className="py-3 px-4">Supplier</th>
              <th className="py-3 px-4">Skema</th>
              <th className="py-3 px-4">Total PO</th>
              <th className="py-3 px-4">Dibayar</th>
              <th className="py-3 px-4">Pembayaran</th>
              <th className="py-3 px-4">Status PO</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={8} className="p-6 text-center text-[#5C5F60]">Memuat data...</td></tr>
            ) : purchaseOrders.length === 0 ? (
              <tr><td colSpan={8} className="p-6 text-center text-[#5C5F60]">Belum ada data Purchase Order.</td></tr>
            ) : (
              purchaseOrders.map((po) => (
                <tr key={po.id} className="hover:bg-[#F6F6F6]">
                  <td className="py-3 px-4 font-mono font-semibold text-[#13462E]">{po.po_number}</td>
                  <td className="py-3 px-4">{po.supplier?.name || '-'}</td>
                  <td className="py-3 px-4 text-xs">
                    {po.payment_scheme === 'dp' ? `DP ${Number(po.dp_percentage)}% & Lunas` : 'Penuh 100%'}
                  </td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{formatRupiah(po.grand_total)}</td>
                  <td className="py-3 px-4 tabular-nums">{formatRupiah(po.paid_amount)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-sm text-xs font-semibold bg-[#F4F5F7] border border-[#E5E7EB]">
                      {PO_PAYMENT_LABEL[po.payment_status] || po.payment_status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-sm text-xs font-semibold bg-[#EBF3EA] text-[#13462E]">
                      {PO_STATUS_LABEL[po.status] || po.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openDetailModal(po)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                    >
                      <Eye className="w-3.5 h-3.5" /> Kelola
                    </button>
                    <button
                      type="button"
                      onClick={() => openProtectedBlob(`/admin/purchase-orders/${po.id}/pdf`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                    >
                      <FileDown className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create PO Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreatePo} className="bg-white rounded-sm border border-[#E5E7EB] max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Buat Purchase Order Baru</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Supplier *</label>
                <select
                  required
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm bg-white"
                >
                  <option value="">-- Pilih Supplier --</option>
                  {(suppliers || []).map((s) => (
                    <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Estimasi Tiba</label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Skema Pembayaran *</label>
                <select
                  value={paymentScheme}
                  onChange={(e) => setPaymentScheme(e.target.value)}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm bg-white"
                >
                  <option value="dp">DP (Uang Muka) &amp; Pelunasan</option>
                  <option value="full">Bayar Penuh (100%)</option>
                </select>
              </div>
              {paymentScheme === 'dp' && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Persentase DP (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={dpPercentage}
                    onChange={(e) => setDpPercentage(e.target.value)}
                    className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Ongkos Kirim (Rp)</label>
                <input
                  type="number"
                  min={0}
                  value={shippingCost}
                  onChange={(e) => setShippingCost(e.target.value)}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#13462E]">Item Pengadaan</span>
                <button
                  type="button"
                  onClick={() => setPoItems((p) => [...p, { product_id: '', product_variant_id: '', quantity_ordered: 10, unit_cost: 0 }])}
                  className="text-xs font-semibold text-[#13462E] hover:underline"
                >
                  + Tambah Item
                </button>
              </div>

              {poItems.map((row, idx) => {
                const pickedProd = products.find((p) => String(p.id) === String(row.product_id));
                const variants = pickedProd?.variants || [];
                return (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end bg-[#F4F5F7] p-3 rounded-sm border border-[#E5E7EB]">
                    <div className="col-span-12 sm:col-span-5">
                      <label className="block text-[11px] font-semibold mb-1">Produk</label>
                      <select
                        required
                        value={row.product_id}
                        onChange={(e) => handleProductPick(idx, e.target.value)}
                        className="w-full rounded-sm border border-[#E5E7EB] px-2.5 py-2 text-xs bg-white"
                      >
                        <option value="">-- Pilih Produk --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Varian</label>
                      <select
                        value={row.product_variant_id}
                        onChange={(e) => setPoItems((prev) => prev.map((r, i) => (i === idx ? { ...r, product_variant_id: e.target.value } : r)))}
                        disabled={variants.length === 0}
                        className="w-full rounded-sm border border-[#E5E7EB] px-2 py-2 text-xs bg-white disabled:opacity-50"
                      >
                        <option value="">Utama</option>
                        {variants.map((v) => (
                          <option key={v.id} value={v.id}>{v.variant_value}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Qty</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={row.quantity_ordered}
                        onChange={(e) => setPoItems((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity_ordered: e.target.value } : r)))}
                        className="w-full rounded-sm border border-[#E5E7EB] px-2 py-2 text-xs bg-white"
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Harga Beli</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={row.unit_cost}
                        onChange={(e) => setPoItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unit_cost: e.target.value } : r)))}
                        className="w-full rounded-sm border border-[#E5E7EB] px-2 py-2 text-xs bg-white"
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-1 text-right">
                      {poItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPoItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-2 text-[#BA1A1A]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Catatan PO</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>

            <div className="bg-[#ECEFF4] p-4 rounded-sm flex flex-wrap justify-between gap-4 text-sm">
              <div>Total Nilai PO: <strong className="text-[#13462E] tabular-nums">{formatRupiah(createGrandTotal)}</strong></div>
              <div>Nominal DP ({paymentScheme === 'dp' ? `${dpPercentage}%` : '100%'}): <strong className="text-[#13462E] tabular-nums">{formatRupiah(createDpAmount)}</strong></div>
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-sm font-semibold">
                Batal
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold hover:bg-[#FFEFD4]"
              >
                {creating ? 'Menyimpan...' : 'Simpan Purchase Order'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Detail & Workflow Modal */}
      {detailPoId && detailPo && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-[#E5E7EB] max-w-4xl w-full p-6 space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <div className="font-mono text-xl font-semibold text-[#13462E]">{detailPo.po_number}</div>
                <div className="text-xs text-[#5C5F60] mt-1">
                  Supplier: <strong>{detailPo.supplier?.name}</strong> · Status: <strong>{PO_STATUS_LABEL[detailPo.status]}</strong> · Bayar: <strong>{PO_PAYMENT_LABEL[detailPo.payment_status]}</strong>
                </div>
              </div>
              <button type="button" onClick={() => setDetailPoId(null)}><X className="w-5 h-5" /></button>
            </div>

            {/* Workflow Action Buttons */}
            <div className="flex flex-wrap gap-2">
              {['DRAFT', 'SUBMITTED'].includes(detailPo.status) && hasRole(['super_admin', 'admin_keuangan']) && (
                <button
                  type="button"
                  onClick={() => runAction(() => adminApi.approvePurchaseOrder(detailPo.id), 'PO disetujui.')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold"
                >
                  <Check className="w-3.5 h-3.5" /> Setujui PO
                </button>
              )}
              {['DRAFT', 'SUBMITTED', 'APPROVED'].includes(detailPo.status) && hasRole(['super_admin', 'admin_produk']) && (
                <button
                  type="button"
                  onClick={() => runAction(() => adminApi.markOrderedPurchaseOrder(detailPo.id), 'PO ditandai dipesan ke supplier.')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold"
                >
                  Pesan ke Supplier
                </button>
              )}
              <button
                type="button"
                onClick={() => openProtectedBlob(`/admin/purchase-orders/${detailPo.id}/pdf`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
              >
                <FileDown className="w-3.5 h-3.5" /> Cetak PO (PDF)
              </button>
              {!['PARTIAL_RECEIVED', 'RECEIVED', 'CANCELLED'].includes(detailPo.status) && hasRole(['super_admin', 'admin_produk']) && (
                <button
                  type="button"
                  onClick={() => runAction(() => adminApi.cancelPurchaseOrder(detailPo.id, { reason: 'Dibatalkan oleh admin' }), 'PO dibatalkan.')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-rose-300 text-[#BA1A1A] text-xs font-semibold"
                >
                  Batalkan PO
                </button>
              )}
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#F4F5F7] p-3 rounded-sm border border-[#E5E7EB]">
                <div className="text-[#5C5F60]">Total Nilai PO</div>
                <div className="text-sm font-semibold text-[#13462E] tabular-nums mt-0.5">{formatRupiah(detailPo.grand_total)}</div>
              </div>
              <div className="bg-[#F4F5F7] p-3 rounded-sm border border-[#E5E7EB]">
                <div className="text-[#5C5F60]">Nominal DP ({Number(detailPo.dp_percentage)}%)</div>
                <div className="text-sm font-semibold tabular-nums mt-0.5">{formatRupiah(detailPo.dp_amount)}</div>
              </div>
              <div className="bg-[#F4F5F7] p-3 rounded-sm border border-[#E5E7EB]">
                <div className="text-[#5C5F60]">Sudah Dibayar</div>
                <div className="text-sm font-semibold text-[#1E5037] tabular-nums mt-0.5">{formatRupiah(detailPo.paid_amount)}</div>
              </div>
              <div className="bg-[#F4F5F7] p-3 rounded-sm border border-[#E5E7EB]">
                <div className="text-[#5C5F60]">Sisa Pelunasan</div>
                <div className="text-sm font-semibold text-[#BA1A1A] tabular-nums mt-0.5">
                  {formatRupiah(Math.max(0, Number(detailPo.grand_total) - Number(detailPo.paid_amount)))}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="border border-[#E5E7EB] rounded-sm overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F5F7] border-b border-[#E5E7EB]">
                  <tr>
                    <th className="p-2.5">Produk</th>
                    <th className="p-2.5">SKU</th>
                    <th className="p-2.5 text-right">Dipesan</th>
                    <th className="p-2.5 text-right">Diterima</th>
                    <th className="p-2.5 text-right">Harga Beli</th>
                    <th className="p-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {(detailPo.items || []).map((item) => (
                    <tr key={item.id}>
                      <td className="p-2.5 font-semibold">{item.product_name} {item.variant_label ? `(${item.variant_label})` : ''}</td>
                      <td className="p-2.5">{item.sku}</td>
                      <td className="p-2.5 text-right tabular-nums">{item.quantity_ordered}</td>
                      <td className="p-2.5 text-right tabular-nums font-semibold text-[#13462E]">{item.quantity_received}</td>
                      <td className="p-2.5 text-right tabular-nums">{formatRupiah(item.unit_cost)}</td>
                      <td className="p-2.5 text-right tabular-nums font-semibold">{formatRupiah(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Record Payment (DP / Pelunasan) */}
              {detailPo.payment_status !== 'PAID' && detailPo.status !== 'CANCELLED' && hasRole(['super_admin', 'admin_keuangan']) && (
                <form onSubmit={handleRecordPayment} className="border border-[#E5E7EB] rounded-sm p-4 space-y-3 bg-[#F4F5F7]">
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#13462E]">
                    <Wallet className="w-4 h-4 text-[#C9A24D]" />
                    <span>Catat Pembayaran (DP / Pelunasan)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value)}
                      className="rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="dp">DP (Uang Muka)</option>
                      <option value="settlement">Pelunasan</option>
                      <option value="full">Pembayaran Penuh</option>
                    </select>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="bank_transfer">Transfer Bank</option>
                      <option value="cash">Tunai</option>
                      <option value="qris">QRIS</option>
                    </select>
                  </div>
                  <input
                    type="number"
                    min={1}
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Nominal (Rp)"
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="Nomor Referensi Transfer (opsional)"
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => setPaymentProof(e.target.files?.[0] || null)}
                    className="w-full text-xs"
                  />
                  <input
                    type="text"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    placeholder="Catatan pembayaran..."
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submittingPay}
                    className="w-full py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
                  >
                    {submittingPay ? 'Menyimpan...' : 'Simpan Pembayaran PO'}
                  </button>
                </form>
              )}

              {/* Receive Goods */}
              {['APPROVED', 'ORDERED', 'PARTIAL_RECEIVED'].includes(detailPo.status) && hasRole(['super_admin', 'admin_produk']) && (
                <form onSubmit={handleReceiveGoods} className="border border-[#E5E7EB] rounded-sm p-4 space-y-3 bg-[#F4F5F7]">
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#13462E]">
                    <PackageCheck className="w-4 h-4 text-[#13462E]" />
                    <span>Catat Penerimaan Barang (Tambah Stok)</span>
                  </div>
                  <input
                    type="text"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="No. Surat Jalan Supplier (opsional)"
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  />
                  <div className="space-y-2">
                    {(detailPo.items || [])
                      .filter((it) => it.quantity_ordered > it.quantity_received)
                      .map((it) => {
                        const rem = it.quantity_ordered - it.quantity_received;
                        return (
                          <div key={it.id} className="flex items-center justify-between gap-2 bg-white p-2 rounded-sm border border-[#E5E7EB] text-xs">
                            <span>{it.product_name} (Sisa: {rem})</span>
                            <input
                              type="number"
                              min={0}
                              max={rem}
                              value={receiveQtyMap[it.id] ?? ''}
                              onChange={(e) => setReceiveQtyMap((m) => ({ ...m, [it.id]: e.target.value }))}
                              placeholder={`Maks ${rem}`}
                              className="w-24 rounded-sm border border-[#E5E7EB] px-2 py-1 text-xs"
                            />
                          </div>
                        );
                      })}
                  </div>
                  <input
                    type="text"
                    value={receiveNotes}
                    onChange={(e) => setReceiveNotes(e.target.value)}
                    placeholder="Catatan penerimaan..."
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submittingReceive}
                    className="w-full py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold hover:bg-[#191C1E]"
                  >
                    {submittingReceive ? 'Memproses...' : 'Terima Barang & Tambah Stok'}
                  </button>
                </form>
              )}
            </div>

            {/* Payment & Receipt Histories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="border border-[#E5E7EB] rounded-sm p-4 space-y-2">
                <h3 className="font-semibold text-[#13462E]">Riwayat Pembayaran PO</h3>
                {(detailPo.payments || []).length === 0 ? (
                  <p className="text-[#5C5F60]">Belum ada pembayaran tercatat.</p>
                ) : (
                  (detailPo.payments || []).map((pay) => (
                    <div key={pay.id} className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                      <div>
                        <div className="font-semibold uppercase">{pay.payment_type} · {pay.payment_method}</div>
                        <div className="text-[#5C5F60]">{pay.reference_number || '-'}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold tabular-nums">{formatRupiah(pay.amount)}</div>
                        {pay.proof_path && (
                          <button
                            type="button"
                            onClick={() => openProtectedBlob(`/admin/purchase-order-payments/${pay.id}/proof`)}
                            className="text-[#13462E] underline"
                          >
                            Lihat Bukti
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border border-[#E5E7EB] rounded-sm p-4 space-y-2">
                <h3 className="font-semibold text-[#13462E]">Riwayat Penerimaan Barang (GRN)</h3>
                {(detailPo.receipts || []).length === 0 ? (
                  <p className="text-[#5C5F60]">Belum ada barang diterima.</p>
                ) : (
                  (detailPo.receipts || []).map((rec) => (
                    <div key={rec.id} className="border-b border-[#E5E7EB] pb-2">
                      <div className="font-mono font-semibold text-[#13462E]">{rec.receipt_number}</div>
                      <div className="text-[#5C5F60]">Surat Jalan: {rec.delivery_note_number || '-'}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
