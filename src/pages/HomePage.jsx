import { ArrowRight, ChevronLeft, ChevronRight, MessageSquare, ShieldCheck, Sparkles, Store, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingGrid } from '../components/common/LoadingGrid';
import { ProductCard } from '../components/product/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useBestSellers, useCategories, useFeaturedProducts, useProducts, useStoreConfig } from '../hooks/useStoreQueries';
import { formatRupiah } from '../utils/formatters';

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/api\/v1\/?$/, '');
const storageAsset = (path) => `${API_ORIGIN === '/api/v1' ? '' : API_ORIGIN}/storage/${path}`;
const FALLBACK_HERO_IMG = storageAsset('produk/peci-2-abad-rawat-cipta.jpeg');

export function HomePage() {
  useDocumentTitle(
    'Beranda',
    'Suvenir resmi Pondok Pesantren Miftahul Ulum Panyeppen dalam peringatan dua abad pengabdian ilmu. Belanja praktis tanpa perlu membuat akun.'
  );

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeTab, setActiveTab] = useState('terbaru');

  const { data: config } = useStoreConfig();
  const { data: categories, isLoading: loadingCats } = useCategories();
  const { data: featured } = useFeaturedProducts();
  const { data: bestSellers, isLoading: loadingBest } = useBestSellers();
  const { data: latestResp, isLoading: loadingLatest } = useProducts({ sort: 'latest', per_page: 8 });
  const { data: bundlingResp, isLoading: loadingBundling } = useProducts({ bundle: 1, per_page: 4 });
  const { data: preorderResp, isLoading: loadingPreorder } = useProducts({ availability: 'preorder', per_page: 4 });

  const heroSlides = (() => {
    const items = (featured || []).slice(0, 4);
    if (items.length === 0) {
      return [];
    }
    return items.map((item, idx) => ({
      num: String(idx + 1).padStart(2, '0'),
      img: item.primary_image_url || FALLBACK_HERO_IMG,
      alt: item.name,
      slug: item.slug,
      price: item.effective_price,
      badge: item.can_preorder ? 'Pre-Order' : item.discount_price ? `Hemat ${item.discount_percentage}%` : 'Edisi Milad',
    }));
  })();

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const safeHeroIndex = heroSlides.length > 0 ? heroIndex % heroSlides.length : 0;
  const activeSlide = heroSlides[safeHeroIndex] || null;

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
    if (activeTab === 'preorder') {
      return (preorderResp?.data || []).slice(0, 4);
    }
    return (latestResp?.data || []).slice(0, 4);
  })();

  const isProductsLoading =
    (activeTab === 'terbaru' && loadingLatest) ||
    (activeTab === 'terlaris' && loadingBest) ||
    (activeTab === 'paket' && (loadingBundling || loadingLatest)) ||
    (activeTab === 'preorder' && loadingPreorder);

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION (EDITORIAL SPLIT LAYOUT) */}
      <section
        className="relative bg-[#ECEFF4] overflow-hidden border-b border-[#E5E7EB]"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-7 sm:py-10 lg:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-12">
            {/* Left Column: Editorial Copy & Dual Action */}
            <div className="lg:col-span-6 relative z-10 flex flex-col items-start gap-3.5 sm:gap-5">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span className="w-0.5 h-4 bg-[#13462E] inline-block" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-semibold text-[#13462E] uppercase tracking-widest">
                  EDISI RESMI MILAD 2 ABAD · 1826–2026
                </span>
              </div>

              <h1 className="font-heritage text-[30px] leading-[36px] sm:text-[38px] sm:leading-[44px] lg:text-[52px] lg:leading-[60px] font-semibold tracking-tight text-[#13462E] text-balance">
                Koleksi Warisan Dua Abad
              </h1>

              <p className="text-sm sm:text-base leading-[22px] sm:leading-[26px] text-[#5C5F60] max-w-prose">
                Suvenir resmi Pondok Pesantren Miftahul Ulum Panyeppen dalam peringatan dua abad pengabdian ilmu. Belanja langsung tanpa perlu membuat akun.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 w-full sm:w-auto">
                <Link
                  to="/products"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 ease-out text-xs sm:text-sm font-semibold"
                >
                  <span>Jelajahi Katalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {config?.order_tracking_enabled !== false && (
                  <Link
                    to="/tracking"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 bg-white text-[#13462E] rounded-sm border border-[#E5E7EB] hover:border-[#13462E] transition-colors duration-150 ease-out text-xs sm:text-sm font-semibold"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Lacak Pesanan</span>
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 pt-1 text-[11px] sm:text-xs text-[#5C5F60]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A24D]" /> Ready &amp; Pre-Order
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#13462E]" /> QRIS &amp; Transfer Resmi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#13462E]" /> Ambil Stand / Kirim
                </span>
              </div>
            </div>

            {/* Right Column: Uncropped Studio Gallery Frame Over Soft Warm Circle */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[440px] flex items-center justify-center">
                <div
                  className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#FFEFD4]/85"
                  aria-hidden="true"
                />

                <div className="relative z-10 w-full bg-white rounded-sm border border-[#E5E7EB] p-3 transition-all duration-250">
                  {activeSlide ? (
                    <>
                      <div className="relative aspect-square bg-[#F6F6F6] rounded-sm overflow-hidden flex items-center justify-center p-3">
                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-sm bg-[#13462E] text-white text-[11px] font-semibold uppercase tracking-wider">
                          {activeSlide.badge}
                        </span>
                        <span className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-sm bg-white/90 border border-[#E5E7EB] text-[11px] font-mono font-semibold text-[#5C5F60] tabular-nums">
                          {activeSlide.num} / {String(heroSlides.length).padStart(2, '0')}
                        </span>

                        <Link
                          to={activeSlide.slug ? `/products/${activeSlide.slug}` : '/products'}
                          className="w-full h-full flex items-center justify-center group"
                        >
                          <img
                            src={activeSlide.img}
                            alt={activeSlide.alt}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-250 ease-out"
                          />
                        </Link>

                        {heroSlides.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                              aria-label="Sorotan sebelumnya"
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm bg-white/90 border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E] hover:text-[#13462E] flex items-center justify-center transition-colors"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
                              aria-label="Sorotan berikutnya"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm bg-white/90 border border-[#E5E7EB] text-[#191C1E] hover:border-[#13462E] hover:text-[#13462E] flex items-center justify-center transition-colors"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Clean Caption Bar inside Frame */}
                      <Link
                        to={activeSlide.slug ? `/products/${activeSlide.slug}` : '/products'}
                        className="mt-2.5 px-2 py-1.5 flex items-center justify-between gap-3 group hover:bg-[#F6F6F6] rounded-sm transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#191C1E] group-hover:text-[#13462E] truncate">
                            {activeSlide.alt}
                          </div>
                          {activeSlide.price ? (
                            <div className="text-xs font-semibold text-[#13462E] tabular-nums">
                              {formatRupiah(activeSlide.price)}
                            </div>
                          ) : null}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#13462E] shrink-0">
                          Detail <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </Link>
                    </>
                  ) : (
                    <div className="aspect-square bg-[#F6F6F6] rounded-sm flex flex-col items-center justify-center text-center p-8 gap-3">
                      <img
                        src="/icon_logo.png"
                        alt="Logo Milad 2 Abad Panyeppen"
                        className="w-20 h-20 object-contain"
                      />
                      <div className="space-y-1">
                        <p className="font-heritage text-lg font-semibold text-[#13462E]">
                          Panyeppen Heritage Store
                        </p>
                        <p className="text-xs text-[#5C5F60] max-w-xs">
                          Produk unggulan akan tampil di sini setelah ditambahkan melalui panel admin.
                        </p>
                      </div>
                      <Link
                        to="/products"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#13462E] hover:underline pt-1"
                      >
                        <span>Buka Katalog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Ghosted Numeral in Bottom-Left */}
          {activeSlide && (
            <div className="hidden lg:block absolute bottom-2 left-12 pointer-events-none" aria-hidden="true">
              <span className="font-heritage text-[96px] leading-none font-semibold hero-numeral-outline tabular-nums">
                {activeSlide.num}
              </span>
            </div>
          )}

          {/* Minimal Slider Dots at Bottom Center */}
          {heroSlides.length > 1 && (
            <div className="flex items-center justify-center gap-2.5 pt-8 lg:pt-6 relative z-10" role="tablist" aria-label="Sorotan Koleksi">
              {heroSlides.map((slide, idx) => {
                const active = idx === safeHeroIndex;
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
                        ? 'w-7 h-1.5 rounded-full bg-[#13462E] transition-all duration-150'
                        : 'w-2 h-1.5 rounded-full bg-[#757779]/40 hover:bg-[#13462E] transition-all duration-150'
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* MOBILE QUICK PILLS */}
      <section className="lg:hidden bg-white border-b border-[#E5E7EB] py-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4">
          <Link
            to="/products"
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#13462E] text-white text-xs font-semibold"
          >
            Semua Koleksi
          </Link>
          <Link
            to="/products?bundle=1"
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-xs font-semibold"
          >
            Paket Hemat &amp; Lengkap
          </Link>
          <Link
            to="/products?availability=preorder"
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#F4F5F7] text-[#191C1E] border border-[#E5E7EB] text-xs font-semibold"
          >
            Pre-Order
          </Link>
          {(categories || []).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#F4F5F7] text-[#191C1E] border border-[#E5E7EB] text-xs font-semibold"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 2. "TELUSURI KOLEKSI" (HORIZONTAL SWIPE ON MOBILE, 4-COLUMN GRID ON DESKTOP) */}
      <section className="py-10 sm:py-14 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          {loadingCats ? (
            <LoadingGrid count={4} />
          ) : (
            <div className="space-y-5 lg:space-y-0">
              {/* Mobile Header */}
              <div className="flex items-end justify-between gap-3 lg:hidden">
                <div>
                  <span className="text-[11px] font-semibold text-[#5C5F60] uppercase tracking-widest block">
                    Kategori Pilihan
                  </span>
                  <h2 className="font-heritage text-2xl font-semibold text-[#13462E]">
                    Telusuri Koleksi
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#13462E] shrink-0"
                >
                  <span>Semua</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 no-scrollbar lg:mx-0 lg:px-0 lg:pb-0 lg:grid lg:grid-cols-4 lg:gap-6 items-stretch">
                {/* Column 1: Desktop Header Block */}
                <div className="hidden lg:flex flex-col justify-between py-2 pr-4">
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-[#5C5F60] uppercase tracking-widest block">
                      Kategori Pilihan
                    </span>
                    <h2 className="font-heritage text-[26px] leading-[32px] lg:text-[34px] lg:leading-[42px] font-semibold text-[#13462E] text-balance">
                      Telusuri Koleksi
                    </h2>
                    <p className="text-sm text-[#5C5F60] tabular-nums">
                      {(categories || []).length} Kategori Resmi Milad 2 Abad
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

                {/* Categories Cards */}
                {(categories || []).slice(0, 6).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.slug}`}
                    className="w-[152px] sm:w-[196px] lg:w-auto shrink-0 snap-start flex flex-col gap-2.5 sm:gap-3 group"
                  >
                    <div className="aspect-square bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] overflow-hidden flex items-center justify-center p-3 sm:p-4 group-hover:border-[#13462E] transition-colors duration-150">
                      {cat.image_url ? (
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          loading="lazy"
                          className="w-full h-full object-contain rounded-sm group-hover:scale-[1.03] transition-transform duration-250 ease-out"
                        />
                      ) : (
                        <span className="font-heritage text-sm text-[#5C5F60] text-center">{cat.name}</span>
                      )}
                    </div>
                    <header className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-[#191C1E] group-hover:text-[#13462E] transition-colors duration-150 flex items-center gap-1 line-clamp-1">
                        <span>{cat.name}</span>
                        <ArrowRight className="hidden sm:inline w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
                      </h3>
                      <span className="text-[11px] sm:text-[13px] text-[#5C5F60] tabular-nums shrink-0">
                        {cat.products_count ?? 0}
                      </span>
                    </header>
                  </Link>
                ))}

                {/* 8th Grid Slot: Editorial 2-Century Archive Note */}
                <div className="w-[210px] sm:w-[240px] lg:w-auto shrink-0 snap-start bg-[#F6F6F6] border border-[#E5E7EB] rounded-sm p-5 sm:p-6 flex flex-col justify-between aspect-square">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#13462E] uppercase tracking-widest block">
                      1826 — 2026
                    </span>
                    <h3 className="font-heritage text-xl sm:text-2xl font-semibold text-[#13462E]">
                      Warisan Keilmuan
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#5C5F60] leading-relaxed">
                      Setiap cenderamata dikurasi khusus untuk mengenang dua abad perjalanan Pondok Pesantren Panyeppen.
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
            </div>
          )}
        </div>
      </section>

      {/* 3. DUAL FEATURE BANNER (SWIPEABLE ON MOBILE, 2-COLUMN SPLIT ON DESKTOP) */}
      <section className="py-2 sm:py-4 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 -mx-4 px-4 pb-2 no-scrollbar md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 md:gap-6">
            {/* Left Banner: Edisi Busana & Peci */}
            <article className="min-w-[85%] sm:min-w-[70%] md:min-w-0 snap-center relative h-56 sm:h-72 md:h-96 rounded-sm overflow-hidden group bg-[#191C1E]">
              <img
                src={storageAsset('produk/kaos-rawat-cipta-hitam-detail.jpeg')}
                alt="Edisi Busana & Peci Panyeppen Heritage"
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-250 ease-out"
              />
              <div className="absolute inset-0 bg-[#191C1E]/65" aria-hidden="true" />
              <div className="absolute inset-3 sm:inset-4 border border-white/40 flex flex-col items-center justify-center text-center p-4 sm:p-6 gap-2 sm:gap-3">
                <span className="text-[10px] sm:text-xs font-semibold text-white uppercase tracking-widest">
                  KOLEKSI BUSANA
                </span>
                <h3 className="font-heritage text-xl sm:text-[26px] lg:text-[34px] font-semibold text-white">
                  Edisi Busana &amp; Peci
                </h3>
                <p className="text-xs sm:text-sm text-white/90 max-w-xs line-clamp-2">
                  Kaos Rawat Cipta &amp; songkok beludru resmi Milad 2 Abad Panyeppen.
                </p>
                <div className="pt-1 sm:pt-2">
                  <Link
                    to="/products"
                    className="inline-flex items-center justify-center px-4 sm:px-5 py-2 sm:py-2.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 text-xs sm:text-sm font-semibold"
                  >
                    Lihat Koleksi
                  </Link>
                </div>
              </div>
            </article>

            {/* Right Banner: Paket Bundling Milad */}
            <article className="min-w-[85%] sm:min-w-[70%] md:min-w-0 snap-center relative h-56 sm:h-72 md:h-96 rounded-sm overflow-hidden group bg-[#191C1E]">
              <img
                src={storageAsset('produk/kaos-rawat-cipta-putih.jpeg')}
                alt="Paket Bundling Milad 2 Abad Panyeppen"
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-250 ease-out"
              />
              <div className="absolute inset-0 bg-[#191C1E]/65" aria-hidden="true" />
              <div className="absolute inset-3 sm:inset-4 border border-white/40 flex flex-col items-center justify-center text-center p-4 sm:p-6 gap-2 sm:gap-3">
                <span className="text-[10px] sm:text-xs font-semibold text-white uppercase tracking-widest">
                  EDISI TERBATAS
                </span>
                <h3 className="font-heritage text-xl sm:text-[26px] lg:text-[34px] font-semibold text-white">
                  Paket Bundling Milad
                </h3>
                <p className="text-xs sm:text-sm text-white/90 max-w-xs line-clamp-2">
                  Kotak cenderamata eksklusif berisi busana, peci, dan buku sejarah resmi.
                </p>
                <div className="pt-1 sm:pt-2">
                  <Link
                    to="/products?bundle=1"
                    className="inline-flex items-center justify-center px-4 sm:px-5 py-2 sm:py-2.5 bg-[#C9A24D] text-[#191C1E] rounded-sm border border-[#C9A24D] hover:bg-[#FFEFD4] transition-colors duration-150 text-xs sm:text-sm font-semibold"
                  >
                    Lihat Paket Bundling
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. "PRODUK UNGGULAN" (HOT PRODUCTS GRID) */}
      <section className="py-10 sm:py-14 lg:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Section Header with Left Title, Center Filter Tabs, Right Button */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-8 border-b border-[#E5E7EB]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heritage text-2xl sm:text-[26px] lg:text-[34px] font-semibold text-[#13462E]">
                Produk Unggulan
              </h2>
              <Link
                to="/products"
                className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#13462E]"
              >
                <span>Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div role="tablist" aria-label="Filter produk unggulan" className="flex items-center gap-2 sm:gap-5 lg:gap-8 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
              {[
                { key: 'terbaru', label: 'TERBARU' },
                { key: 'terlaris', label: 'TERLARIS' },
                { key: 'paket', label: 'PAKET HEMAT' },
                { key: 'preorder', label: 'PRE-ORDER' },
              ].map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full lg:rounded-none lg:px-0 lg:py-0 lg:pb-2 lg:border-b-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#13462E] text-white lg:bg-transparent lg:border-[#13462E] lg:text-[#13462E]'
                        : 'bg-[#F4F5F7] text-[#5C5F60] lg:bg-transparent lg:border-transparent hover:text-[#191C1E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-[#191C1E] rounded-sm border border-[#E5E7EB] hover:border-[#13462E] hover:text-[#13462E] transition-colors duration-150 text-sm font-semibold"
              >
                <span>Semua Produk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="pt-6 sm:pt-10">
            {isProductsLoading ? (
              <LoadingGrid count={4} />
            ) : displayedProducts.length === 0 ? (
              <div className="bg-[#F6F6F6] border border-[#E5E7EB] rounded-sm p-10 text-center space-y-3">
                <p className="text-sm text-[#5C5F60]">
                  {activeTab === 'preorder'
                    ? 'Saat ini belum ada produk yang dibuka dalam mode Pre-Order.'
                    : 'Belum ada produk untuk kategori ini.'}
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold"
                >
                  Lihat Semua Katalog <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 items-stretch">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. COMPACT INFO STRIP (3-COLUMN TRUST POINTS ABOVE FOOTER) */}
      <section className="bg-[#F4F5F7] border-t border-[#E5E7EB] py-10 sm:py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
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
