import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCartStore } from '../stores/useCartStore';
import { formatRupiah } from '../utils/formatters';

export function CartPage() {
  useDocumentTitle('Keranjang Belanja');

  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[#123B2A]/10 text-[#123B2A] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A]">
          Keranjang Belanja Anda Kosong
        </h1>
        <p className="text-sm text-[#252925]/70">
          Jelajahi suvenir resmi Milad 2 Abad Panyeppen dan tambahkan produk pilihan Anda.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#123B2A] text-white text-sm font-semibold hover:bg-[#1B513B]"
        >
          <span>Mulai Belanja</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="font-heritage text-3xl font-bold text-[#123B2A] mb-8">Keranjang Belanja</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.key}
              className="bg-white rounded-2xl border border-[#123B2A]/10 p-4 sm:p-5 flex gap-4 items-center shadow-xs"
            >
              <Link to={`/products/${item.slug}`} className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#F8F6EF] overflow-hidden shrink-0">
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.slug}`} className="font-heritage font-bold text-[#123B2A] hover:underline line-clamp-1">
                  {item.name}
                </Link>
                {item.variant_label && (
                  <p className="text-xs text-[#252925]/65 mt-0.5">{item.variant_label}</p>
                )}
                <p className="text-sm font-semibold text-[#123B2A] mt-1">{formatRupiah(item.price)}</p>

                <div className="flex items-center justify-between gap-4 mt-3">
                  <div className="inline-flex items-center rounded-lg border border-[#123B2A]/20">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="p-1.5 hover:bg-[#F8F6EF]"
                      aria-label="Kurangi"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="p-1.5 hover:bg-[#F8F6EF]"
                      aria-label="Tambah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[#123B2A]">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#123B2A]/15 p-6 space-y-5 sticky top-24 shadow-xs">
            <h2 className="font-heritage text-xl font-bold text-[#123B2A]">Ringkasan Belanja</h2>
            <div className="space-y-2 text-sm border-b border-[#123B2A]/10 pb-4">
              <div className="flex justify-between">
                <span className="text-[#252925]/70">Total Item</span>
                <span className="font-medium">{items.reduce((s, i) => s + i.quantity, 0)} pcs</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#123B2A]">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
            </div>
            <p className="text-xs text-[#252925]/65">
              Kode voucher &amp; metode pengambilan (Ambil di Lokasi atau Kirim Ekspedisi) dipilih di halaman checkout.
            </p>
            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#123B2A] text-white font-semibold text-sm hover:bg-[#1B513B] transition-colors"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
