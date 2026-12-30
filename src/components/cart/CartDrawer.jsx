import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStoreConfig } from '../../hooks/useStoreQueries';
import { useCartStore } from '../../stores/useCartStore';
import { formatRupiah } from '../../utils/formatters';

export function CartDrawer({ open, onClose }) {
  const { data: config } = useStoreConfig();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
      <button
        type="button"
        aria-label="Tutup keranjang"
        onClick={onClose}
        className="fixed inset-0 bg-[#191C1E]/45 transition-opacity"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E5E7EB] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#13462E]" />
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">
              Keranjang ({totalQty})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-sm border border-[#E5E7EB] text-[#5C5F60] hover:text-[#191C1E] hover:border-[#13462E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E7EB]">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-[#13462E] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-sm text-[#191C1E]">Keranjang Anda masih kosong</p>
                <p className="text-xs text-[#5C5F60]">Pilih suvenir resmi Milad 2 Abad terlebih dahulu.</p>
              </div>
              <Link
                to="/products"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="py-4 flex gap-3.5 items-start">
                <Link
                  to={`/products/${item.slug}`}
                  onClick={onClose}
                  className="w-16 h-16 rounded-sm bg-[#F6F6F6] border border-[#E5E7EB] p-1 overflow-hidden shrink-0 flex items-center justify-center"
                >
                  {item.image_url && (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-contain" />
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={onClose}
                      className="text-sm font-semibold text-[#191C1E] hover:text-[#13462E] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Hapus ${item.name}`}
                      className="text-[#5C5F60] hover:text-[#BA1A1A] p-0.5 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {item.is_preorder && (
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                      Pre-Order
                    </span>
                  )}
                  {item.variant_label && (
                    <p className="text-xs text-[#5C5F60] mt-0.5">{item.variant_label}</p>
                  )}

                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center rounded-sm border border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-2 hover:bg-[#F4F5F7]"
                        aria-label="Kurangi"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-2 hover:bg-[#F4F5F7]"
                        aria-label="Tambah"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#13462E] tabular-nums">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] bg-[#F4F5F7] border-t border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#5C5F60]">Subtotal ({totalQty} item)</span>
              <span className="text-lg font-semibold text-[#13462E] tabular-nums">{formatRupiah(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={onClose}
                className="inline-flex items-center justify-center py-2.5 px-4 rounded-sm bg-white border border-[#E5E7EB] text-[#191C1E] text-xs font-semibold hover:border-[#13462E] hover:text-[#13462E]"
              >
                Lihat Keranjang
              </Link>
              <Link
                to="/checkout"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-xs font-semibold hover:bg-[#FFEFD4]"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {config?.whatsapp_checkout_enabled !== false && (
              <Link
                to="/checkout?via=whatsapp"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-sm bg-[#13462E] border border-[#13462E] text-white text-xs font-semibold hover:bg-[#191C1E] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Beli Lewat WhatsApp</span>
              </Link>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
