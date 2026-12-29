import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PackagePlus, Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';
import { formatRupiah } from '../../utils/formatters';

export function AdminProductsPage() {
  useDocumentTitle('Manajemen Produk');
  const qc = useQueryClient();
  const { hasRole } = useAdminAuthStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [stockForm, setStockForm] = useState({ type: 'in', quantity: 10, note: '' });
  const [form, setForm] = useState({
    category_id: '',
    name: '',
    sku: '',
    description: '',
    price: 0,
    discount_price: '',
    stock: 0,
    min_stock_threshold: 10,
    is_featured: false,
    is_preorder: false,
    preorder_mode: 'always',
    preorder_estimate: '',
    preorder_quota: '',
    is_active: true,
  });

  const { data: productsResp, isLoading } = useQuery({
    queryKey: ['admin-products', search],
    queryFn: () => adminApi.getProducts({ search: search || undefined, per_page: 50 }),
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminApi.getCategories,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      category_id: categories?.[0]?.id || '',
      name: '',
      sku: '',
      description: '',
      price: 100000,
      discount_price: '',
      stock: 20,
      min_stock_threshold: 10,
      is_featured: false,
      is_preorder: false,
      preorder_mode: 'always',
      preorder_estimate: '',
      preorder_quota: '',
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      category_id: p.category_id,
      name: p.name,
      sku: p.sku,
      description: p.description,
      price: Number(p.price),
      discount_price: p.discount_price ? Number(p.discount_price) : '',
      stock: p.stock,
      min_stock_threshold: p.min_stock_threshold,
      is_featured: Boolean(p.is_featured),
      is_preorder: Boolean(p.is_preorder),
      preorder_mode: p.preorder_mode || 'always',
      preorder_estimate: p.preorder_estimate || '',
      preorder_quota: p.preorder_quota ?? '',
      is_active: Boolean(p.is_active),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        price: Number(form.price),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        stock: Number(form.stock),
        min_stock_threshold: Number(form.min_stock_threshold),
        is_preorder: Boolean(form.is_preorder),
        preorder_mode: form.is_preorder ? (form.preorder_mode || 'always') : 'always',
        preorder_estimate: form.is_preorder && form.preorder_estimate ? form.preorder_estimate.trim() : null,
        preorder_quota: form.is_preorder && form.preorder_quota !== '' ? Number(form.preorder_quota) : null,
      };
      if (editing) {
        await adminApi.updateProduct(editing.id, payload);
        toast.success('Produk diperbarui.');
      } else {
        await adminApi.createProduct(payload);
        toast.success('Produk ditambahkan.');
      }
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      await adminApi.adjustStock(stockTarget.id, {
        type: stockForm.type,
        quantity: Number(stockForm.quantity),
        note: stockForm.note,
      });
      toast.success('Stok diperbarui.');
      setStockTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Produk &amp; Stok</h1>
          <p className="text-sm text-[#5C5F60]">Kelola katalog suvenir, harga, stok fisik, dan stok tereservasi.</p>
        </div>
        {hasRole(['super_admin', 'admin_produk']) && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
          >
            <Plus className="w-4 h-4" /> Tambah Produk
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk atau SKU..."
          className="w-full max-w-md rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-[#13462E]"
        />
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">SKU</th>
              <th className="py-3 px-4">Produk</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Harga</th>
              <th className="py-3 px-4">Stok Tersedia</th>
              <th className="py-3 px-4">Pre-Order</th>
              <th className="py-3 px-4">Reservasi</th>
              <th className="py-3 px-4">Terjual</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={9} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (productsResp?.data || []).map((p) => (
              <tr key={p.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-mono text-xs">{p.sku}</td>
                <td className="py-3 px-4 font-semibold">{p.name}</td>
                <td className="py-3 px-4 text-xs">{p.category?.name}</td>
                <td className="py-3 px-4 tabular-nums">{formatRupiah(p.discount_price || p.price)}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-sm text-xs font-semibold tabular-nums ${p.available_stock <= p.min_stock_threshold ? 'bg-rose-50 text-[#BA1A1A]' : 'bg-[#EBF3EA] text-[#13462E]'}`}>
                    {p.available_stock}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs">
                  {p.is_preorder ? (
                    <div className="space-y-0.5">
                      <span className="inline-block px-2 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 font-semibold uppercase text-[10px]">
                        {(p.preorder_mode || 'always') === 'always' ? 'Khusus PO' : 'Auto PO'} · {p.preorder_count || 0}/{p.preorder_quota ?? '∞'}
                      </span>
                      {p.preorder_estimate && <div className="text-[11px] text-[#5C5F60]">{p.preorder_estimate}</div>}
                    </div>
                  ) : (
                    <span className="text-[#5C5F60]">Ready Stock</span>
                  )}
                </td>
                <td className="py-3 px-4 tabular-nums">{p.reserved_stock}</td>
                <td className="py-3 px-4 tabular-nums">{p.sold_count}</td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  {hasRole(['super_admin', 'admin_produk']) && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setStockTarget(p);
                          setStockForm({ type: 'in', quantity: 10, note: '' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                      >
                        <PackagePlus className="w-3.5 h-3.5" /> Stok
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-xl font-semibold text-[#13462E]">{editing ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Kategori *</label>
                <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white">
                  {(categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SKU *</label>
                <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Nama Produk *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Normal (Rp) *</label>
                <input type="number" required min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Diskon (Opsional)</label>
                <input type="number" min={0} value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              {!editing && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Stok Awal *</label>
                  <input type="number" required min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Batas Stok Minimum *</label>
                <input type="number" required min={0} value={form.min_stock_threshold} onChange={(e) => setForm({ ...form, min_stock_threshold: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Deskripsi *</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold mb-1">Tipe Penjualan</label>
                  <select
                    value={form.is_preorder ? (form.preorder_mode || 'always') : 'ready'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'ready') {
                        setForm({ ...form, is_preorder: false });
                      } else {
                        setForm({ ...form, is_preorder: true, preorder_mode: val });
                      }
                    }}
                    className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white"
                  >
                    <option value="ready">Ready Stock (Bisa beli langsung)</option>
                    <option value="always">Pre-Order (Tidak bisa beli langsung)</option>
                    <option value="when_out_of_stock">Ready Stock, lalu Pre-Order saat stok habis</option>
                  </select>
                </div>
                <div className="flex items-end gap-4 pb-2">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Produk Unggulan
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Aktif
                  </label>
                </div>
              </div>
              {form.is_preorder && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Estimasi Siap / Kirim</label>
                    <input
                      value={form.preorder_estimate}
                      onChange={(e) => setForm({ ...form, preorder_estimate: e.target.value })}
                      placeholder="Contoh: Estimasi siap 7–14 hari"
                      className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Kuota Pre-Order (Opsional)</label>
                    <input
                      type="number"
                      min={1}
                      value={form.preorder_quota}
                      onChange={(e) => setForm({ ...form, preorder_quota: e.target.value })}
                      placeholder="Kosongkan = tanpa batas"
                      className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {stockTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleAdjustStock} className="bg-white rounded-sm border border-[#E5E7EB] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">Atur Stok: {stockTarget.name}</h2>
              <button type="button" onClick={() => setStockTarget(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Tipe Mutasi</label>
                <select value={stockForm.type} onChange={(e) => setStockForm({ ...stockForm, type: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white">
                  <option value="in">Stok Masuk (+)</option>
                  <option value="out">Stok Keluar (-)</option>
                  <option value="adjustment">Set Stok Fisik Baru</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Jumlah</label>
                <input type="number" min={0} required value={stockForm.quantity} onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Catatan *</label>
                <input required value={stockForm.note} onChange={(e) => setStockForm({ ...stockForm, note: e.target.value })} placeholder="Alasan penyesuaian stok..." className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStockTarget(null)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold">Simpan Stok</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
