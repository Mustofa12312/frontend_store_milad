import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';

export function AdminUsersPage() {
  useDocumentTitle('Manajemen Admin');
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'admin_produk', password: '', is_active: true });

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminApi.getUsers,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (editing && !payload.password) {
        delete payload.password;
      }
      if (editing) {
        await adminApi.updateUser(editing.id, payload);
        toast.success('Admin diperbarui.');
      } else {
        await adminApi.createUser(payload);
        toast.success('Admin ditambahkan.');
      }
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Manajemen Admin Panitia</h1>
          <p className="text-sm text-[#5C5F60]">Khusus Super Admin — kelola akun dan hak akses peran panitia.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({ name: '', email: '', role: 'admin_produk', password: '', is_active: true });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
        >
          <Plus className="w-4 h-4" /> Tambah Admin
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Nama</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Peran (Role)</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={5} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (users || []).map((u) => (
              <tr key={u.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-semibold">{u.name}</td>
                <td className="py-3 px-4">{u.email}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded-sm bg-[#EBF3EA] text-[#13462E] text-xs font-semibold">
                    {u.role_label || u.role}
                  </span>
                </td>
                <td className="py-3 px-4">{u.is_active ? 'Aktif' : 'Nonaktif'}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(u);
                      setForm({ name: u.name, email: u.email, role: u.role, password: '', is_active: Boolean(u.is_active) });
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">{editing ? 'Edit Admin' : 'Tambah Admin'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Role *</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white">
                  <option value="super_admin">Super Admin</option>
                  <option value="admin_produk">Admin Produk</option>
                  <option value="admin_pesanan">Admin Pesanan</option>
                  <option value="admin_keuangan">Admin Keuangan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password {editing ? '(kosongkan jika tidak ubah)' : '*'}</label>
                <input type="password" minLength={8} required={!editing} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Akun Aktif
              </label>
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
