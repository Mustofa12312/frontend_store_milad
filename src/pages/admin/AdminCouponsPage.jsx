import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { formatDateTimeWIB, formatRupiah } from '../../utils/formatters';

export function AdminCouponsPage() {
  useDocumentTitle('Voucher & Promo');
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(() => ({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    minimum_purchase: 100000,
    maximum_discount: 50000,
    usage_limit: 100,
    starts_at: new Date().toISOString().slice(0, 16),
    expires_at: new Date(Date.now() + 30 * 86400 * 1000).toISOString().slice(0, 16),
    is_active: true,
  }));

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: adminApi.getCoupons,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createCoupon({
        ...form,
        discount_value: Number(form.discount_value),
        minimum_purchase: Number(form.minimum_purchase),
        maximum_discount: form.maximum_discount ? Number(form.maximum_discount) : null,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      });
      toast.success('Voucher berhasil dibuat.');
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Voucher &amp; Promo</h1>
          <p className="text-sm text-[#5C5F60]">Kelola kode diskon untuk pembeli di halaman checkout.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
        >
          <Plus className="w-4 h-4" /> Buat Voucher
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Kode</th>
              <th className="py-3 px-4">Tipe &amp; Nilai</th>
              <th className="py-3 px-4">Min. Belanja</th>
              <th className="py-3 px-4">Penggunaan</th>
              <th className="py-3 px-4">Berakhir</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={6} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (coupons || []).map((c) => (
              <tr key={c.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-mono font-semibold text-[#13462E]">{c.code}</td>
                <td className="py-3 px-4">
                  {c.discount_type === 'percentage' ? `${Number(c.discount_value)}%` : formatRupiah(c.discount_value)}
                </td>
                <td className="py-3 px-4 tabular-nums">{formatRupiah(c.minimum_purchase)}</td>
                <td className="py-3 px-4 tabular-nums">{c.used_count} / {c.usage_limit || '∞'}</td>
                <td className="py-3 px-4 text-xs">{formatDateTimeWIB(c.expires_at)}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.deleteCoupon(c.id);
                      toast.success('Voucher dihapus.');
                      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
                    }}
                    className="p-1.5 text-[#BA1A1A] hover:bg-rose-50 rounded-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">Buat Voucher Baru</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Kode *</label>
                <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 uppercase" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tipe Diskon</label>
                <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white">
                  <option value="percentage">Persentase (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nilai Diskon *</label>
                <input type="number" required min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Min. Pembelian (Rp)</label>
                <input type="number" min={0} value={form.minimum_purchase} onChange={(e) => setForm({ ...form, minimum_purchase: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mulai Berlaku</label>
                <input type="datetime-local" required value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Berakhir Pada</label>
                <input type="datetime-local" required value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-xs" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold">Simpan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
