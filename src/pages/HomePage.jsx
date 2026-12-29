import { ArrowRight, Award, CheckCircle2, Copy, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { LoadingGrid } from '../components/common/LoadingGrid';
import { ProductCard } from '../components/product/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useBestSellers, useCategories, useFeaturedProducts, useProducts } from '../hooks/useStoreQueries';

export function HomePage() {
  useDocumentTitle(
    'Beranda',
    'Toko suvenir resmi Milad 2 Abad Pondok Pesantren Panyeppen. Belanja mudah tanpa akun untuk alumni, santri, dan masyarakat umum.'
  );

  const { data: categories, isLoading: loadingCats } = useCategories();
  const { data: featured, isLoading: loadingFeatured } = useFeaturedProducts();
  const { data: bestSellers, isLoading: loadingBest } = useBestSellers();
  const { data: latestResp, isLoading: loadingLatest } = useProducts({ sort: 'latest', per_page: 4 });

  const copyVoucher = async (code) => {
    await navigator.clipboard.writeText(code);
    toast.success(`Kode voucher ${code} disalin!`);
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="heritage-pattern text-[#F8F6EF] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B513B] border border-[#C5A15B]/50 text-[#C5A15B] text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Edisi Resmi Milad 2 Abad (1826 – 2026)</span>
            </div>

            <h1 className="font-heritage text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white">
              Celebrating Two Centuries of <span className="text-[#C5A15B]">Heritage</span>
            </h1>

            <p className="text-sm sm:text-base text-[#F8F6EF]/85 max-w-2xl leading-relaxed">
              Koleksi suvenir resmi Pondok Pesantren Miftahul Ulum Panyeppen dalam rangka peringatan dua abad pengabdian ilmu dan tradisi keislaman. Pesan langsung tanpa perlu membuat akun.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C5A15B] text-[#123B2A] font-semibold text-sm hover:bg-[#d4b371] transition-colors shadow-sm"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tracking"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B513B] border border-[#C5A15B]/40 text-[#F8F6EF] font-semibold text-sm hover:bg-[#23664b] transition-colors"
              >
                <span>Lacak Pesanan</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#1B513B]/80 backdrop-blur-xs border border-[#C5A15B]/40 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="text-center border-b border-[#C5A15B]/25 pb-5">
                <div className="font-heritage text-4xl sm:text-5xl font-bold text-[#C5A15B]">Dua Abad</div>
                <div className="text-xs uppercase tracking-[0.25em] text-[#F8F6EF]/80 mt-1">
                  Warisan Keilmuan Panyeppen
                </div>
              </div>
              <div className="space-y-3 text-sm text-[#F8F6EF]/90">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
                  <span>Checkout tamu super praktis cukup dengan nama &amp; nomor WhatsApp.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
                  <span>Bisa diambil langsung di Stand Milad PP. Panyeppen atau dikirim ke seluruh Indonesia.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
                  <span>100% hasil penjualan dikelola resmi oleh Panitia Milad 2 Abad Panyeppen.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kategori Produk */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Kategori Pilihan</span>
            <h2 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A] mt-1">
              Telusuri Koleksi Warisan
            </h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-[#123B2A] hover:text-[#C5A15B] inline-flex items-center gap-1">
            Semua Produk <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingCats ? (
          <LoadingGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {(categories || []).map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="group bg-white rounded-2xl border border-[#123B2A]/10 overflow-hidden hover:border-[#C5A15B] hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] bg-[#123B2A] overflow-hidden">
                  {cat.image_url && (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                <div className="p-3 text-center">
                  <div className="font-heritage text-sm font-semibold text-[#123B2A] line-clamp-1">{cat.name}</div>
                  <div className="text-[11px] text-[#252925]/60 mt-0.5">{cat.products_count ?? 0} produk</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Produk Unggulan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Kurasi Panitia</span>
            <h2 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A] mt-1">
              Produk Unggulan Milad 2 Abad
            </h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-[#123B2A] hover:text-[#C5A15B] inline-flex items-center gap-1">
            Lihat Katalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingFeatured ? (
          <LoadingGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {(featured || []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Banner Promosi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#123B2A] via-[#1B513B] to-[#123B2A] border border-[#C5A15B]/50 p-6 sm:p-10 text-[#F8F6EF] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Promo Spesial Alumni &amp; Santri</span>
            <h3 className="font-heritage text-2xl sm:text-3xl font-bold text-white">
              Gunakan Voucher Resmi saat Checkout
            </h3>
            <p className="text-sm text-[#F8F6EF]/80">
              Nikmati potongan 10% (maks. Rp 50.000) dengan kode <strong>MILAD2ABAD</strong> atau potongan langsung Rp 20.000 dengan kode <strong>ALUMNI20</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => copyVoucher('MILAD2ABAD')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C5A15B] text-[#123B2A] font-bold text-sm hover:bg-[#d4b371] transition-colors"
            >
              <span>MILAD2ABAD</span>
              <Copy className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => copyVoucher('ALUMNI20')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-[#C5A15B]/60 text-white font-bold text-sm hover:bg-white/20 transition-colors"
            >
              <span>ALUMNI20</span>
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Produk Terlaris */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Paling Diminati</span>
            <h2 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A] mt-1">
              Produk Terlaris
            </h2>
          </div>
          <Link to="/products?sort=best_seller" className="text-sm font-semibold text-[#123B2A] hover:text-[#C5A15B] inline-flex items-center gap-1">
            Selengkapnya <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingBest ? (
          <LoadingGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {(bestSellers || []).slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Produk Terbaru */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Koleksi Baru</span>
            <h2 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A] mt-1">
              Produk Terbaru
            </h2>
          </div>
          <Link to="/products?sort=latest" className="text-sm font-semibold text-[#123B2A] hover:text-[#C5A15B] inline-flex items-center gap-1">
            Selengkapnya <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingLatest ? (
          <LoadingGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {(latestResp?.data || []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Keunggulan Toko */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F8F6EF] text-[#123B2A] flex items-center justify-center">
              <Award className="w-5 h-5 text-[#C5A15B]" />
            </div>
            <h3 className="font-heritage text-lg font-bold text-[#123B2A]">Resmi Panitia 2 Abad</h3>
            <p className="text-sm text-[#252925]/75">
              Seluruh produk memiliki kualitas terkurasi dengan identitas dan emblem resmi Milad 2 Abad Pondok Pesantren Panyeppen.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F8F6EF] text-[#123B2A] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#C5A15B]" />
            </div>
            <h3 className="font-heritage text-lg font-bold text-[#123B2A]">Belanja Tanpa Login</h3>
            <p className="text-sm text-[#252925]/75">
              Checkout cepat tanpa registrasi akun. Lacak status pesanan dan unduh invoice kapan saja menggunakan nomor pesanan &amp; WhatsApp.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-6 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#F8F6EF] text-[#123B2A] flex items-center justify-center">
              <Truck className="w-5 h-5 text-[#C5A15B]" />
            </div>
            <h3 className="font-heritage text-lg font-bold text-[#123B2A]">Ambil Langsung atau Kirim</h3>
            <p className="text-sm text-[#252925]/75">
              Tersedia opsi ambil di lokasi stand resmi komplek PP. Panyeppen atau pengiriman ke seluruh Indonesia.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
