import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const getItemKey = (productId, variantId) => `${productId}:${variantId || 0}`;

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, variant = null, quantity = 1) => {
        const availableStock = variant ? Number(variant.available_stock) : Number(product.available_stock);
        if (availableStock <= 0) return { ok: false, message: 'Stok produk sedang habis.' };

        const unitPrice = variant
          ? Number(variant.effective_price)
          : Number(product.effective_price ?? product.discount_price ?? product.price);

        const key = getItemKey(product.id, variant?.id);
        const existing = get().items.find((i) => i.key === key);
        const nextQty = Math.min(availableStock, (existing?.quantity || 0) + quantity);

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.key === key
                ? { ...item, quantity: nextQty, price: unitPrice, available_stock: availableStock }
                : item
            ),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                key,
                product_id: product.id,
                variant_id: variant?.id || null,
                slug: product.slug,
                name: product.name,
                variant_label: variant ? `${variant.variant_name}: ${variant.variant_value}` : null,
                sku: variant?.sku || product.sku,
                image_url: product.primary_image_url,
                price: unitPrice,
                available_stock: availableStock,
                quantity: nextQty,
              },
            ],
          });
        }

        return { ok: true };
      },

      updateQuantity: (key, quantity) => {
        const target = get().items.find((i) => i.key === key);
        if (!target) return;
        const clamped = Math.max(1, Math.min(target.available_stock || 99, Number(quantity) || 1));
        set({
          items: get().items.map((item) => (item.key === key ? { ...item, quantity: clamped } : item)),
        });
      },

      removeItem: (key) => {
        set({ items: get().items.filter((item) => item.key !== key) });
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      subtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'panyeppen-heritage-cart',
    }
  )
);
