import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';

const EMPTY_FORM = {
  code: '',
  name: '',
  contact_person: '',
  phone: '',
  email: '',
  address: '',
  bank_name: '',
  bank_account_number: '',
  bank_account_holder: '',
  is_active: true,
};

export function AdminSuppliersPage() {
  useDocumentTitle('Supplier / Vendor');
  const qc = useQueryClient();
  const { hasRole } = useAdminAuthStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: suppliers, isLoading } = useQuery({
    queryKey: ['admin-suppliers', search],
    queryFn: () => adminApi.getSuppliers({ search: search || undefined }),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (sup) => {
    setEditingId(sup.id);
    setForm({
      code: sup.code || '',
      name: sup.name || '',
      contact_person: sup.contact_person || '',
      phone: sup.phone || '',
      email: sup.email || '',
      address: sup.address || '',
      bank_name: sup.bank_name || '',
      bank_account_number: sup.bank_account_number || '',
      bank_account_holder: sup.bank_account_holder || '',
      is_active: Boolean(sup.is_active),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateSupplier(editingId, form);
        toast.success('Supplier berhasil diperbarui.');
      } else {
        await adminApi.createSupplier(form);
        toast.success('Supplier berhasil ditambahkan.');
      }
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-suppliers'] });
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Supplier &amp; Vendor</h1>
          <p className="text-sm text-[#5C5F60]">Kelola data konveksi, percetakan, pengrajin, dan rekening pembayaran PO.</p>
        </div>
        {hasRole(['super_admin', 'admin_produk']) && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
          >
            <Plus className="w-4 h-4" /> Tambah Supplier
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari kode, nama supplier, atau telepon..."
          className="w-full max-w-md rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-[#13462E]"
        />
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Kode</th>
              <th className="py-3 px-4">Nama Supplier</th>
              <th className="py-3 px-4">PIC</th>
              <th className="py-3 px-4">Telepon</th>
              <th className="py-3 px-4">Rekening Bank</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={7} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (suppliers || []).map((s) => (
              <tr key={s.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-mono font-semibold text-[#13462E]">{s.code}</td>
                <td className="py-3 px-4 font-semibold">{s.name}</td>
                <td className="py-3 px-4">{s.contact_person || '-'}</td>
                <td className="py-3 px-4 tabular-nums">{s.phone}</td>
                <td className="py-3 px-4 text-xs">
                  {s.bank_name ? `${s.bank_name} — ${s.bank_account_number}` : '-'}
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-sm text-xs font-semibold ${s.is_active ? 'bg-[#EBF3EA] text-[#13462E]' : 'bg-rose-50 text-[#BA1A1A]'}`}>
                    {s.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  {hasRole(['super_admin', 'admin_produk']) && (
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-xl font-semibold text-[#13462E]">
                {editingId ? 'Edit Supplier' : 'Tambah Supplier Baru'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Kode Supplier *</label>
                <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" placeholder="SUP-004" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Supplier *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">PIC / Kontak</label>
                <input value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Telepon / WhatsApp *</label>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Bank</label>
                <input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">No. Rekening</label>
                <input value={form.bank_account_number} onChange={(e) => setForm({ ...form, bank_account_number: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Atas Nama Rekening</label>
                <input value={form.bank_account_holder} onChange={(e) => setForm({ ...form, bank_account_holder: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input type="checkbox" id="sup_active" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                <label htmlFor="sup_active" className="text-xs font-semibold">Supplier Aktif</label>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Alamat</label>
                <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold">
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
