import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { RupiahInput } from '../../components/common/RupiahInput';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { formatDateTimeWIB, formatRupiah } from '../../utils/formatters';

function buildDefaultForm() {
  return {
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    minimum_purchase: 100000,
    maximum_discount: 50000,
    usage_limit: 100,
    starts_at: toInputDateTime(new Date()),
    expires_at: toInputDateTime(new Date(Date.now() + 30 * 86400 * 1000)),
    is_active: true,
  };
}

// datetime-local inputs hold local time; the API stores UTC, so convert in both directions.
function toInputDateTime(value) {
  const parsed = value ? new Date(value) : new Date();
  const d = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function AdminCouponsPage() {
  useDocumentTitle('Voucher & Promo');
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [form, setForm] = useState(() => buildDefaultForm());

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: adminApi.getCoupons,
  });

  const openCreate = () => {
    setEditing(null);
    setForm(buildDefaultForm());
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code,
      description: c.description || '',
      discount_type: c.discount_type,
      discount_value: Number(c.discount_value),
      minimum_purchase: Number(c.minimum_purchase || 0),
      maximum_discount: c.maximum_discount !== null && c.maximum_discount !== undefined ? Number(c.maximum_discount) : '',
      usage_limit: c.usage_limit !== null && c.usage_limit !== undefined ? Number(c.usage_limit) : '',
      starts_at: toInputDateTime(c.starts_at),
      expires_at: toInputDateTime(c.expires_at),
      is_active: Boolean(c.is_active),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        starts_at: new Date(form.starts_at).toISOString(),
        expires_at: new Date(form.expires_at).toISOString(),
        discount_value: Number(form.discount_value),
        minimum_purchase: Number(form.minimum_purchase || 0),
        maximum_discount: form.maximum_discount !== '' ? Number(form.maximum_discount) : null,
        usage_limit: form.usage_limit !== '' ? Number(form.usage_limit) : null,
      };
      if (editing) {
        await adminApi.updateCoupon(editing.id, payload);
        toast.success('Voucher berhasil diperbarui.');
      } else {
        await adminApi.createCoupon(payload);
        toast.success('Voucher berhasil dibuat.');
      }
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleToggleActive = async (c) => {
    setTogglingId(c.id);
    try {
      await adminApi.updateCoupon(c.id, { is_active: !c.is_active });
      toast.success(!c.is_active ? `Voucher ${c.code} diaktifkan.` : `Voucher ${c.code} dinonaktifkan.`);
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Voucher &amp; Promo</h1>
          <p className="text-sm text-[#5C5F60]">Kelola kode diskon untuk pembeli di halaman checkout. Aktif atau matikan voucher kapan saja.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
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
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={7} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (coupons || []).map((c) => (
              <tr key={c.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4">
                  <div className="font-mono font-semibold text-[#13462E]">{c.code}</div>
                  {c.description && <div className="text-[11px] text-[#5C5F60] line-clamp-1">{c.description}</div>}
                </td>
                <td className="py-3 px-4">
                  {c.discount_type === 'percentage' ? `${Number(c.discount_value)}%` : formatRupiah(c.discount_value)}
                  {c.maximum_discount ? (
                    <div className="text-[11px] text-[#5C5F60]">Maks. {formatRupiah(c.maximum_discount)}</div>
                  ) : null}
                </td>
                <td className="py-3 px-4 tabular-nums">{formatRupiah(c.minimum_purchase)}</td>
                <td className="py-3 px-4 tabular-nums">{c.used_count} / {c.usage_limit || '∞'}</td>
                <td className="py-3 px-4 text-xs">{formatDateTimeWIB(c.expires_at)}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(c.is_active)}
                    disabled={togglingId === c.id}
                    onClick={() => handleToggleActive(c)}
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-sm border text-[11px] font-semibold transition-colors ${
                      c.is_active
                        ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25 hover:bg-[#13462E] hover:text-white'
                        : 'bg-stone-100 text-stone-600 border-stone-300 hover:border-[#13462E]'
                    } disabled:opacity-50`}
                  >
                    <span>{togglingId === c.id ? '...' : c.is_active ? 'ON · Aktif' : 'OFF · Mati'}</span>
                  </button>
                </td>
                <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Hapus voucher ${c.code}?`)) return;
                      await adminApi.deleteCoupon(c.id);
                      toast.success('Voucher dihapus.');
                      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
                    }}
                    className="inline-flex items-center p-1.5 text-[#BA1A1A] hover:bg-rose-50 rounded-sm border border-transparent hover:border-rose-200"
                    title="Hapus voucher"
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">
                {editing ? `Edit Voucher: ${editing.code}` : 'Buat Voucher Baru'}
              </h2>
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
                <label className="block text-xs font-semibold mb-1">{form.discount_type === 'fixed' ? 'Nilai Diskon (Rp) *' : 'Nilai Diskon (%) *'}</label>
                {form.discount_type === 'fixed' ? (
                  <RupiahInput required min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
                ) : (
                  <input type="number" required min={1} max={100} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Min. Pembelian (Rp)</label>
                <RupiahInput min={0} value={form.minimum_purchase} onChange={(e) => setForm({ ...form, minimum_purchase: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Maks. Diskon (Rp, Opsional)</label>
                <RupiahInput min={0} value={form.maximum_discount} onChange={(e) => setForm({ ...form, maximum_discount: e.target.value })} placeholder="Kosong = tanpa batas" className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Batas Pemakaian (Opsional)</label>
                <input type="number" min={1} value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} placeholder="Kosong = tanpa batas" className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mulai Berlaku</label>
                <input type="datetime-local" required value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Berakhir Pada</label>
                <input type="datetime-local" required value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-xs" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Deskripsi (Opsional)</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                  <span>Voucher Aktif</span>
                </label>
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
