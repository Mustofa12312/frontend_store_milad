import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, MapPin, MessageCircle, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStoreConfig } from '../hooks/useStoreQueries';
import { extractApiError } from '../services/api';
import { storeApi } from '../services/storeApi';
import { useCartStore } from '../stores/useCartStore';
import { buildOrderWhatsAppUrl, formatRupiah, isValidWhatsApp } from '../utils/formatters';

const checkoutSchema = z
  .object({
    name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
    phone: z.string().refine((val) => isValidWhatsApp(val), {
      message: 'Nomor WhatsApp tidak valid (contoh: 081234567890)',
    }),
    email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
    fulfillment_method: z.enum(['pickup', 'shipping']),
    shipping_address: z.string().optional(),
    payment_method: z.enum(['bank_transfer', 'qris', 'whatsapp']),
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
  const [searchParams] = useSearchParams();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const { data: config } = useStoreConfig();
  const whatsappEnabled = config?.whatsapp_checkout_enabled !== false;
  const qrisEnabled = Boolean(config?.qris_enabled);
  const preferWhatsapp = searchParams.get('via') === 'whatsapp' && whatsappEnabled;

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      fulfillment_method: 'pickup',
      shipping_address: '',
      payment_method: preferWhatsapp ? 'whatsapp' : 'bank_transfer',
      notes: '',
    },
  });

  const fulfillmentMethod = useWatch({ control, name: 'fulfillment_method' });
  const selectedPaymentMethod = useWatch({ control, name: 'payment_method' });
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountTotal = appliedCoupon ? Number(appliedCoupon.discount_amount) : 0;
  const flatRate = Number(config?.shipping_flat_rate ?? 0);
  const shippingCost = fulfillmentMethod === 'shipping' ? flatRate : 0;
  const grandTotal = Math.max(0, subtotal - discountTotal + shippingCost);
  const hasStoreWhatsapp = Boolean(config?.store_whatsapp && String(config.store_whatsapp).trim() !== '');

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-semibold text-[#13462E]">Tidak Ada Produk untuk Di-checkout</h1>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold">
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
        payment_method:
          (values.payment_method === 'whatsapp' && !whatsappEnabled) ||
          (values.payment_method === 'qris' && !qrisEnabled)
            ? 'bank_transfer'
            : values.payment_method,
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
      const waUrl =
        payload.payment_method === 'whatsapp'
          ? buildOrderWhatsAppUrl(config?.store_whatsapp, order, {
              shippingAddress: values.shipping_address,
              customerPhone: values.phone,
              notes: values.notes,
            })
          : '';

      sessionStorage.setItem(
        'panyeppen_last_order',
        JSON.stringify({ order, phone: values.phone, waUrl })
      );
      clearCart();
      toast.success(
        waUrl ? 'Pesanan dibuat! Membuka aplikasi WhatsApp...' : 'Pesanan berhasil dibuat!'
      );
      navigate('/order-success', { state: { order, phone: values.phone, waUrl } });
      if (waUrl) {
        setTimeout(() => {
          window.location.assign(waUrl);
        }, 120);
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Gagal memproses checkout.'));
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10 pb-28 md:pb-10">
      <div className="border-b border-[#E5E7EB] pb-4 mb-6 sm:mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#13462E]">Guest Checkout</span>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E] mt-1">
          Selesaikan Pesanan Tanpa Akun
        </h1>
      </div>

      {preferWhatsapp && (
        <div className="mb-6 rounded-sm bg-[#EBF3EA] border border-[#13462E]/25 px-4 py-3 text-xs text-[#13462E] flex items-start gap-2.5">
          <MessageCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Lengkapi data di bawah ini (nama, nomor WhatsApp, dan metode pengambilan), lalu klik <strong>Lanjut Beli via WhatsApp</strong> untuk langsung masuk ke aplikasi WhatsApp Panitia beserta total tagihan resmi.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Data Pembeli</h2>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Nama Lengkap *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="Nama lengkap penerima"
                className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
              />
              {errors.name && <p className="text-xs text-[#BA1A1A] mt-1">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nomor WhatsApp *</label>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="081234567890"
                  className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
                />
                {errors.phone && <p className="text-xs text-[#BA1A1A] mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Email (Opsional)</label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="email@contoh.com"
                  className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
                />
                {errors.email && <p className="text-xs text-[#BA1A1A] mt-1">{errors.email.message}</p>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Metode Pengambilan</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`rounded-sm border p-4 cursor-pointer flex items-start gap-3 transition-all ${
                  fulfillmentMethod === 'pickup' ? 'border-[#13462E] bg-[#EBF3EA]/40' : 'border-[#E5E7EB]'
                }`}
              >
                <input type="radio" value="pickup" {...register('fulfillment_method')} className="mt-1 accent-[#13462E]" />
                <div>
                  <div className="font-semibold text-sm text-[#13462E] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C9A24D]" /> Ambil di Lokasi
                  </div>
                  <p className="text-xs text-[#5C5F60] mt-1">
                    {config?.pickup_location_info || 'Stand Resmi PP. Panyeppen (Gratis Ongkir)'}
                  </p>
                </div>
              </label>

              <label
                className={`rounded-sm border p-4 cursor-pointer flex items-start gap-3 transition-all ${
                  fulfillmentMethod === 'shipping' ? 'border-[#13462E] bg-[#EBF3EA]/40' : 'border-[#E5E7EB]'
                }`}
              >
                <input type="radio" value="shipping" {...register('fulfillment_method')} className="mt-1 accent-[#13462E]" />
                <div>
                  <div className="font-semibold text-sm text-[#13462E] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#C9A24D]" /> Kirim Ekspedisi
                  </div>
                  <p className="text-xs text-[#5C5F60] mt-1 tabular-nums">
                    {flatRate > 0 ? `Tarif flat ${formatRupiah(flatRate)} ke seluruh Indonesia` : 'Gratis ongkos kirim ekspedisi'}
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
                  className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
                />
                {errors.shipping_address && (
                  <p className="text-xs text-[#BA1A1A] mt-1">{errors.shipping_address.message}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Catatan Pesanan (Opsional)</label>
              <input
                type="text"
                {...register('notes')}
                placeholder="Catatan untuk panitia..."
                className="w-full rounded-sm border border-[#E5E7EB] px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
              />
            </div>
          </div>

          <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-4">
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Metode Pembayaran &amp; Pemesanan</h2>
            <div className={`grid grid-cols-1 ${whatsappEnabled && qrisEnabled ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
              <label
                className={`rounded-sm border p-4 cursor-pointer flex items-start gap-3 transition-all ${
                  selectedPaymentMethod === 'bank_transfer' ? 'border-[#13462E] bg-[#EBF3EA]/40' : 'border-[#E5E7EB]'
                }`}
              >
                <input type="radio" value="bank_transfer" {...register('payment_method')} className="mt-1 accent-[#13462E]" />
                <div>
                  <div className="font-semibold text-sm text-[#13462E]">Transfer Bank Manual</div>
                  <div className="text-xs text-[#5C5F60]">
                    {(config?.bank_accounts || []).map((b) => b.bank_name).filter(Boolean).join(' / ') || 'Transfer rekening panitia'}
                  </div>
                </div>
              </label>
              {qrisEnabled && (
                <label
                  className={`rounded-sm border p-4 cursor-pointer flex items-start gap-3 transition-all ${
                    selectedPaymentMethod === 'qris' ? 'border-[#13462E] bg-[#EBF3EA]/40' : 'border-[#E5E7EB]'
                  }`}
                >
                  <input type="radio" value="qris" {...register('payment_method')} className="mt-1 accent-[#13462E]" />
                  <div>
                    <div className="font-semibold text-sm text-[#13462E]">QRIS</div>
                    <div className="text-xs text-[#5C5F60]">{config?.qris_dynamic ? 'Nominal otomatis sesuai total' : 'Scan QRIS & unggah bukti'}</div>
                  </div>
                </label>
              )}
              {whatsappEnabled && (
                <label
                  className={`rounded-sm border p-4 cursor-pointer flex items-start gap-3 transition-all ${
                    selectedPaymentMethod === 'whatsapp' ? 'border-[#13462E] bg-[#EBF3EA]/50' : 'border-[#E5E7EB]'
                  }`}
                >
                  <input type="radio" value="whatsapp" {...register('payment_method')} className="mt-1 accent-[#13462E]" />
                  <div>
                    <div className="font-semibold text-sm text-[#13462E] flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-[#1E5037]" /> Beli via WhatsApp
                    </div>
                    <div className="text-xs text-[#5C5F60]">Order tercatat &amp; langsung chat panitia</div>
                  </div>
                </label>
              )}
            </div>
            {selectedPaymentMethod === 'whatsapp' && !hasStoreWhatsapp && (
              <div className="rounded-sm bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                Nomor WhatsApp admin belum diatur di Pengaturan Toko. Pesanan tetap tersimpan di sistem, namun redirect ke aplikasi WhatsApp belum aktif sampai admin mengisi nomor WhatsApp toko.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] p-6 space-y-5 sticky top-24">
            <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Ringkasan Pesanan</h2>

            <div className="divide-y divide-[#E5E7EB] max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex justify-between gap-3 text-sm">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[#191C1E]">{item.name}</span>
                      {item.is_preorder && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                          Pre-Order
                        </span>
                      )}
                    </div>
                    {item.variant_label && <div className="text-xs text-[#5C5F60]">{item.variant_label}</div>}
                    {item.is_preorder && item.preorder_estimate && (
                      <div className="text-[11px] text-[#937121]">{item.preorder_estimate}</div>
                    )}
                    <div className="text-xs text-[#5C5F60] tabular-nums">{item.quantity} × {formatRupiah(item.price)}</div>
                  </div>
                  <div className="font-semibold text-[#13462E] shrink-0 tabular-nums">
                    {formatRupiah(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E5E7EB]">
              <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#13462E]" /> Kode Voucher
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                  placeholder="Contoh: MILAD2ABAD"
                  className="flex-1 rounded-sm border border-[#E5E7EB] bg-white px-3 py-2 text-sm uppercase focus:outline-none focus:border-[#13462E]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="px-4 py-2 rounded-sm bg-white border border-[#E5E7EB] text-xs font-semibold text-[#191C1E] hover:border-[#13462E] hover:text-[#13462E] transition-colors"
                >
                  {validatingCoupon ? '...' : 'Terapkan'}
                </button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between gap-2 text-xs text-[#1E5037] mt-1.5 font-semibold tabular-nums">
                  <span>Voucher {appliedCoupon.code} aktif — hemat {formatRupiah(appliedCoupon.discount_amount)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    className="text-[#BA1A1A] hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm border-t border-[#E5E7EB] pt-4">
              <div className="flex justify-between">
                <span className="text-[#5C5F60]">Subtotal</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-[#1E5037]">
                  <span>Diskon Voucher</span>
                  <span className="tabular-nums">- {formatRupiah(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C5F60]">Ongkos Kirim</span>
                <span className="tabular-nums">{shippingCost > 0 ? formatRupiah(shippingCost) : 'Gratis'}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-[#13462E] border-t border-[#E5E7EB] pt-3">
                <span>Total Tagihan</span>
                <span className="tabular-nums">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-sm border font-semibold text-sm disabled:opacity-50 transition-colors ${
                selectedPaymentMethod === 'whatsapp' && whatsappEnabled
                  ? 'bg-[#13462E] border-[#13462E] text-white hover:bg-[#191C1E]'
                  : 'bg-[#C9A24D] border-[#C9A24D] text-[#191C1E] hover:bg-[#FFEFD4]'
              }`}
            >
              {selectedPaymentMethod === 'whatsapp' && whatsappEnabled ? (
                <>
                  <MessageCircle className="w-4 h-4" />
                  <span>{isSubmitting ? 'Membuat Pesanan...' : 'Lanjut Beli via WhatsApp'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{isSubmitting ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C5F60]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#13462E]" />
              <span>Harga &amp; ketersediaan stok diverifikasi otomatis oleh server.</span>
            </div>
          </div>
        </div>

        {/* Sticky Mobile Checkout Bar */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(19,70,46,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5C5F60]">Total Tagihan</div>
              <div className="text-base font-bold text-[#13462E] tabular-nums">{formatRupiah(grandTotal)}</div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex items-center justify-center gap-2 px-5 h-11 rounded-sm border font-semibold text-xs disabled:opacity-50 shrink-0 ${
                selectedPaymentMethod === 'whatsapp' && whatsappEnabled
                  ? 'bg-[#13462E] border-[#13462E] text-white'
                  : 'bg-[#C9A24D] border-[#C9A24D] text-[#191C1E]'
              }`}
            >
              {selectedPaymentMethod === 'whatsapp' && whatsappEnabled ? (
                <>
                  <MessageCircle className="w-4 h-4" />
                  <span>{isSubmitting ? 'Memproses...' : 'Buka WhatsApp'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{isSubmitting ? 'Memproses...' : 'Buat Pesanan'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
