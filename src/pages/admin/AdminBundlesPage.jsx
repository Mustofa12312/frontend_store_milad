import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Gift,
  Image as ImageIcon,
  Layers,
  PackagePlus,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';
import { formatRupiah } from '../../utils/formatters';

const BUNDLE_LABEL_PRESETS = ['Paket Lengkap', 'Paket Hemat', 'Paket Alumni', 'Paket Santri', 'Paket VIP'];

const TEMPLATE_LENGKAP = [
  { item_product_id: null, item_variant_id: null, item_name: 'Sarung Tenun Songket Panyeppen', item_price: 295000, quantity: 1, notes: 'Motif resmi 2 Abad' },
  { item_product_id: null, item_variant_id: null, item_name: 'Baju Koko Heritage Milad 2 Abad', item_price: 185000, quantity: 1, notes: 'Tulis ukuran M/L/XL di catatan' },
  { item_product_id: null, item_variant_id: null, item_name: 'Peci Songkok Beludru 2 Abad', item_price: 125000, quantity: 1, notes: 'Tulis nomor peci di catatan' },
  { item_product_id: null, item_variant_id: null, item_name: 'Kaos Heritage Rawat Cipta', item_price: 140000, quantity: 1, notes: 'Katun combed 24s' },
  { item_product_id: null, item_variant_id: null, item_name: 'Sajadah Tenun Motif Mihrab', item_price: 165000, quantity: 1, notes: '' },
  { item_product_id: null, item_variant_id: null, item_name: 'Buku Sejarah 2 Abad Panyeppen', item_price: 150000, quantity: 1, notes: 'Hardcover' },
  { item_product_id: null, item_variant_id: null, item_name: 'Pin Lencana Kuningan Emas & Tasbih', item_price: 120000, quantity: 1, notes: 'Bonus hardbox eksklusif' },
];

const TEMPLATE_HEMAT = [
  { item_product_id: null, item_variant_id: null, item_name: 'Kaos Heritage Rawat Cipta', item_price: 140000, quantity: 1, notes: 'Tulis ukuran M/L/XL di catatan' },
  { item_product_id: null, item_variant_id: null, item_name: 'Peci Songkok Beludru 2 Abad', item_price: 125000, quantity: 1, notes: 'Tulis nomor peci di catatan' },
  { item_product_id: null, item_variant_id: null, item_name: 'Pin Lencana Kuningan Emas 2 Abad', item_price: 45000, quantity: 1, notes: '' },
];

