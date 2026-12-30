import { ArrowLeft, Check, FileText, Gift, MessageCircle, Minus, Plus, Share2, ShieldCheck, ShoppingBag, Truck, Zap } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ProductCard } from '../components/product/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProductDetail, useProducts, useStoreConfig } from '../hooks/useStoreQueries';
import { useCartStore } from '../stores/useCartStore';
import { formatRupiah } from '../utils/formatters';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const { data: config } = useStoreConfig();
  const { data: product, isLoading, isError } = useProductDetail(slug);
  const { data: relatedResp } = useProducts(
    product?.category?.slug ? { category: product.category.slug, per_page: 5 } : { per_page: 4 }
  );
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useDocumentTitle(product?.name || 'Detail Produk', product?.description, product?.primary_image_url);

  if (isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-12 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square rounded-sm bg-[#F4F5F7] border border-[#E5E7EB]" />
          <div className="space-y-4">
            <div className="h-5 bg-[#F4F5F7] rounded-sm w-1/3" />
            <div className="h-10 bg-[#F4F5F7] rounded-sm w-3/4" />
            <div className="h-8 bg-[#EFEFEF] rounded-sm w-1/2" />
            <div className="h-32 bg-[#F4F5F7] rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-semibold text-[#13462E]">Produk Tidak Ditemukan</h1>
        <Link to="/products" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#13462E] text-white text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const defaultVariant =
    variants.find((v) => v.can_preorder || v.available_stock > 0) || variants[0] || null;
  const activeVariant = variants.find((v) => v.id === selectedVariantId) || defaultVariant;
  const availableStock = activeVariant ? activeVariant.available_stock : product.available_stock;
  const isAlwaysPreorder = Boolean(product.is_preorder && (product.preorder_mode || 'always') === 'always');
  const isPreorderActive = Boolean(
    product.is_preorder && (isAlwaysPreorder || availableStock <= 0)
  );
  const canPreorderActive = activeVariant
    ? Boolean(activeVariant.can_preorder)
    : Boolean(product.can_preorder);
  const isPreorderMode = isPreorderActive && canPreorderActive;
  const maxOrderQty = isPreorderActive
    ? (canPreorderActive
        ? (product.preorder_remaining !== null && product.preorder_remaining !== undefined
            ? Number(product.preorder_remaining)
            : 99)
        : 0)
    : availableStock;
  const displayPrice = activeVariant ? activeVariant.effective_price : product.effective_price;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);
  const images = product.images?.length ? product.images : [{ url: product.primary_image_url }];
  const safeSelectedImage = selectedImage < images.length ? selectedImage : 0;
  const safeQuantity = Math.min(Math.max(1, quantity), Math.max(1, maxOrderQty));

  const handleAdd = (destination = null) => {
    if (variants.length > 0 && !activeVariant) {
      toast.error('Pilih varian terlebih dahulu.');
      return;
    }
    const res = addItem(product, activeVariant, safeQuantity);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    toast.success(
      res.isPreorder
        ? `Pre-Order ${product.name} ditambahkan ke keranjang.`
        : `${product.name} ditambahkan ke keranjang.`
    );
    if (destination === 'checkout') {
      navigate('/checkout');
    } else if (destination === 'whatsapp') {
      navigate('/checkout?via=whatsapp');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10 pb-24 md:pb-10">
      <div className="mb-5 sm:mb-8 flex items-center gap-2 text-xs text-[#5C5F60] overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link to="/" className="hover:text-[#13462E]">Beranda</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#13462E]">Katalog</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-[#13462E]">
              {product.category.name}
            </Link>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square rounded-sm overflow-hidden bg-[#F6F6F6] border border-[#E5E7EB] p-4 flex items-center justify-center">
            <img
              src={images[safeSelectedImage]?.url || product.primary_image_url}
              alt={product.name}
              className="w-full h-full object-contain rounded-sm"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-sm overflow-hidden bg-[#F6F6F6] border p-1.5 flex items-center justify-center transition-all ${
                    safeSelectedImage === idx ? 'border-[#13462E]' : 'border-[#E5E7EB] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-contain rounded-sm" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#13462E]">
                <span>{product.category?.name}</span>
                <span>·</span>
                <span className="text-[#5C5F60]">SKU: {activeVariant?.sku || product.sku}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    if (navigator.share) {
                      await navigator.share({
                        title: `${product.name} — Panyeppen Heritage Store`,
                        text: `Lihat ${product.name} (${formatRupiah(displayPrice)}) di Panyeppen Heritage Store`,
                        url: window.location.href,
                      });
                      return;
                    }
                    await navigator.clipboard.writeText(window.location.href);
                    toast.success('Tautan produk disalin.');
                  } catch {
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      toast.success('Tautan produk disalin.');
                    } catch {
                      toast.info('Salin tautan dari address bar browser.');
                    }
                  }
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-[#E5E7EB] text-xs font-semibold text-[#5C5F60] hover:text-[#13462E] hover:border-[#13462E] transition-colors"
                title="Salin tautan produk"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Bagikan</span>
              </button>
            </div>
            <h1 className="font-heritage text-3xl sm:text-4xl font-semibold text-[#13462E] mt-2 leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-[#13462E] tabular-nums">{formatRupiah(displayPrice)}</span>
            {hasDiscount && (
              <span className="text-base text-[#5C5F60]/70 line-through tabular-nums">{formatRupiah(product.price)}</span>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#5C5F60] bg-[#F4F5F7] rounded-sm p-4 border border-[#E5E7EB] items-center">
            {isPreorderActive ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 font-semibold uppercase tracking-wider">
                  {canPreorderActive ? 'Pre-Order' : 'Kuota PO Penuh'}
                </span>
                {product.preorder_estimate && (
                  <span className="text-[#191C1E] font-medium">{product.preorder_estimate}</span>
                )}
                {product.preorder_quota !== null && product.preorder_quota !== undefined && (
                  <span className="tabular-nums">· Sisa kuota: <strong>{maxOrderQty} pcs</strong></span>
                )}
              </div>
            ) : (
              <div>
                Stok tersedia: <strong className={availableStock > 0 ? 'text-[#13462E]' : 'text-[#BA1A1A]'}>{availableStock} pcs</strong>
              </div>
            )}
            <div>·</div>
            <div className="tabular-nums">Terjual: <strong className="text-[#191C1E]">{product.sold_count} pcs</strong></div>
            {product.weight && (
              <>
                <div>·</div>
                <div className="tabular-nums">Berat: <strong className="text-[#191C1E]">{product.weight}g</strong></div>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#5C5F60] leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {product.is_bundle && (product.bundle_items || []).length > 0 && (
            <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-sm p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#13462E]">
                  <Gift className="w-4 h-4 text-[#C9A24D]" />
                  <span>Isi {product.bundle_label || 'Paket Bundling'} ({product.bundle_items.length} item)</span>
                </div>
                {Number(product.bundle_items_total_value || 0) > Number(displayPrice || 0) && (
                  <span className="px-2 py-0.5 rounded-sm bg-[#C9A24D] text-[#191C1E] text-[11px] font-semibold tabular-nums">
                    Hemat {formatRupiah(Number(product.bundle_items_total_value) - Number(displayPrice))}
                  </span>
                )}
              </div>
              <ul className="space-y-2 text-xs sm:text-sm">
                {product.bundle_items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#EBF3EA] text-[#13462E] font-semibold text-xs tabular-nums shrink-0">
                        {item.quantity}×
                      </span>
                      <div className="min-w-0">
                        {item.item_product_slug ? (
                          <Link to={`/products/${item.item_product_slug}`} className="font-semibold text-[#191C1E] hover:text-[#13462E] hover:underline">
                            {item.item_name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-[#191C1E]">{item.item_name}</span>
                        )}
                        {item.notes && (
                          <div className="text-[11px] text-[#5C5F60]">{item.notes}</div>
                        )}
                      </div>
                    </div>
                    {item.item_price !== null && item.item_price !== undefined && Number(item.item_price) > 0 && (
                      <span className="text-xs text-[#5C5F60] tabular-nums shrink-0">
                        {formatRupiah(Number(item.item_price) * Number(item.quantity || 1))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {Number(product.bundle_items_total_value || 0) > Number(displayPrice || 0) && (
                <div className="border-t border-[#E5E7EB] pt-2 flex items-center justify-between text-xs text-[#5C5F60]">
                  <span>Total nilai jika beli satuan</span>
                  <span className="line-through tabular-nums">{formatRupiah(product.bundle_items_total_value)}</span>
                </div>
              )}
            </div>
          )}

          {variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#191C1E]">
                Pilih {variants[0].variant_name}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((variant) => {
                  const isSelected = variant.id === activeVariant?.id;
                  const variantPreorderActive = Boolean(
                    product.is_preorder && (isAlwaysPreorder || variant.available_stock <= 0)
                  );
                  const variantPreorder = variantPreorderActive && Boolean(variant.can_preorder);
                  const disabled = variantPreorderActive ? !variantPreorder : variant.available_stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border text-xs sm:text-sm font-semibold transition-all ${
                        isSelected
                          ? 'bg-[#13462E] text-white border-[#13462E]'
                          : 'bg-white text-[#191C1E] border-[#E5E7EB] hover:border-[#13462E]'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#C9A24D]" />}
                      <span>{variant.variant_value}</span>
                      {variantPreorder && (
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121]">
                          PO
                        </span>
                      )}
                      {variant.price_adjustment !== 0 && (
                        <span className="opacity-75 tabular-nums">
                          ({variant.price_adjustment > 0 ? '+' : ''}{formatRupiah(variant.price_adjustment)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-4 pt-2 border-t border-[#E5E7EB]">
            <div className="flex items-center gap-4 pt-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#191C1E]">Jumlah</span>
              <div className="inline-flex items-center rounded-sm bg-white border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[#F4F5F7]"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-semibold text-sm tabular-nums">{safeQuantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, maxOrderQty), q + 1))}
                  className="p-2.5 hover:bg-[#F4F5F7]"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={maxOrderQty <= 0}
                onClick={() => handleAdd(null)}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-sm bg-white border border-[#13462E] text-[#13462E] font-semibold text-sm hover:bg-[#EBF3EA] disabled:opacity-40 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isPreorderMode ? 'Pre-Order ke Keranjang' : 'Tambah ke Keranjang'}</span>
              </button>
              <button
                type="button"
                disabled={maxOrderQty <= 0}
                onClick={() => handleAdd('checkout')}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4] disabled:opacity-40 transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>{isPreorderMode ? 'Pre-Order Sekarang' : 'Beli Sekarang'}</span>
              </button>
            </div>

            {config?.whatsapp_checkout_enabled !== false && (
              <button
                type="button"
                disabled={maxOrderQty <= 0}
                onClick={() => handleAdd('whatsapp')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-sm bg-[#13462E] border border-[#13462E] text-white font-semibold text-sm hover:bg-[#191C1E] disabled:opacity-40 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isPreorderMode ? 'Pre-Order via WhatsApp' : 'Beli Lewat WhatsApp'}</span>
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-[#E5E7EB] text-[11px] text-[#5C5F60]">
              <div className="flex items-center gap-2 bg-[#F4F5F7] rounded-sm px-3 py-2 border border-[#E5E7EB]">
                <ShieldCheck className="w-4 h-4 text-[#13462E] shrink-0" />
                <span>Checkout tanpa akun</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F4F5F7] rounded-sm px-3 py-2 border border-[#E5E7EB]">
                <Truck className="w-4 h-4 text-[#13462E] shrink-0" />
                <span>Ambil stand / ekspedisi</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F4F5F7] rounded-sm px-3 py-2 border border-[#E5E7EB]">
                <FileText className="w-4 h-4 text-[#13462E] shrink-0" />
                <span>Invoice PDF otomatis</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {(() => {
        const related = (relatedResp?.data || []).filter((item) => item.id !== product.id).slice(0, 4);
        if (related.length === 0) return null;
        return (
          <section className="mt-16 pt-12 border-t border-[#E5E7EB] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heritage text-2xl font-semibold text-[#13462E]">Koleksi Terkait</h2>
              <Link
                to={product.category?.slug ? `/products?category=${product.category.slug}` : '/products'}
                className="text-xs font-semibold text-[#13462E] hover:underline"
              >
                Lihat Semua &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        );
      })()}

      {/* Sticky Mobile Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(19,70,46,0.08)]">
        <div className="flex items-center gap-2.5">
          <div className="min-w-0 pr-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C5F60]">
              {isPreorderMode ? 'Pre-Order' : 'Total'} ({safeQuantity}×)
            </div>
            <div className="text-sm font-bold text-[#13462E] tabular-nums truncate">
              {formatRupiah(displayPrice * safeQuantity)}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            {config?.whatsapp_checkout_enabled !== false && (
              <button
                type="button"
                disabled={maxOrderQty <= 0}
                onClick={() => handleAdd('whatsapp')}
                aria-label="Beli lewat WhatsApp"
                className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-[#EBF3EA] border border-[#13462E]/30 text-[#13462E] disabled:opacity-40 shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              disabled={maxOrderQty <= 0}
              onClick={() => handleAdd(null)}
              aria-label="Tambah ke Keranjang"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-sm bg-white border border-[#13462E] text-[#13462E] text-xs font-semibold disabled:opacity-40"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>+ Keranjang</span>
            </button>
            <button
              type="button"
              disabled={maxOrderQty <= 0}
              onClick={() => handleAdd('checkout')}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold disabled:opacity-40"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isPreorderMode ? 'PO' : 'Beli'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
