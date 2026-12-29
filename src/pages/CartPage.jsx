import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStoreConfig } from '../hooks/useStoreQueries';
import { useCartStore } from '../stores/useCartStore';
import { formatRupiah } from '../utils/formatters';

export function CartPage() {
  useDocumentTitle('Keranjang Belanja');
  const { data: config } = useStoreConfig();

  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-[#13462E] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">
          Keranjang Belanja Anda Kosong
        </h1>
        <p className="text-sm text-[#5C5F60]">
          Jelajahi suvenir resmi Milad 2 Abad Panyeppen dan tambahkan produk pilihan Anda.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold hover:bg-[#FFEFD4]"
        >
          <span>Mulai Belanja</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-10">
      <div className="border-b border-[#E5E7EB] pb-4 mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#5C5F60]">Ringkasan Pilihan</span>
        <h1 className="font-heritage text-3xl font-semibold text-[#13462E] mt-1">Keranjang Belanja</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.key}
              className="bg-white rounded-sm border border-[#E5E7EB] p-4 sm:p-5 flex gap-4 items-center"
            >
              <Link to={`/products/${item.slug}`} className="w-20 h-20 sm:w-24 sm:h-24 rounded-sm bg-[#F6F6F6] border border-[#E5E7EB] p-1 overflow-hidden shrink-0">
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover rounded-sm" />
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link to={`/products/${item.slug}`} className="font-semibold text-[#191C1E] hover:text-[#13462E] line-clamp-1">
                    {item.name}
                  </Link>
                  {item.is_preorder && (
                    <span className="px-2 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase tracking-wider">
                      Pre-Order
                    </span>
                  )}
                </div>
                {item.variant_label && (
                  <p className="text-xs text-[#5C5F60] mt-0.5">{item.variant_label}</p>
                )}
                {item.is_preorder && item.preorder_estimate && (
                  <p className="text-[11px] text-[#937121] mt-0.5">{item.preorder_estimate}</p>
                )}
                <p className="text-sm font-semibold text-[#13462E] mt-1 tabular-nums">{formatRupiah(item.price)}</p>

                <div className="flex items-center justify-between gap-4 mt-3">
                  <div className="inline-flex items-center rounded-sm border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="p-1.5 hover:bg-[#F4F5F7]"
                      aria-label="Kurangi"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="p-1.5 hover:bg-[#F4F5F7]"
                      aria-label="Tambah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm text-[#13462E] tabular-nums">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="p-1.5 text-[#BA1A1A] hover:bg-rose-50 rounded-sm"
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
          <div className="bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] p-6 space-y-5 sticky top-24">
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Ringkasan Belanja</h2>
            <div className="space-y-2 text-sm border-b border-[#E5E7EB] pb-4">
              <div className="flex justify-between">
                <span className="text-[#5C5F60]">Total Item</span>
                <span className="font-semibold tabular-nums">{items.reduce((s, i) => s + i.quantity, 0)} pcs</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#13462E]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
            </div>
            <p className="text-xs text-[#5C5F60]">
              Kode voucher &amp; metode pengambilan (Ambil di Lokasi atau Kirim Ekspedisi) dipilih di halaman checkout.
            </p>
            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4] transition-colors"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {config?.whatsapp_checkout_enabled !== false && (
              <Link
                to="/checkout?via=whatsapp"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-sm bg-[#13462E] border border-[#13462E] text-white font-semibold text-sm hover:bg-[#191C1E] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Beli Lewat WhatsApp</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
