import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const getItemKey = (productId, variantId) => `${productId}:${variantId || 0}`;

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, variant = null, quantity = 1) => {
        const availableStock = variant ? Number(variant.available_stock) : Number(product.available_stock);
        const isPreorderActive = Boolean(
          product.is_preorder &&
            ((product.preorder_mode || 'always') === 'always' || availableStock <= 0)
        );
        const canPreorder = isPreorderActive && Boolean(variant ? (variant.can_preorder ?? product.can_preorder) : product.can_preorder);

        if (isPreorderActive && !canPreorder) {
          return { ok: false, message: 'Kuota Pre-Order produk ini sudah penuh.' };
        }

        if (!isPreorderActive && availableStock <= 0) {
          return { ok: false, message: 'Stok produk sedang habis.' };
        }

        const isPreorder = isPreorderActive && canPreorder;
        const preorderRemaining =
          product.preorder_remaining !== null && product.preorder_remaining !== undefined
            ? Number(product.preorder_remaining)
            : 99;
        const maxQty = isPreorder ? preorderRemaining : availableStock;

        if (maxQty <= 0) {
          return { ok: false, message: 'Kuota Pre-Order produk ini sudah penuh.' };
        }

        const unitPrice = variant
          ? Number(variant.effective_price)
          : Number(product.effective_price ?? product.discount_price ?? product.price);

        const key = getItemKey(product.id, variant?.id);
        const existing = get().items.find((i) => i.key === key);

        if (isPreorder && product.preorder_remaining !== null && product.preorder_remaining !== undefined) {
          const otherVariantsQty = get()
            .items.filter((i) => i.product_id === product.id && i.key !== key && i.is_preorder)
            .reduce((sum, i) => sum + i.quantity, 0);
          const remainingForThisItem = Math.max(0, maxQty - otherVariantsQty);
          if ((existing?.quantity || 0) + quantity > remainingForThisItem) {
            return {
              ok: false,
              message: `Kuota Pre-Order ${product.name} tersisa ${remainingForThisItem} pcs.`,
            };
          }
        }

        const nextQty = Math.min(maxQty, (existing?.quantity || 0) + quantity);

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.key === key
                ? {
                    ...item,
                    quantity: nextQty,
                    price: unitPrice,
                    available_stock: availableStock,
                    max_quantity: maxQty,
                    is_preorder: isPreorder,
                    preorder_estimate: isPreorder ? (product.preorder_estimate || null) : null,
                  }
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
                max_quantity: maxQty,
                is_preorder: isPreorder,
                preorder_estimate: isPreorder ? (product.preorder_estimate || null) : null,
                quantity: nextQty,
              },
            ],
          });
        }

        return { ok: true, isPreorder };
      },

      updateQuantity: (key, quantity) => {
        const target = get().items.find((i) => i.key === key);
        if (!target) return;
        const limit = target.max_quantity ?? target.available_stock ?? 99;
        const clamped = Math.max(1, Math.min(limit, Number(quantity) || 1));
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
