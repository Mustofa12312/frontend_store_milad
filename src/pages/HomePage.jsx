import { ArrowRight, MessageSquare, ShieldCheck, Store } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingGrid } from '../components/common/LoadingGrid';
import { ProductCard } from '../components/product/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useBestSellers, useCategories, useFeaturedProducts, useProducts } from '../hooks/useStoreQueries';

const FALLBACK_HERO_IMG = '/storage/products/koko-heritage-milad-2-abad-1.svg';

export function HomePage() {
  useDocumentTitle(
    'Beranda',
    'Suvenir resmi Pondok Pesantren Miftahul Ulum Panyeppen dalam peringatan dua abad pengabdian ilmu. Pesan langsung via WhatsApp tanpa perlu membuat akun.'
  );

  const [heroIndex, setHeroIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('terbaru');

  const { data: categories, isLoading: loadingCats } = useCategories();
  const { data: featured } = useFeaturedProducts();
  const { data: bestSellers, isLoading: loadingBest } = useBestSellers();
  const { data: latestResp, isLoading: loadingLatest } = useProducts({ sort: 'latest', per_page: 8 });
  const { data: bundlingResp, isLoading: loadingBundling } = useProducts({ category: 'paket-bundling', per_page: 4 });

  const heroSlides = (() => {
    const items = (featured || []).slice(0, 3);
    if (items.length === 0) {
      return [
        { num: '01', img: FALLBACK_HERO_IMG, alt: 'Koleksi resmi Milad 2 Abad Panyeppen', slug: '' },
        { num: '02', img: '/storage/products/buku-sejarah-2-abad-panyeppen-1.svg', alt: 'Buku Sejarah 2 Abad Panyeppen', slug: '' },
        { num: '03', img: '/storage/products/hampers-eksklusif-alumni-milad-2-abad-1.svg', alt: 'Hampers Eksklusif Alumni', slug: '' },
      ];
    }
    return items.map((item, idx) => ({
      num: String(idx + 1).padStart(2, '0'),
      img: item.primary_image_url || FALLBACK_HERO_IMG,
      alt: item.name,
      slug: item.slug,
    }));
  })();

  const activeSlide = heroSlides[heroIndex % heroSlides.length] || heroSlides[0];

  const displayedProducts = (() => {
    if (activeTab === 'terlaris') {
      return (bestSellers || []).slice(0, 4);
    }
    if (activeTab === 'paket') {
      const discounted = (latestResp?.data || []).filter((p) => p.discount_price && p.discount_price < p.price);
      const bundleItems = bundlingResp?.data || [];
      const merged = [...bundleItems, ...discounted].filter(
        (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx
      );
      return merged.slice(0, 4);
    }
    return (latestResp?.data || []).slice(0, 4);
  })();

  const isProductsLoading =
    (activeTab === 'terbaru' && loadingLatest) ||
    (activeTab === 'terlaris' && loadingBest) ||
    (activeTab === 'paket' && (loadingBundling || loadingLatest));

  const busanaCat = (categories || []).find((c) => c.slug === 'busana-peci');
  const bundlingCat = (categories || []).find((c) => c.slug === 'paket-bundling');

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION (EDITORIAL SPLIT LAYOUT) */}
      <section className="relative bg-[#ECEFF4] overflow-hidden border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-12 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Left Column: Editorial Copy & Single Crisp CTA */}
            <div className="lg:col-span-6 relative z-10 flex flex-col items-start gap-6">
              <div className="flex items-center gap-3">
                <span className="w-0.5 h-4 bg-[#13462E] inline-block" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#13462E] uppercase tracking-widest">
                  EDISI RESMI MILAD 2 ABAD · 1826–2026
                </span>
              </div>

              <h1 className="font-heritage text-[32px] leading-[38px] lg:text-[52px] lg:leading-[60px] font-semibold tracking-tight text-[#13462E] text-balance">
                Koleksi Warisan Dua Abad
              </h1>

              <p className="text-base leading-[26px] text-[#5C5F60] max-w-prose">
                Suvenir resmi Pondok Pesantren Miftahul Ulum Panyeppen dalam peringatan dua abad pengabdian ilmu. Pesan langsung via WhatsApp tanpa perlu membuat akun.
              </p>

              <div className="pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 ease-out text-sm font-semibold"
                >
                  <span>Jelajahi Katalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column: Hero Visual Layered Over Soft Warm Pastel Circle */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative w-full max-w-[460px] aspect-[4/3] flex items-center justify-center">
                <div
                  className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#FFEFD4]/80"
                  aria-hidden="true"
                />
                <Link
                  to={activeSlide.slug ? `/products/${activeSlide.slug}` : '/products'}
                  className="relative z-10 w-full h-full block"
                >
                  <img
                    src={activeSlide.img}
                    alt={activeSlide.alt}
                    className="w-full h-full object-cover rounded-sm border border-[#E5E7EB]"
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* Subtle Ghosted Numeral in Bottom-Left */}
          <div className="hidden md:block absolute bottom-4 left-6 lg:left-12 pointer-events-none" aria-hidden="true">
            <span className="font-heritage text-[112px] leading-none font-semibold hero-numeral-outline tabular-nums">
              {activeSlide.num}
            </span>
          </div>

          {/* Minimal Slider Dots at Bottom Center */}
          <div className="flex items-center justify-center gap-2.5 pt-8 lg:pt-6 relative z-10" role="tablist" aria-label="Sorotan Koleksi">
            {heroSlides.map((slide, idx) => {
              const active = idx === heroIndex % heroSlides.length;
              return (
                <button
                  key={slide.num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Sorotan ${idx + 1}`}
                  onClick={() => setHeroIndex(idx)}
                  className={
                    active
                      ? 'w-6 h-1.5 rounded-full bg-[#13462E] transition-all duration-150'
                      : 'w-1.5 h-1.5 rounded-full bg-[#757779]/50 hover:bg-[#13462E] transition-all duration-150'
                  }
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. "TELUSURI KOLEKSI" (ASYMMETRIC 4-COLUMN CATEGORIES SECTION) */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          {loadingCats ? (
            <LoadingGrid count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {/* Column 1: Header Block */}
              <div className="flex flex-col justify-between py-2 pr-4">
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-[#5C5F60] uppercase tracking-widest block">
                    Kategori Pilihan
                  </span>
                  <h2 className="font-heritage text-[26px] leading-[32px] lg:text-[34px] lg:leading-[42px] font-semibold text-[#13462E] text-balance">
                    Telusuri Koleksi
                  </h2>
                  <p className="text-sm text-[#5C5F60] tabular-nums">
                    10+ Koleksi Resmi Milad 2 Abad
                  </p>
                </div>

                <div className="pt-6 lg:pt-0">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#191C1E] border-b border-[#191C1E] pb-1 hover:text-[#13462E] hover:border-[#13462E] transition-colors duration-150 uppercase tracking-wider"
                  >
                    <span>SEMUA PRODUK</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Categories Cards (Columns 2-4 + Second Row) */}
              {(categories || []).slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.slug}`}
                  className="flex flex-col gap-3 group"
                >
                  <div className="aspect-square bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] overflow-hidden flex items-center justify-center p-6 group-hover:border-[#13462E] transition-colors duration-150">
                    {cat.image_url ? (
                      <img
                        src={cat.image_url}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover rounded-sm group-hover:scale-105 transition-transform duration-250 ease-out"
                      />
                    ) : (
                      <span className="font-heritage text-sm text-[#5C5F60]">{cat.name}</span>
                    )}
                  </div>
                  <header className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#191C1E] group-hover:text-[#13462E] transition-colors duration-150">
                      {cat.name}
                    </h3>
                    <span className="text-[13px] text-[#5C5F60] tabular-nums shrink-0">
                      {cat.products_count ?? 0} produk
                    </span>
                  </header>
                </Link>
              ))}

              {/* 8th Grid Slot: Editorial 2-Century Archive Note */}
              <div className="bg-[#F6F6F6] border border-[#E5E7EB] rounded-sm p-6 flex flex-col justify-between aspect-square">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#13462E] uppercase tracking-widest block">
                    1826 — 2026
                  </span>
                  <h3 className="font-heritage text-2xl font-semibold text-[#13462E]">
                    Warisan Keilmuan
                  </h3>
                  <p className="text-[13px] text-[#5C5F60] leading-relaxed">
                    Setiap cenderamata dikurasi khusus untuk mengenang dua abad perjalanan pesantren.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#13462E] hover:underline"
                >
                  <span>Lihat Katalog Lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. DUAL FEATURE BANNER (2-COLUMN PROMO SPLIT) */}
      <section className="py-4 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Banner: Edisi Busana & Peci */}
            <article className="relative h-80 sm:h-96 rounded-sm overflow-hidden group">
              <img
                src={busanaCat?.image_url || '/storage/categories/busana-peci.svg'}
                alt="Edisi Busana & Peci Panyeppen Heritage"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-250 ease-out"
              />
              <div className="absolute inset-0 bg-[#191C1E]/65" aria-hidden="true" />
              <div className="absolute inset-4 border border-white/40 flex flex-col items-center justify-center text-center p-6 gap-3">
                <span className="text-xs font-semibold text-white uppercase tracking-widest">
                  KOLEKSI BUSANA
                </span>
                <h3 className="font-heritage text-[26px] lg:text-[34px] font-semibold text-white">
                  Edisi Busana &amp; Peci
                </h3>
                <p className="text-sm text-white/90 max-w-xs">
                  Koko katun linen &amp; songkok beludru bordir benang emas.
                </p>
                <div className="pt-2">
                  <Link
                    to="/products?category=busana-peci"
                    className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 text-sm font-semibold"
                  >
                    Lihat Koleksi
                  </Link>
                </div>
              </div>
            </article>

            {/* Right Banner: Paket Bundling Milad */}
            <article className="relative h-80 sm:h-96 rounded-sm overflow-hidden group">
              <img
                src={bundlingCat?.image_url || '/storage/categories/paket-bundling.svg'}
                alt="Paket Bundling Milad 2 Abad Panyeppen"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-250 ease-out"
              />
              <div className="absolute inset-0 bg-[#191C1E]/65" aria-hidden="true" />
              <div className="absolute inset-4 border border-white/40 flex flex-col items-center justify-center text-center p-6 gap-3">
                <span className="text-xs font-semibold text-white uppercase tracking-widest">
                  EDISI TERBATAS
                </span>
                <h3 className="font-heritage text-[26px] lg:text-[34px] font-semibold text-white">
                  Paket Bundling Milad
                </h3>
                <p className="text-sm text-white/90 max-w-xs">
                  Kotak cenderamata eksklusif berisi kitab, sarung, dan pin resmi.
                </p>
                <div className="pt-2">
                  <Link
                    to="/products?category=paket-bundling"
                    className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 text-sm font-semibold"
                  >
                    Pesan Sekarang
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. "PRODUK UNGGULAN" (HOT PRODUCTS GRID) */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          {/* Section Header with Left Title, Center Filter Tabs, Right Button */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#E5E7EB]">
            <h2 className="font-heritage text-[26px] lg:text-[34px] font-semibold text-[#13462E]">
              Produk Unggulan
            </h2>

            <div role="tablist" aria-label="Filter produk unggulan" className="flex items-center gap-6 sm:gap-8">
              {[
                { key: 'terbaru', label: 'TERBARU' },
                { key: 'terlaris', label: 'TERLARIS' },
                { key: 'paket', label: 'PAKET HEMAT' },
              ].map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`pb-2 border-b-2 text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
                      isActive
                        ? 'border-[#13462E] text-[#13462E]'
                        : 'border-transparent text-[#5C5F60] hover:text-[#191C1E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-[#191C1E] rounded-sm border border-[#E5E7EB] hover:border-[#13462E] hover:text-[#13462E] transition-colors duration-150 text-sm font-semibold"
              >
                <span>Semua Produk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="pt-10">
            {isProductsLoading ? (
              <LoadingGrid count={4} />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 items-stretch">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. COMPACT INFO STRIP (3-COLUMN TRUST POINTS ABOVE FOOTER) */}
      <section className="bg-[#F4F5F7] border-t border-[#E5E7EB] py-12">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <span className="w-10 h-10 shrink-0 rounded-sm bg-white border border-[#E5E7EB] flex items-center justify-center text-[#13462E]">
                <MessageSquare className="w-[18px] h-[18px]" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#191C1E]">Checkout Tamu Praktis</h3>
                <p className="text-[13px] text-[#5C5F60]">
                  Cukup nama &amp; nomor WhatsApp, tanpa perlu membuat akun.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="w-10 h-10 shrink-0 rounded-sm bg-white border border-[#E5E7EB] flex items-center justify-center text-[#13462E]">
                <Store className="w-[18px] h-[18px]" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#191C1E]">Ambil di Stand atau Kirim</h3>
                <p className="text-[13px] text-[#5C5F60]">
                  Stand Milad PP. Panyeppen &amp; pengiriman ke seluruh Indonesia.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="w-10 h-10 shrink-0 rounded-sm bg-white border border-[#E5E7EB] flex items-center justify-center text-[#13462E]">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#191C1E]">100% Dikelola Resmi</h3>
                <p className="text-[13px] text-[#5C5F60]">
                  Seluruh hasil penjualan dikelola Panitia Milad 2 Abad Panyeppen.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
