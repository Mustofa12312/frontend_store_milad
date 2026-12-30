import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LoadingGrid } from '../components/common/LoadingGrid';
import { ProductCard } from '../components/product/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCategories, useProducts } from '../hooks/useStoreQueries';

export function ProductsPage() {
  useDocumentTitle('Katalog Suvenir', 'Jelajahi seluruh koleksi resmi Milad 2 Abad Pondok Pesantren Panyeppen.');

  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get('min_price') || '');
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get('max_price') || '');

  const queryParams = {
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    bundle: searchParams.get('bundle') ?? undefined,
    availability: searchParams.get('availability') || (searchParams.get('preorder') === '1' ? 'preorder' : undefined),
    min_price: searchParams.get('min_price') || undefined,
    max_price: searchParams.get('max_price') || undefined,
    sort: searchParams.get('sort') || 'latest',
    page: Number(searchParams.get('page') || 1),
    per_page: 12,
  };

  const { data: categories } = useCategories();
  const { data: response, isLoading } = useProducts(queryParams);

  const products = response?.data || [];
  const meta = response?.meta || { current_page: 1, last_page: 1, total: 0 };

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    updateParam({
      search: searchInput.trim(),
      min_price: minPriceInput.trim(),
      max_price: maxPriceInput.trim(),
    });
  };

  const resetFilters = () => {
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams({});
  };

  return (
    <div className="bg-white">
      <section className="bg-[#ECEFF4] border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-0.5 h-4 bg-[#13462E] inline-block" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#13462E]">Katalog Resmi</span>
          </div>
          <h1 className="font-heritage text-3xl sm:text-4xl font-semibold text-[#13462E]">
            Suvenir Milad 2 Abad
          </h1>
          <p className="text-sm text-[#5C5F60] mt-1 tabular-nums">
            Menampilkan {meta.total} produk tersedia untuk dipesan tanpa perlu membuat akun.
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-10">
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-xs font-semibold text-[#13462E]"
          >
            <span className="inline-flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span>Filter &amp; Pencarian</span>
            </span>
            <span>{mobileFilterOpen ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filter */}
          <aside className={`${mobileFilterOpen ? 'block' : 'hidden'} lg:block lg:col-span-3 space-y-6`}>
            <form onSubmit={handleFilterSubmit} className="bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#13462E]">
                  <Filter className="w-4 h-4" />
                  <span>Filter &amp; Pencarian</span>
                </div>
                <button type="button" onClick={resetFilters} className="text-xs font-semibold text-[#5C5F60] hover:text-[#13462E] flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1E] mb-1.5">Cari Produk / SKU</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Koko, peci, buku..."
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white pl-3 pr-9 py-2 text-sm focus:outline-none focus:border-[#13462E]"
                  />
                  <Search className="w-4 h-4 text-[#5C5F60] absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1E] mb-2">Kategori</label>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => updateParam({ category: '' })}
                    className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold transition-colors ${
                      !queryParams.category ? 'bg-[#13462E] text-white' : 'bg-white border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E]'
                    }`}
                  >
                    Semua Kategori
                  </button>
                  {(categories || []).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => updateParam({ category: cat.slug })}
                      className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold transition-colors flex justify-between items-center ${
                        queryParams.category === cat.slug
                          ? 'bg-[#13462E] text-white'
                          : 'bg-white border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E]'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="opacity-70 tabular-nums">{cat.products_count ?? 0}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1E] mb-2">Tipe Produk</label>
                <div className="space-y-1">
                  {[
                    { value: '', label: 'Semua Tipe' },
                    { value: '1', label: 'Paket & Bundling' },
                    { value: '0', label: 'Produk Satuan' },
                  ].map((opt) => (
                    <button
                      key={opt.value || 'all-type'}
                      type="button"
                      onClick={() => updateParam({ bundle: opt.value })}
                      className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold transition-colors ${
                        (queryParams.bundle ?? '') === opt.value
                          ? 'bg-[#13462E] text-white'
                          : 'bg-white border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1E] mb-2">Ketersediaan</label>
                <div className="space-y-1">
                  {[
                    { value: '', label: 'Semua Produk' },
                    { value: 'ready', label: 'Bisa Beli Langsung (Ready)' },
                    { value: 'preorder', label: 'Pre-Order (Pesan Dulu)' },
                  ].map((opt) => (
                    <button
                      key={opt.value || 'all'}
                      type="button"
                      onClick={() => updateParam({ availability: opt.value, preorder: '' })}
                      className={`w-full text-left px-3 py-2 rounded-sm text-xs font-semibold transition-colors ${
                        (queryParams.availability || '') === opt.value
                          ? 'bg-[#13462E] text-white'
                          : 'bg-white border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1E] mb-1.5">Rentang Harga (Rp)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#13462E]"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Maks"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="w-full rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#13462E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-sm bg-[#C9A24D] text-[#191C1E] border border-[#C9A24D] text-sm font-semibold hover:bg-[#FFEFD4] transition-colors"
              >
                Terapkan Filter
              </button>
            </form>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="border-b border-[#E5E7EB] pb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm text-[#5C5F60] tabular-nums">
                  Halaman {meta.current_page} dari {meta.last_page}
                </span>
                {queryParams.category && (
                  <button
                    type="button"
                    onClick={() => updateParam({ category: '' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#EBF3EA] text-[#13462E] text-[11px] font-semibold"
                  >
                    <span>Kategori: {queryParams.category}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {queryParams.bundle !== undefined && queryParams.bundle !== '' && (
                  <button
                    type="button"
                    onClick={() => updateParam({ bundle: '' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#EBF3EA] text-[#13462E] text-[11px] font-semibold"
                  >
                    <span>{queryParams.bundle === '1' ? 'Paket & Bundling' : 'Produk Satuan'}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {queryParams.availability && (
                  <button
                    type="button"
                    onClick={() => updateParam({ availability: '', preorder: '' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#FFEFD4] text-[#937121] text-[11px] font-semibold"
                  >
                    <span>{queryParams.availability === 'ready' ? 'Ready Stock' : 'Pre-Order'}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {queryParams.search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateParam({ search: '' });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-[#191C1E] text-[11px] font-semibold"
                  >
                    <span>“{queryParams.search}”</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-xs font-semibold text-[#5C5F60]">Urutkan:</label>
                <select
                  id="sort"
                  value={queryParams.sort}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                  className="rounded-sm border border-[#E5E7EB] px-3 py-1.5 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#13462E]"
                >
                  <option value="latest">Terbaru</option>
                  <option value="best_seller">Terlaris</option>
                  <option value="price_asc">Harga Terendah</option>
                  <option value="price_desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <LoadingGrid count={6} />
            ) : products.length === 0 ? (
              <div className="bg-[#F6F6F6] rounded-sm border border-[#E5E7EB] p-12 text-center space-y-3">
                <h3 className="font-heritage text-xl font-semibold text-[#13462E]">Produk Tidak Ditemukan</h3>
                <p className="text-sm text-[#5C5F60]">Coba ubah kata kunci pencarian atau reset filter kategori.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-sm bg-[#13462E] text-white text-sm font-semibold"
                >
                  Lihat Semua Produk
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {meta.last_page > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {Array.from({ length: meta.last_page }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => updateParam({ page: pageNum })}
                      className={`w-9 h-9 rounded-sm text-sm font-semibold transition-colors tabular-nums ${
                        meta.current_page === pageNum
                          ? 'bg-[#13462E] text-white border border-[#13462E]'
                          : 'bg-white border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
