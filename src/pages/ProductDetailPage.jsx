import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Zap } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProductDetail } from '../hooks/useStoreQueries';
import { useCartStore } from '../stores/useCartStore';
import { formatRupiah } from '../utils/formatters';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const { data: product, isLoading, isError } = useProductDetail(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useDocumentTitle(product?.name || 'Detail Produk', product?.description);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square rounded-3xl bg-[#123B2A]/10" />
          <div className="space-y-4">
            <div className="h-6 bg-[#123B2A]/10 rounded w-1/3" />
            <div className="h-10 bg-[#123B2A]/15 rounded w-3/4" />
            <div className="h-8 bg-[#C5A15B]/20 rounded w-1/2" />
            <div className="h-32 bg-[#123B2A]/10 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-bold text-[#123B2A]">Produk Tidak Ditemukan</h1>
        <Link to="/products" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123B2A] text-white text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const defaultVariant = variants.find((v) => v.available_stock > 0) || variants[0] || null;
  const activeVariant = variants.find((v) => v.id === selectedVariantId) || defaultVariant;
  const availableStock = activeVariant ? activeVariant.available_stock : product.available_stock;
  const displayPrice = activeVariant ? activeVariant.effective_price : product.effective_price;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);
  const images = product.images?.length ? product.images : [{ url: product.primary_image_url }];
  const safeSelectedImage = selectedImage < images.length ? selectedImage : 0;
  const safeQuantity = Math.min(Math.max(1, quantity), Math.max(1, availableStock));

  const handleAdd = (goToCheckout = false) => {
    if (variants.length > 0 && !activeVariant) {
      toast.error('Pilih varian terlebih dahulu.');
      return;
    }
    const res = addItem(product, activeVariant, safeQuantity);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    toast.success(`${product.name} ditambahkan ke keranjang.`);
    if (goToCheckout) {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6 flex items-center gap-2 text-xs text-[#252925]/70">
        <Link to="/" className="hover:text-[#123B2A]">Beranda</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#123B2A]">Katalog</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-[#123B2A]">
              {product.category.name}
            </Link>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-[#123B2A]/10 shadow-xs">
            <img
              src={images[safeSelectedImage]?.url || product.primary_image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    safeSelectedImage === idx ? 'border-[#123B2A]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C5A15B]">
              <span>{product.category?.name}</span>
              <span>•</span>
              <span>SKU: {activeVariant?.sku || product.sku}</span>
            </div>
            <h1 className="font-heritage text-2xl sm:text-4xl font-bold text-[#123B2A] mt-2 leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#123B2A]">{formatRupiah(displayPrice)}</span>
            {hasDiscount && (
              <span className="text-base text-[#252925]/45 line-through">{formatRupiah(product.price)}</span>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#252925]/75 bg-white rounded-xl p-3.5 border border-[#123B2A]/10">
            <div>
              Stok tersedia: <strong className={availableStock > 0 ? 'text-[#123B2A]' : 'text-rose-600'}>{availableStock} pcs</strong>
            </div>
            <div>•</div>
            <div>Terjual: <strong>{product.sold_count} pcs</strong></div>
            {product.weight && (
              <>
                <div>•</div>
                <div>Berat: <strong>{product.weight}g</strong></div>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#252925]/85 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#252925]/80">
                Pilih {variants[0].variant_name}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((variant) => {
                  const isSelected = variant.id === activeVariant?.id;
                  const disabled = variant.available_stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                        isSelected
                          ? 'bg-[#123B2A] text-white border-[#123B2A]'
                          : 'bg-white text-[#252925] border-[#123B2A]/20 hover:border-[#123B2A]'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#C5A15B]" />}
                      <span>{variant.variant_value}</span>
                      {variant.price_adjustment !== 0 && (
                        <span className="opacity-75">
                          ({variant.price_adjustment > 0 ? '+' : ''}{formatRupiah(variant.price_adjustment)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#252925]/80">Jumlah</span>
              <div className="inline-flex items-center rounded-xl bg-white border border-[#123B2A]/20">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[#F8F6EF] rounded-l-xl"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-semibold text-sm">{safeQuantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  className="p-2.5 hover:bg-[#F8F6EF] rounded-r-xl"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={() => handleAdd(false)}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-white border-2 border-[#123B2A] text-[#123B2A] font-semibold text-sm hover:bg-[#123B2A] hover:text-white disabled:opacity-40 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Tambah ke Keranjang</span>
              </button>
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={() => handleAdd(true)}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#123B2A] text-[#F8F6EF] font-semibold text-sm hover:bg-[#1B513B] disabled:opacity-40 transition-colors"
              >
                <Zap className="w-4 h-4 text-[#C5A15B]" />
                <span>Beli Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
