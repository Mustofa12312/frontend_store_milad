import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useCartStore } from '../../stores/useCartStore';
import { formatRupiah } from '../../utils/formatters';

export function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);
  const outOfStock = Number(product.available_stock) <= 0;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (product.has_variants) {
      toast.info('Silakan pilih varian produk terlebih dahulu.');
      return;
    }
    const res = addItem(product, null, 1);
    if (res.ok) {
      toast.success(`${product.name} ditambahkan ke keranjang.`);
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#123B2A]/10 overflow-hidden shadow-xs hover:shadow-md hover:border-[#C5A15B]/60 transition-all flex flex-col">
      <Link to={`/products/${product.slug}`} className="relative aspect-square bg-[#F8F6EF] overflow-hidden block">
        {product.primary_image_url ? (
          <img
            src={product.primary_image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#123B2A]/40 font-heritage">
            Panyeppen Heritage
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#C5A15B] text-[#123B2A] text-[11px] font-bold shadow-xs">
              Hemat {product.discount_percentage}%
            </span>
          )}
          {product.is_featured && (
            <span className="px-2.5 py-1 rounded-full bg-[#123B2A] text-[#F8F6EF] text-[10px] font-semibold tracking-wider uppercase">
              Unggulan
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 bg-[#252925]/55 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-[#252925] text-xs font-semibold">
              Stok Habis
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {product.category?.name && (
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#1B513B]/80 mb-1">
              {product.category.name}
            </p>
          )}
          <Link
            to={`/products/${product.slug}`}
            className="font-heritage font-semibold text-[#252925] group-hover:text-[#123B2A] line-clamp-2 text-sm sm:text-base leading-snug"
          >
            {product.name}
          </Link>
        </div>

        <div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base sm:text-lg font-bold text-[#123B2A]">
              {formatRupiah(product.effective_price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#252925]/45 line-through">
                {formatRupiah(product.price)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#252925]/60">
              {outOfStock ? 'Habis' : `Stok: ${product.available_stock}`} • Terjual {product.sold_count}
            </span>

            {product.has_variants ? (
              <Link
                to={`/products/${product.slug}`}
                className="px-3 py-1.5 rounded-lg bg-[#F8F6EF] border border-[#123B2A]/20 text-[#123B2A] text-xs font-semibold hover:bg-[#123B2A] hover:text-white transition-colors"
              >
                Pilih Varian
              </Link>
            ) : (
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleQuickAdd}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#123B2A] text-[#F8F6EF] text-xs font-semibold hover:bg-[#1B513B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
