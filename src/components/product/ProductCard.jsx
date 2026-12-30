import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useCartStore } from '../../stores/useCartStore';
import { formatRupiah } from '../../utils/formatters';

export function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);
  const outOfStock = Number(product.available_stock) <= 0;
  const isPreorderProduct = Boolean(
    product.is_preorder && ((product.preorder_mode || 'always') === 'always' || outOfStock)
  );
  const canPreorder = isPreorderProduct && Boolean(product.can_preorder);
  const isPreorderFull = isPreorderProduct && !product.can_preorder;
  const unavailable = isPreorderFull || (!isPreorderProduct && outOfStock);
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (product.has_variants) {
      toast.info('Silakan pilih varian produk terlebih dahulu.');
      return;
    }
    const res = addItem(product, null, 1);
    if (res.ok) {
      toast.success(
        res.isPreorder
          ? `Pre-Order ${product.name} ditambahkan ke keranjang.`
          : `${product.name} ditambahkan ke keranjang.`
      );
    } else {
      toast.error(res.message);
    }
  };

  return (
    <article className="bg-white flex flex-col justify-between gap-2.5 sm:gap-3 group transition-transform duration-150 active:scale-[0.99]">
      <div className="space-y-2.5 sm:space-y-3">
        <Link
          to={`/products/${product.slug}`}
          className="relative aspect-square bg-[#F6F6F6] rounded-sm border border-[#E5E7EB] overflow-hidden flex items-center justify-center p-2 sm:p-3 group-hover:border-[#13462E] transition-colors duration-150 ease-out"
        >
          {canPreorder ? (
            <span className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 rounded-sm text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
              PRE-ORDER
            </span>
          ) : product.is_bundle ? (
            <span className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-[#EBF3EA] text-[#13462E] border border-[#13462E]/30 rounded-sm text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider max-w-[55%] truncate">
              {product.bundle_label || 'PAKET'}
            </span>
          ) : null}

          {hasDiscount ? (
            <span className="absolute top-2 right-2 z-10 px-2 py-0.5 bg-[#C9A24D] text-[#191C1E] rounded-sm text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
              -{product.discount_percentage}%
            </span>
          ) : product.is_featured && !product.is_bundle ? (
            <span className="hidden sm:inline-block absolute top-2 right-2 z-10 px-2 py-0.5 bg-[#13462E] text-white rounded-sm text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
              EDISI MILAD
            </span>
          ) : null}

          {product.primary_image_url ? (
            <img
              src={product.primary_image_url}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-contain rounded-sm group-hover:scale-[1.03] transition-transform duration-250 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#5C5F60]">
              <img src="/icon_logo.png" alt={product.name} className="w-14 h-14 object-contain opacity-85" />
              <span className="font-heritage text-xs">Panyeppen Heritage</span>
            </div>
          )}

          {unavailable && (
            <div className="absolute inset-0 bg-[#191C1E]/55 flex items-center justify-center">
              <span className="px-3 py-1 rounded-sm bg-white text-[#191C1E] text-xs font-semibold uppercase tracking-wider">
                {isPreorderFull ? 'Kuota PO Penuh' : 'Stok Habis'}
              </span>
            </div>
          )}
        </Link>

        <header className="flex flex-col gap-0.5 sm:gap-1">
          <Link
            to={`/products/${product.slug}`}
            className="text-sm sm:text-base font-semibold text-[#191C1E] group-hover:text-[#13462E] transition-colors duration-150 ease-out line-clamp-2 sm:line-clamp-1 leading-snug"
          >
            {product.name}
          </Link>
          <p className="text-[11px] sm:text-[13px] text-[#5C5F60] line-clamp-1">
            {product.is_bundle && product.bundle_items_count > 0
              ? `Isi ${product.bundle_items_count} item`
              : (product.category?.name || 'Suvenir Resmi')}{' '}
            ·{' '}
            {canPreorder
              ? `Pre-Order${product.preorder_estimate ? ` · ${product.preorder_estimate}` : ''}`
              : isPreorderFull
                ? 'Kuota Pre-Order Penuh'
                : unavailable
                  ? 'Habis'
                  : `Stok ${product.available_stock}`}
          </p>
        </header>
      </div>

      <footer className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
          <span className="text-sm sm:text-base font-semibold text-[#13462E] tabular-nums">
            {formatRupiah(product.effective_price)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] sm:text-xs text-[#5C5F60]/70 line-through tabular-nums">
              {formatRupiah(product.price)}
            </span>
          )}
        </div>

        {product.has_variants ? (
          <Link
            to={`/products/${product.slug}`}
            className="px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-[11px] font-semibold text-[#191C1E] hover:border-[#13462E] hover:text-[#13462E] transition-colors uppercase tracking-wider shrink-0"
          >
            Varian
          </Link>
        ) : (
          <button
            type="button"
            disabled={unavailable}
            onClick={handleQuickAdd}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 rounded-sm bg-[#F4F5F7] text-[#13462E] border border-[#E5E7EB] hover:bg-[#13462E] hover:text-white hover:border-[#13462E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[11px] font-semibold shrink-0"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{canPreorder ? 'PO' : 'Beli'}</span>
          </button>
        )}
      </footer>
    </article>
  );
}
