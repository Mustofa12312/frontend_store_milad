import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';

export function AdminCategoriesPage() {
  useDocumentTitle('Manajemen Kategori');
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', sort_order: 0, is_active: true });
  const [imageFile, setImageFile] = useState(null);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminApi.getCategories,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let categoryId = editing?.id;
      if (editing) {
        await adminApi.updateCategory(editing.id, form);
        toast.success('Kategori diperbarui.');
      } else {
        const res = await adminApi.createCategory(form);
        categoryId = res.data?.id;
        toast.success('Kategori ditambahkan.');
      }
      if (imageFile && categoryId) {
        const fd = new FormData();
        fd.append('image', imageFile);
        await adminApi.uploadCategoryImage(categoryId, fd);
      }
      setImageFile(null);
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteCategory(id);
      toast.success('Kategori dihapus.');
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Kategori Produk</h1>
          <p className="text-sm text-[#5C5F60]">Atur kategori dan urutan tampilan di storefront.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setImageFile(null);
            setForm({ name: '', description: '', sort_order: 0, is_active: true });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
        >
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Urutan</th>
              <th className="py-3 px-4">Nama</th>
              <th className="py-3 px-4">Slug</th>
              <th className="py-3 px-4">Produk</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={6} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (categories || []).map((c) => (
              <tr key={c.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 tabular-nums">{c.sort_order}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    {c.image_url && (
                      <img src={c.image_url} alt={c.name} className="w-8 h-8 rounded-sm object-cover border border-[#E5E7EB]" />
                    )}
                    <span className="font-semibold">{c.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-xs">{c.slug}</td>
                <td className="py-3 px-4 tabular-nums">{c.products_count ?? 0}</td>
                <td className="py-3 px-4">{c.is_active ? 'Aktif' : 'Nonaktif'}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(c);
                      setImageFile(null);
                      setForm({ name: c.name, description: c.description || '', sort_order: c.sort_order, is_active: Boolean(c.is_active) });
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-rose-200 text-[#BA1A1A] text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">{editing ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Kategori *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Urutan</label>
                <input type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deskripsi</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Foto Kategori (Opsional, JPG/PNG/WebP maks. 5MB)</label>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="w-full text-xs" />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Aktif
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
