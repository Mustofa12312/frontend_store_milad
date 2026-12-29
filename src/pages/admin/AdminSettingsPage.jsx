import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';

export function AdminSettingsPage() {
  useDocumentTitle('Pengaturan Toko & PO');
  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminApi.getSettings,
  });

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings && !form) {
      setForm(settings);
    }
  }, [settings, form]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSettings(form);
      toast.success('Pengaturan toko & PO berhasil disimpan.');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="p-6 text-sm text-[#5C5F60]">Memuat pengaturan...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Pengaturan Toko &amp; PO</h1>
        <p className="text-sm text-[#5C5F60]">Khusus Super Admin — kelola identitas toko, rekening bank, ongkir, serta parameter default Purchase Order.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Toko *</label>
            <input required value={form.store_name || ''} onChange={(e) => setForm({ ...form, store_name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input value={form.store_tagline || ''} onChange={(e) => setForm({ ...form, store_tagline: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Admin (628...) *</label>
            <input required value={form.store_whatsapp || ''} onChange={(e) => setForm({ ...form, store_whatsapp: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Toko</label>
            <input type="email" value={form.store_email || ''} onChange={(e) => setForm({ ...form, store_email: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Alamat Pondok Pesantren</label>
            <textarea rows={2} value={form.store_address || ''} onChange={(e) => setForm({ ...form, store_address: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Lokasi Pengambilan (Pickup)</label>
            <input value={form.pickup_location_info || ''} onChange={(e) => setForm({ ...form, pickup_location_info: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Ongkir Flat (Rp)</label>
            <input type="number" required value={form.shipping_flat_rate || 0} onChange={(e) => setForm({ ...form, shipping_flat_rate: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Batas Waktu Bayar (Jam)</label>
            <input type="number" required value={form.payment_expiry_hours || 24} onChange={(e) => setForm({ ...form, payment_expiry_hours: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default DP PO (%)</label>
            <input type="number" min={1} max={100} required value={form.po_default_dp_percentage || 50} onChange={(e) => setForm({ ...form, po_default_dp_percentage: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold mb-1">Nama Merchant QRIS</label>
            <input value={form.qris_merchant_name || ''} onChange={(e) => setForm({ ...form, qris_merchant_name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold mb-1">Daftar Rekening Bank (JSON)</label>
            <textarea rows={4} value={form.bank_accounts || '[]'} onChange={(e) => setForm({ ...form, bank_accounts: e.target.value })} className="w-full font-mono text-xs rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold mb-1">Syarat &amp; Catatan Standar PO</label>
            <textarea rows={2} value={form.po_terms || ''} onChange={(e) => setForm({ ...form, po_terms: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4]"
        >
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  );
}
