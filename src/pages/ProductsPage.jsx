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
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get('min_price') || '');
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get('max_price') || '');

  const queryParams = {
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Katalog Resmi</span>
        <h1 className="font-heritage text-3xl sm:text-4xl font-bold text-[#123B2A] mt-1">
          Suvenir Milad 2 Abad
        </h1>
        <p className="text-sm text-[#252925]/70 mt-1">
          Menampilkan {meta.total} produk tersedia untuk dipesan tanpa perlu login.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filter */}
        <aside className="lg:col-span-3 space-y-6">
          <form onSubmit={handleFilterSubmit} className="bg-white rounded-2xl border border-[#123B2A]/10 p-5 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-heritage font-bold text-[#123B2A]">
                <Filter className="w-4 h-4 text-[#C5A15B]" />
                <span>Filter &amp; Pencarian</span>
              </div>
              <button type="button" onClick={resetFilters} className="text-xs text-[#1B513B] hover:underline flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252925] mb-1.5">Cari Produk / SKU</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Koko, peci, buku..."
                  className="w-full rounded-xl border border-[#123B2A]/20 pl-3 pr-9 py-2 text-sm focus:outline-none focus:border-[#123B2A]"
                />
                <Search className="w-4 h-4 text-[#252925]/40 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252925] mb-2">Kategori</label>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => updateParam({ category: '' })}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    !queryParams.category ? 'bg-[#123B2A] text-white' : 'hover:bg-[#F8F6EF] text-[#252925]'
                  }`}
                >
                  Semua Kategori
                </button>
                {(categories || []).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateParam({ category: cat.slug })}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex justify-between items-center ${
                      queryParams.category === cat.slug ? 'bg-[#123B2A] text-white' : 'hover:bg-[#F8F6EF] text-[#252925]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="opacity-70">{cat.products_count ?? 0}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252925] mb-1.5">Rentang Harga (Rp)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-[#123B2A]/20 px-3 py-2 text-xs focus:outline-none focus:border-[#123B2A]"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Maks"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-[#123B2A]/20 px-3 py-2 text-xs focus:outline-none focus:border-[#123B2A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#123B2A] text-[#F8F6EF] text-sm font-semibold hover:bg-[#1B513B] transition-colors"
            >
              Terapkan Filter
            </button>
          </form>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white rounded-2xl border border-[#123B2A]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm text-[#252925]/75">
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-xs font-medium text-[#252925]/70">Urutkan:</label>
              <select
                id="sort"
                value={queryParams.sort}
                onChange={(e) => updateParam({ sort: e.target.value })}
                className="rounded-xl border border-[#123B2A]/20 px-3 py-1.5 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#123B2A]"
              >
                <option value="latest">Terbaru</option>
                <option value="best_seller">Terlaris</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <LoadingGrid count={8} />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-12 text-center space-y-3">
              <h3 className="font-heritage text-xl font-bold text-[#123B2A]">Produk Tidak Ditemukan</h3>
              <p className="text-sm text-[#252925]/70">Coba ubah kata kunci pencarian atau reset filter kategori.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#123B2A] text-white text-sm font-semibold"
              >
                Lihat Semua Produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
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
                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-colors ${
                      meta.current_page === pageNum
                        ? 'bg-[#123B2A] text-white'
                        : 'bg-white border border-[#123B2A]/15 text-[#252925] hover:bg-[#F8F6EF]'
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
  );
}