export function AdminBundlesPage() {
  useDocumentTitle('Manajemen Paket & Bundling');
  const qc = useQueryClient();
  const { hasRole } = useAdminAuthStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [stockForm, setStockForm] = useState({ product_variant_id: '', type: 'in', quantity: 10, note: '' });
  const [mediaTargetId, setMediaTargetId] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState('');
  const [variantForm, setVariantForm] = useState({
    variant_name: 'Ukuran',
    variant_value: '',
    sku: '',
    price_adjustment: 0,
    stock: 10,
  });

  const [form, setForm] = useState({
    category_id: '',
    name: '',
    bundle_label: 'Paket Lengkap',
    sku: '',
    description: '',
    price: 0,
    discount_price: '',
    stock: 20,
    min_stock_threshold: 5,
    is_featured: true,
    is_preorder: false,
    preorder_mode: 'always',
    preorder_estimate: '',
    preorder_quota: '',
    is_active: true,
    bundle_items: [],
  });

  const { data: bundlesResp, isLoading } = useQuery({
    queryKey: ['admin-bundles', search],
    queryFn: () => adminApi.getProducts({ is_bundle: 1, search: search || undefined, per_page: 50 }),
  });

  const { data: singleProductsResp } = useQuery({
    queryKey: ['admin-single-products-for-bundles'],
    queryFn: () => adminApi.getProducts({ is_bundle: 0, per_page: 100 }),
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminApi.getCategories,
  });

  const singleProducts = singleProductsResp?.data || [];
  const mediaTarget = (bundlesResp?.data || []).find((p) => p.id === mediaTargetId) || null;

  const findDefaultBundleCategoryId = (cats) => {
    const match = (cats || []).find((c) => /paket|bundling/i.test(c.name) || /paket|bundling/i.test(c.slug));
    return match?.id || cats?.[0]?.id || '';
  };

  const openCreate = (preset = null) => {
    setEditing(null);
    setSelectedCatalogProductId('');
    const items = preset === 'lengkap'
      ? TEMPLATE_LENGKAP.map((it) => ({ ...it }))
      : preset === 'hemat'
        ? TEMPLATE_HEMAT.map((it) => ({ ...it }))
        : [{ item_product_id: null, item_variant_id: null, item_name: '', item_price: '', quantity: 1, notes: '' }];

    const suggestedTotal = items.reduce((sum, it) => sum + Number(it.item_price || 0) * Number(it.quantity || 1), 0);

    setForm({
      category_id: findDefaultBundleCategoryId(categories),
      name: preset === 'lengkap' ? 'Paket Lengkap Milad 2 Abad' : preset === 'hemat' ? 'Paket Hemat Milad 2 Abad' : '',
      bundle_label: preset === 'hemat' ? 'Paket Hemat' : 'Paket Lengkap',
      sku: preset === 'lengkap' ? 'PNY-PKT-LNGKP' : preset === 'hemat' ? 'PNY-PKT-HEMAT' : 'PNY-PKT-',
      description:
        preset === 'lengkap'
          ? 'Paket komplit seluruh koleksi utama Milad 2 Abad PP. Panyeppen mulai dari sarung tenun, koko, peci, kaos, sajadah, buku sejarah, hingga pin & tasbih dalam kemasan eksklusif.'
          : preset === 'hemat'
            ? 'Paket ringkas harga lebih hemat berisi kaos, peci songkok, dan pin resmi Milad 2 Abad PP. Panyeppen.'
            : '',
      price: suggestedTotal > 0 ? suggestedTotal : 300000,
      discount_price: preset === 'lengkap' ? 950000 : preset === 'hemat' ? 265000 : '',
      stock: 25,
      min_stock_threshold: 5,
      is_featured: true,
      is_preorder: false,
      preorder_mode: 'always',
      preorder_estimate: '',
      preorder_quota: '',
      is_active: true,
      bundle_items: items,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setSelectedCatalogProductId('');
    setForm({
      category_id: p.category_id,
      name: p.name,
      bundle_label: p.bundle_label || 'Paket Lengkap',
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
      bundle_items: (p.bundle_items || []).map((it) => ({
        item_product_id: it.item_product_id || null,
        item_variant_id: it.item_variant_id || null,
        item_name: it.item_name || '',
        item_price: it.item_price !== null && it.item_price !== undefined ? Number(it.item_price) : '',
        quantity: Number(it.quantity || 1),
        notes: it.notes || '',
      })),
    });
    setModalOpen(true);
  };

  const handleCreateDefaultCategory = async () => {
    try {
      const res = await adminApi.createCategory({
        name: 'Paket & Bundling',
        slug: 'paket-bundling',
        description: 'Paket lengkap dan paket hemat koleksi resmi Milad 2 Abad PP. Panyeppen.',
        sort_order: 1,
        is_active: true,
      });
      await qc.invalidateQueries({ queryKey: ['admin-categories'] });
      if (res?.data?.id) {
        setForm((prev) => ({ ...prev, category_id: res.data.id }));
      }
      toast.success('Kategori "Paket & Bundling" dibuat.');
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const addCatalogItemToBundle = () => {
    if (!selectedCatalogProductId) return;
    const prod = singleProducts.find((p) => String(p.id) === String(selectedCatalogProductId));
    if (!prod) return;
    const effectivePrice = Number(prod.discount_price || prod.price || 0);
    setForm((prev) => ({
      ...prev,
      bundle_items: [
        ...prev.bundle_items,
        {
          item_product_id: prod.id,
          item_variant_id: null,
          item_name: prod.name,
          item_price: effectivePrice,
          quantity: 1,
          notes: prod.variants?.length ? 'Pilih varian di catatan' : '',
        },
      ],
    }));
    setSelectedCatalogProductId('');
  };

  const addManualItemToBundle = () => {
    setForm((prev) => ({
      ...prev,
      bundle_items: [
        ...prev.bundle_items,
        { item_product_id: null, item_variant_id: null, item_name: '', item_price: '', quantity: 1, notes: '' },
      ],
    }));
  };

  const updateBundleItemRow = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      bundle_items: prev.bundle_items.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    }));
  };

  const removeBundleItemRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      bundle_items: prev.bundle_items.filter((_, i) => i !== idx),
    }));
  };

  const itemsTotalValue = form.bundle_items.reduce(
    (sum, it) => sum + Number(it.item_price || 0) * Math.max(1, Number(it.quantity || 1)),
    0
  );
  const currentSellPrice = Number(form.discount_price || form.price || 0);
  const estimatedSavings = Math.max(0, itemsTotalValue - currentSellPrice);

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanItems = form.bundle_items
      .filter((it) => String(it.item_name || '').trim() !== '')
      .map((it) => ({
        item_product_id: it.item_product_id ? Number(it.item_product_id) : null,
        item_variant_id: it.item_variant_id ? Number(it.item_variant_id) : null,
        item_name: String(it.item_name).trim(),
        item_price: it.item_price !== '' && it.item_price !== null ? Number(it.item_price) : null,
        quantity: Math.max(1, Number(it.quantity || 1)),
        notes: it.notes ? String(it.notes).trim() : null,
      }));

    if (cleanItems.length === 0) {
      toast.error('Tambahkan minimal 1 item ke dalam isi paket.');
      return;
    }

    try {
      const payload = {
        category_id: Number(form.category_id),
        name: form.name.trim(),
        sku: form.sku.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        stock: Number(form.stock),
        min_stock_threshold: Number(form.min_stock_threshold),
        is_featured: Boolean(form.is_featured),
        is_bundle: true,
        bundle_label: form.bundle_label.trim() || 'Paket Bundling',
        bundle_items: cleanItems,
        is_preorder: Boolean(form.is_preorder),
        preorder_mode: form.is_preorder ? (form.preorder_mode || 'always') : 'always',
        preorder_estimate: form.is_preorder && form.preorder_estimate ? form.preorder_estimate.trim() : null,
        preorder_quota: form.is_preorder && form.preorder_quota !== '' ? Number(form.preorder_quota) : null,
        is_active: Boolean(form.is_active),
      };

      if (editing) {
        await adminApi.updateProduct(editing.id, payload);
        toast.success('Paket berhasil diperbarui.');
      } else {
        await adminApi.createProduct(payload);
        toast.success('Paket baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      await adminApi.adjustStock(stockTarget.id, {
        product_variant_id: stockForm.product_variant_id ? Number(stockForm.product_variant_id) : null,
        type: stockForm.type,
        quantity: Number(stockForm.quantity),
        note: stockForm.note,
      });
      toast.success('Stok paket diperbarui.');
      setStockTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDeleteBundle = async (p) => {
    if (!window.confirm(`Hapus paket "${p.name}"?`)) return;
    try {
      await adminApi.deleteProduct(p.id);
      toast.success('Paket dihapus.');
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !mediaTarget) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploadingImg(true);
    try {
      await adminApi.uploadProductImage(mediaTarget.id, fd);
      toast.success('Foto paket berhasil diunggah.');
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSetPrimaryImage = async (imageId) => {
    if (!mediaTarget) return;
    try {
      await adminApi.setPrimaryProductImage(mediaTarget.id, imageId);
      toast.success('Foto utama diperbarui.');
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!mediaTarget) return;
    try {
      await adminApi.deleteProductImage(mediaTarget.id, imageId);
      toast.success('Foto dihapus.');
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    if (!mediaTarget) return;
    try {
      await adminApi.createProductVariant(mediaTarget.id, {
        ...variantForm,
        price_adjustment: Number(variantForm.price_adjustment || 0),
        stock: Number(variantForm.stock || 0),
      });
      toast.success('Varian paket ditambahkan.');
      setVariantForm({ variant_name: 'Ukuran', variant_value: '', sku: '', price_adjustment: 0, stock: 10 });
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDeleteVariant = async (variantId) => {
    if (!mediaTarget) return;
    try {
      await adminApi.deleteProductVariant(mediaTarget.id, variantId);
      toast.success('Varian dihapus.');
      qc.invalidateQueries({ queryKey: ['admin-bundles'] });
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const bundles = bundlesResp?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">
            Paket &amp; Bundling
          </h1>
          <p className="text-sm text-[#5C5F60]">
            Buat, edit, dan atur isi Paket Lengkap, Paket Hemat, atau paket cenderamata lainnya (sarung, koko, peci, buku, dll.).
          </p>
        </div>
        {hasRole(['super_admin', 'admin_produk']) && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openCreate(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
            >
              <Plus className="w-4 h-4" /> Tambah Paket
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama paket atau SKU..."
          className="w-full max-w-md rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm focus:outline-none focus:border-[#13462E]"
        />
        <span className="text-xs text-[#5C5F60] tabular-nums">
          Total: <strong>{bundles.length}</strong> paket
        </span>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Paket</th>
              <th className="py-3 px-4">Isi Paket</th>
              <th className="py-3 px-4">Harga Paket</th>
              <th className="py-3 px-4">Stok</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-[#5C5F60]">Memuat paket...</td></tr>
            ) : bundles.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center space-y-3">
                  <Gift className="w-8 h-8 text-[#C9A24D] mx-auto" />
                  <p className="text-sm text-[#5C5F60]">Belum ada paket bundling yang dibuat.</p>
                  {hasRole(['super_admin', 'admin_produk']) && (
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCreate('lengkap')}
                        className="px-3.5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold hover:bg-[#191C1E]"
                      >
                        + Buat Paket Lengkap
                      </button>
                      <button
                        type="button"
                        onClick={() => openCreate('hemat')}
                        className="px-3.5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
                      >
                        + Buat Paket Hemat
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : bundles.map((p) => {
              const items = p.bundle_items || [];
              const sellPrice = Number(p.discount_price || p.price);
              const totalVal = Number(p.bundle_items_total_value || 0);
              const saved = totalVal > sellPrice ? totalVal - sellPrice : 0;

              return (
                <tr key={p.id} className="hover:bg-[#F6F6F6] align-top">
                  <td className="py-3.5 px-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] overflow-hidden shrink-0">
                        {p.primary_image_url && (
                          <img src={p.primary_image_url} alt={p.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#191C1E]">{p.name}</span>
                          {p.bundle_label && (
                            <span className="px-2 py-0.5 rounded-sm bg-[#EBF3EA] text-[#13462E] text-[10px] font-semibold uppercase tracking-wider">
                              {p.bundle_label}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-[#5C5F60]">
                          {p.sku} · {p.category?.name || '-'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="space-y-1 max-w-md">
                      {items.length === 0 ? (
                        <span className="text-xs text-[#5C5F60]">Belum ada rincian item</span>
                      ) : (
                        <ul className="text-xs text-[#191C1E] space-y-0.5">
                          {items.map((it) => (
                            <li key={it.id} className="flex items-baseline gap-1.5">
                              <span className="font-semibold text-[#13462E] tabular-nums">{it.quantity}×</span>
                              <span>{it.item_name}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 tabular-nums">
                    <div className="font-semibold text-[#13462E]">{formatRupiah(sellPrice)}</div>
                    {p.discount_price && Number(p.discount_price) < Number(p.price) && (
                      <div className="text-xs text-[#5C5F60] line-through">{formatRupiah(p.price)}</div>
                    )}
                    {saved > 0 && (
                      <div className="text-[11px] text-[#937121] font-semibold">
                        Hemat {formatRupiah(saved)}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-sm text-xs font-semibold tabular-nums ${p.available_stock <= p.min_stock_threshold ? 'bg-rose-50 text-[#BA1A1A]' : 'bg-[#EBF3EA] text-[#13462E]'}`}>
                      {p.available_stock}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs space-y-1">
                    <div>
                      <span className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase ${p.is_active ? 'bg-[#EBF3EA] text-[#13462E]' : 'bg-[#F4F5F7] text-[#5C5F60]'}`}>
                        {p.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    {p.is_preorder && (
                      <div className="text-[10px] font-semibold text-[#937121]">
                        Pre-Order ({p.preorder_count || 0}/{p.preorder_quota ?? '∞'})
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {hasRole(['super_admin', 'admin_produk']) && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setStockTarget(p);
                            setStockForm({
                              product_variant_id: p.variants?.[0]?.id ? String(p.variants[0].id) : '',
                              type: 'in',
                              quantity: 10,
                              note: '',
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                        >
                          <PackagePlus className="w-3.5 h-3.5" /> Stok
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMediaTargetId(p.id);
                            setVariantForm({
                              variant_name: 'Ukuran',
                              variant_value: '',
                              sku: `${p.sku}-VAR`,
                              price_adjustment: 0,
                              stock: 10,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                        >
                          <ImageIcon className="w-3.5 h-3.5" /> Foto &amp; Varian
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBundle(p)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-sm border border-rose-200 text-[#BA1A1A] text-xs font-semibold hover:bg-rose-50"
                          title="Hapus paket"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Bundle Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-[#E5E7EB] max-w-4xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
              <div>
                <h2 className="font-heritage text-xl font-semibold text-[#13462E]">
                  {editing ? `Edit Paket: ${editing.name}` : 'Tambah Paket Bundling Baru'}
                </h2>
                <p className="text-xs text-[#5C5F60]">
                  Susun item di dalam paket dan tentukan harga paketnya.
                </p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>

            {!editing && (
              <div className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#13462E] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A24D]" /> Mulai cepat dari template (bisa diedit bebas):
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openCreate('lengkap')}
                    className="px-3 py-1 rounded-sm bg-white border border-[#E5E7EB] hover:border-[#13462E] font-semibold"
                  >
                    Template Paket Lengkap
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreate('hemat')}
                    className="px-3 py-1 rounded-sm bg-white border border-[#E5E7EB] hover:border-[#13462E] font-semibold"
                  >
                    Template Paket Hemat
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold">Kategori *</label>
                  {(categories || []).length === 0 && (
                    <button
                      type="button"
                      onClick={handleCreateDefaultCategory}
                      className="text-[11px] font-semibold text-[#13462E] hover:underline"
                    >
                      + Buat Kategori Paket
                    </button>
                  )}
                </div>
                <select
                  required
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {(categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SKU Paket *</label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Contoh: PNY-PKT-LENGKAP"
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Paket *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Paket Lengkap Milad 2 Abad"
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Label Jenis Paket</label>
                <input
                  value={form.bundle_label}
                  onChange={(e) => setForm({ ...form, bundle_label: e.target.value })}
                  placeholder="Paket Lengkap / Paket Hemat"
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {BUNDLE_LABEL_PRESETS.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setForm({ ...form, bundle_label: lbl })}
                      className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold border ${
                        form.bundle_label === lbl
                          ? 'bg-[#13462E] text-white border-[#13462E]'
                          : 'bg-[#F4F5F7] text-[#5C5F60] border-[#E5E7EB] hover:border-[#13462E]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Normal / Coret (Rp) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga Paket / Diskon (Rp, Opsional)</label>
                <input
                  type="number"
                  min={0}
                  value={form.discount_price}
                  onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                  placeholder="Isi jika lebih murah dari harga normal"
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
              {!editing && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Stok Paket Awal *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Batas Stok Minimum *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.min_stock_threshold}
                  onChange={(e) => setForm({ ...form, min_stock_threshold: e.target.value })}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Deskripsi Paket *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2"
                />
              </div>
            </div>

            {/* Bundle Items Builder */}
            <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#13462E]">
                    Daftar Isi Paket ({form.bundle_items.length} item)
                  </h3>
                  <p className="text-xs text-[#5C5F60]">
                    Pilih dari produk katalog yang ada atau ketik item manual (misal: Sarung, Koko, Peci, Buku, Tasbih).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addManualItemToBundle}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#13462E] text-white text-xs font-semibold hover:bg-[#191C1E]"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Item Manual
                </button>
              </div>

              {singleProducts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-2.5">
                  <select
                    value={selectedCatalogProductId}
                    onChange={(e) => setSelectedCatalogProductId(e.target.value)}
                    className="flex-1 min-w-[220px] rounded-sm border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="">-- Ambil Item dari Produk Katalog --</option>
                    {singleProducts.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name} ({formatRupiah(sp.discount_price || sp.price)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedCatalogProductId}
                    onClick={addCatalogItemToBundle}
                    className="px-3 py-1.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold disabled:opacity-40"
                  >
                    + Masukkan ke Paket
                  </button>
                </div>
              )}

              <div className="space-y-2">
                {form.bundle_items.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#F9FAFB] border border-[#E5E7EB] rounded-sm p-2.5 text-xs">
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-semibold text-[#5C5F60] mb-0.5">Nama Item *</label>
                      <input
                        required
                        value={row.item_name}
                        onChange={(e) => updateBundleItemRow(idx, { item_name: e.target.value })}
                        placeholder="Misal: Sarung Tenun Songket"
                        className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-[#5C5F60] mb-0.5">Jumlah *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={row.quantity}
                        onChange={(e) => updateBundleItemRow(idx, { quantity: e.target.value })}
                        className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-[#5C5F60] mb-0.5">Nilai Satuan (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={row.item_price}
                        onChange={(e) => updateBundleItemRow(idx, { item_price: e.target.value })}
                        placeholder="Opsional"
                        className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-[#5C5F60] mb-0.5">Catatan</label>
                      <input
                        value={row.notes}
                        onChange={(e) => updateBundleItemRow(idx, { notes: e.target.value })}
                        placeholder="Ukuran / warna"
                        className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-4">
                      <button
                        type="button"
                        onClick={() => removeBundleItemRow(idx)}
                        className="p-1.5 rounded-sm border border-rose-200 text-[#BA1A1A] hover:bg-rose-50"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#EBF3EA] border border-[#13462E]/20 rounded-sm p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  Total Nilai Satuan Isi Paket: <strong className="text-[#13462E] tabular-nums">{formatRupiah(itemsTotalValue)}</strong>
                </div>
                <div>
                  Harga Jual Paket: <strong className="text-[#13462E] tabular-nums">{formatRupiah(currentSellPrice)}</strong>
                  {estimatedSavings > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-sm bg-[#C9A24D] text-[#191C1E] font-semibold tabular-nums">
                      Hemat {formatRupiah(estimatedSavings)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Pre-Order & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm border-t border-[#E5E7EB] pt-4">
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
                  <option value="always">Pre-Order (Pesan dulu)</option>
                  <option value="when_out_of_stock">Ready Stock, lalu Pre-Order saat stok habis</option>
                </select>
              </div>
              <div className="flex items-end gap-4 pb-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Tampilkan di Unggulan
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Aktif
                </label>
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

            <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]">
                {editing ? 'Simpan Perubahan Paket' : 'Simpan Paket Baru'}
              </button>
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
              {(stockTarget.variants || []).length > 0 && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Pilih Varian *</label>
                  <select
                    required
                    value={stockForm.product_variant_id}
                    onChange={(e) => setStockForm({ ...stockForm, product_variant_id: e.target.value })}
                    className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 bg-white"
                  >
                    {stockTarget.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.variant_name}: {v.variant_value} (stok: {v.stock})
                      </option>
                    ))}
                  </select>
                </div>
              )}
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
                <input required value={stockForm.note} onChange={(e) => setStockForm({ ...stockForm, note: e.target.value })} placeholder="Alasan penyesuaian stok paket..." className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStockTarget(null)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold">Simpan Stok</button>
            </div>
          </form>
        </div>
      )}

      {/* Media & Variants Modal */}
      {mediaTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-sm border border-[#E5E7EB] max-w-3xl w-full p-6 space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Foto &amp; Varian Paket: {mediaTarget.name}</h2>
                <p className="text-xs text-[#5C5F60]">SKU: {mediaTarget.sku}</p>
              </div>
              <button type="button" onClick={() => setMediaTargetId(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#13462E] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#C9A24D]" /> Galeri Foto Paket
                </h3>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#13462E] text-white text-xs font-semibold cursor-pointer hover:bg-[#191C1E]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImg ? 'Mengunggah...' : 'Unggah Foto'}</span>
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" disabled={uploadingImg} onChange={handleUploadImage} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(mediaTarget.images || []).map((img) => (
                  <div key={img.id} className={`rounded-sm border p-2 space-y-2 ${img.is_primary ? 'border-[#13462E] bg-[#EBF3EA]/40' : 'border-[#E5E7EB]'}`}>
                    <div className="aspect-square rounded-sm overflow-hidden bg-[#F4F5F7]">
                      <img src={img.url || img.image_url} alt={mediaTarget.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      {img.is_primary ? (
                        <span className="inline-flex items-center gap-1 text-[#13462E] font-semibold">
                          <Star className="w-3 h-3 fill-[#C9A24D] text-[#C9A24D]" /> Utama
                        </span>
                      ) : (
                        <button type="button" onClick={() => handleSetPrimaryImage(img.id)} className="text-[#13462E] hover:underline font-semibold">
                          Jadikan Utama
                        </button>
                      )}
                      <button type="button" onClick={() => handleDeleteImage(img.id)} className="text-[#BA1A1A] hover:underline">
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E5E7EB] pt-5">
              <h3 className="text-sm font-semibold text-[#13462E] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#C9A24D]" /> Varian Paket (Opsional, misal Ukuran Baju dalam Paket)
              </h3>
              {(mediaTarget.variants || []).length > 0 && (
                <div className="border border-[#E5E7EB] rounded-sm overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F4F5F7] border-b border-[#E5E7EB]">
                      <tr>
                        <th className="p-2.5">Atribut</th>
                        <th className="p-2.5">Nilai</th>
                        <th className="p-2.5">SKU</th>
                        <th className="p-2.5 text-right">Selisih Harga</th>
                        <th className="p-2.5 text-right">Stok</th>
                        <th className="p-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {mediaTarget.variants.map((v) => (
                        <tr key={v.id}>
                          <td className="p-2.5">{v.variant_name}</td>
                          <td className="p-2.5 font-semibold">{v.variant_value}</td>
                          <td className="p-2.5 font-mono">{v.sku}</td>
                          <td className="p-2.5 text-right tabular-nums">{formatRupiah(v.price_adjustment)}</td>
                          <td className="p-2.5 text-right tabular-nums">{v.stock} (res: {v.reserved_stock})</td>
                          <td className="p-2.5 text-right">
                            <button type="button" onClick={() => handleDeleteVariant(v.id)} className="text-[#BA1A1A] hover:underline font-semibold">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <form onSubmit={handleAddVariant} className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-3 grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs items-end">
                <div>
                  <label className="block font-semibold mb-1">Atribut *</label>
                  <input required value={variantForm.variant_name} onChange={(e) => setVariantForm({ ...variantForm, variant_name: e.target.value })} placeholder="Ukuran" className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Nilai *</label>
                  <input required value={variantForm.variant_value} onChange={(e) => setVariantForm({ ...variantForm, variant_value: e.target.value })} placeholder="L / No. 7" className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">SKU Varian *</label>
                  <input required value={variantForm.sku} onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Selisih Harga</label>
                  <input type="number" value={variantForm.price_adjustment} onChange={(e) => setVariantForm({ ...variantForm, price_adjustment: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Stok *</label>
                  <input type="number" min={0} required value={variantForm.stock} onChange={(e) => setVariantForm({ ...variantForm, stock: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5" />
                </div>
                <button type="submit" className="px-3 py-1.5 rounded-sm bg-[#C9A24D] text-[#191C1E] font-semibold hover:bg-[#FFEFD4]">
                  + Varian
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
