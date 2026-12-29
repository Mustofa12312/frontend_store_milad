import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, MapPin, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStoreConfig } from '../hooks/useStoreQueries';
import { extractApiError } from '../services/api';
import { storeApi } from '../services/storeApi';
import { useCartStore } from '../stores/useCartStore';
import { formatRupiah, isValidWhatsApp } from '../utils/formatters';

const checkoutSchema = z
  .object({
    name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
    phone: z.string().refine((val) => isValidWhatsApp(val), {
      message: 'Nomor WhatsApp tidak valid (contoh: 081234567890)',
    }),
    email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
    fulfillment_method: z.enum(['pickup', 'shipping']),
    shipping_address: z.string().optional(),
    payment_method: z.enum(['bank_transfer', 'qris']),
    notes: z.string().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillment_method === 'shipping') {
      if (!data.shipping_address || data.shipping_address.trim().length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['shipping_address'],
          message: 'Alamat pengiriman lengkap wajib diisi jika memilih pengiriman.',
        });
      }
    }
  });

export function CheckoutPage() {
  useDocumentTitle('Checkout Tamu');
  const navigate = useNavigate();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const { data: config } = useStoreConfig();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      fulfillment_method: 'pickup',
      shipping_address: '',
      payment_method: 'bank_transfer',
      notes: '',
    },
  });

  const fulfillmentMethod = watch('fulfillment_method');
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountTotal = appliedCoupon ? Number(appliedCoupon.discount_amount) : 0;
  const shippingCost = fulfillmentMethod === 'shipping' ? Number(config?.shipping_flat_rate || 25000) : 0;
  const grandTotal = Math.max(0, subtotal - discountTotal + shippingCost);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-bold text-[#123B2A]">Tidak Ada Produk untuk Di-checkout</h1>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-xl bg-[#123B2A] text-white text-sm font-semibold">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setValidatingCoupon(true);
    try {
      const res = await storeApi.validateCoupon({ code, subtotal });
      setAppliedCoupon(res.data);
      toast.success(res.message || `Voucher ${code} diterapkan.`);
    } catch (err) {
      setAppliedCoupon(null);
      toast.error(extractApiError(err, 'Kode voucher tidak valid.'));
    } finally {
      setValidatingCoupon(false);
    }
  };

  const onSubmit = async (values) => {
    try {
      const payload = {
        customer: {
          name: values.name,
          phone: values.phone,
          email: values.email || null,
        },
        fulfillment_method: values.fulfillment_method,
        shipping_address: values.fulfillment_method === 'shipping' ? values.shipping_address : null,
        payment_method: values.payment_method,
        coupon_code: appliedCoupon?.code || null,
        notes: values.notes || null,
        items: items.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
      };

      const res = await storeApi.checkout(payload, idempotencyKey);
      const order = res.data.order;

      sessionStorage.setItem(
        'panyeppen_last_order',
        JSON.stringify({ order, phone: values.phone })
      );
      clearCart();
      toast.success('Pesanan berhasil dibuat!');
      navigate('/order-success', { state: { order, phone: values.phone } });
    } catch (err) {
      toast.error(extractApiError(err, 'Gagal memproses checkout.'));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Guest Checkout</span>
        <h1 className="font-heritage text-3xl font-bold text-[#123B2A] mt-1">
          Selesaikan Pesanan Tanpa Akun
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Identity */}
          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-5 sm:p-6 space-y-4 shadow-xs">
            <h2 className="font-heritage text-xl font-bold text-[#123B2A]">Data Pembeli</h2>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Nama Lengkap *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Nama lengkap penerima"
                className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nomor WhatsApp *</label>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
                />
                {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Email (Opsional)</label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="email@contoh.com"
                  className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
                />
                {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
              </div>
            </div>
          </div>

          {/* Fulfillment */}
          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-5 sm:p-6 space-y-4 shadow-xs">
            <h2 className="font-heritage text-xl font-bold text-[#123B2A]">Metode Pengambilan</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`rounded-xl border-2 p-4 cursor-pointer flex items-start gap-3 transition-all ${
                  fulfillmentMethod === 'pickup' ? 'border-[#123B2A] bg-[#F8F6EF]' : 'border-[#123B2A]/15'
                }`}
              >
                <input type="radio" value="pickup" {...register('fulfillment_method')} className="mt-1 accent-[#123B2A]" />
                <div>
                  <div className="font-semibold text-sm text-[#123B2A] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C5A15B]" /> Ambil di Lokasi
                  </div>
                  <p className="text-xs text-[#252925]/70 mt-1">
                    {config?.pickup_location_info || 'Stand Resmi PP. Panyeppen (Gratis Ongkir)'}
                  </p>
                </div>
              </label>

              <label
                className={`rounded-xl border-2 p-4 cursor-pointer flex items-start gap-3 transition-all ${
                  fulfillmentMethod === 'shipping' ? 'border-[#123B2A] bg-[#F8F6EF]' : 'border-[#123B2A]/15'
                }`}
              >
                <input type="radio" value="shipping" {...register('fulfillment_method')} className="mt-1 accent-[#123B2A]" />
                <div>
                  <div className="font-semibold text-sm text-[#123B2A] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#C5A15B]" /> Kirim Ekspedisi
                  </div>
                  <p className="text-xs text-[#252925]/70 mt-1">
                    Tarif flat {formatRupiah(config?.shipping_flat_rate || 25000)} ke seluruh Indonesia
                  </p>
                </div>
              </label>
            </div>

            {fulfillmentMethod === 'shipping' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">Alamat Pengiriman Lengkap *</label>
                <textarea
                  rows={3}
                  {...register('shipping_address')}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota/kabupaten, provinsi, kode pos"
                  className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
                />
                {errors.shipping_address && (
                  <p className="text-xs text-rose-600 mt-1">{errors.shipping_address.message}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Catatan Pesanan (Opsional)</label>
              <input
                type="text"
                {...register('notes')}
                placeholder="Catatan untuk panitia..."
                className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-5 sm:p-6 space-y-4 shadow-xs">
            <h2 className="font-heritage text-xl font-bold text-[#123B2A]">Metode Pembayaran</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="rounded-xl border border-[#123B2A]/20 p-4 cursor-pointer flex items-center gap-3">
                <input type="radio" value="bank_transfer" {...register('payment_method')} className="accent-[#123B2A]" />
                <div>
                  <div className="font-semibold text-sm text-[#123B2A]">Transfer Bank Manual</div>
                  <div className="text-xs text-[#252925]/65">BSI / Bank Mandiri Panitia</div>
                </div>
              </label>
              <label className="rounded-xl border border-[#123B2A]/20 p-4 cursor-pointer flex items-center gap-3">
                <input type="radio" value="qris" {...register('payment_method')} className="accent-[#123B2A]" />
                <div>
                  <div className="font-semibold text-sm text-[#123B2A]">QRIS Manual</div>
                  <div className="text-xs text-[#252925]/65">Scan QRIS &amp; unggah bukti</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-[#123B2A]/15 p-6 space-y-5 sticky top-24 shadow-xs">
            <h2 className="font-heritage text-xl font-bold text-[#123B2A]">Ringkasan Pesanan</h2>

            <div className="divide-y divide-[#123B2A]/10 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <div className="font-medium text-[#252925]">{item.name}</div>
                    {item.variant_label && <div className="text-xs text-[#252925]/60">{item.variant_label}</div>}
                    <div className="text-xs text-[#252925]/60">{item.quantity} × {formatRupiah(item.price)}</div>
                  </div>
                  <div className="font-semibold text-[#123B2A] shrink-0">
                    {formatRupiah(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-2 border-t border-[#123B2A]/10">
              <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#C5A15B]" /> Kode Voucher
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Contoh: MILAD2ABAD"
                  className="flex-1 rounded-xl border border-[#123B2A]/20 px-3 py-2 text-sm uppercase focus:outline-none focus:border-[#123B2A]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="px-4 py-2 rounded-xl bg-[#F8F6EF] border border-[#123B2A]/25 text-xs font-semibold text-[#123B2A] hover:bg-[#123B2A] hover:text-white transition-colors"
                >
                  {validatingCoupon ? '...' : 'Terapkan'}
                </button>
              </div>
              {appliedCoupon && (
                <p className="text-xs text-emerald-700 mt-1.5 font-medium">
                  Voucher {appliedCoupon.code} aktif — hemat {formatRupiah(appliedCoupon.discount_amount)}
                </p>
              )}
            </div>

            <div className="space-y-2 text-sm border-t border-[#123B2A]/10 pt-4">
              <div className="flex justify-between">
                <span className="text-[#252925]/70">Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon Voucher</span>
                  <span>- {formatRupiah(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#252925]/70">Ongkos Kirim</span>
                <span>{shippingCost > 0 ? formatRupiah(shippingCost) : 'Gratis'}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#123B2A] border-t border-[#123B2A]/10 pt-3">
                <span>Total Tagihan</span>
                <span>{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#123B2A] text-[#F8F6EF] font-semibold text-sm hover:bg-[#1B513B] disabled:opacity-50 transition-colors"
            >
              <Lock className="w-4 h-4 text-[#C5A15B]" />
              <span>{isSubmitting ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#252925]/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#123B2A]" />
              <span>Harga &amp; ketersediaan stok diverifikasi otomatis oleh server.</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
