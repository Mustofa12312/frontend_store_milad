import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Check, Clock, Download, MessageCircle, Package, Search, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PaymentInstructions } from '../components/checkout/PaymentInstructions';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStoreConfig } from '../hooks/useStoreQueries';
import { extractApiError } from '../services/api';
import { storeApi } from '../services/storeApi';
import { formatDateTimeWIB, formatRupiah } from '../utils/formatters';

function getSavedLastOrder() {
  try {
    const raw = sessionStorage.getItem('panyeppen_last_order');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.order?.order_number && parsed?.phone) {
      return { orderNumber: parsed.order.order_number, phone: parsed.phone };
    }
    return null;
  } catch {
    return null;
  }
}

function TrackingSearchForm({ initialOrder, initialPhone, loading, onSearch }) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      toast.error('Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout.');
      return;
    }
    onSearch(orderNumber.trim().toUpperCase(), phone.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
    >
      <div className="md:col-span-5">
        <label className="block text-xs font-semibold mb-1.5">Nomor Pesanan</label>
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Contoh: PNY-261229-A8F31"
          className="w-full rounded-sm border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm uppercase focus:outline-none focus:border-[#13462E]"
        />
      </div>
      <div className="md:col-span-5">
        <label className="block text-xs font-semibold mb-1.5">Nomor WhatsApp Checkout</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Contoh: 081234567890"
          className="w-full rounded-sm border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
        />
      </div>
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4] disabled:opacity-50"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? '...' : 'Lacak'}</span>
        </button>
      </div>
    </form>
  );
}

function OrderProgressStepper({ order }) {
  if (['CANCELLED', 'EXPIRED'].includes(order.order_status)) {
    return null;
  }

  const stepIndex = (() => {
    if (order.order_status === 'COMPLETED') return 4;
    if (['READY_FOR_PICKUP', 'SHIPPED'].includes(order.order_status)) return 3;
    if (order.order_status === 'PROCESSING') return 2;
    if (order.payment_status === 'PAID') return 2;
    return 1;
  })();

  const steps = [
    { label: 'Dibuat' },
    { label: 'Bayar' },
    { label: 'Diproses' },
    { label: order.fulfillment_method === 'pickup' ? 'Siap Diambil' : 'Dikirim' },
    { label: 'Selesai' },
  ];

  return (
    <div className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-4">
      <div className="grid grid-cols-5 gap-2">
        {steps.map((step, idx) => {
          const done = idx <= stepIndex && (idx < stepIndex || order.order_status === 'COMPLETED' || idx === 0);
          const current = idx === stepIndex && order.order_status !== 'COMPLETED';
          return (
            <div key={step.label} className="flex flex-col items-center text-center gap-1.5">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                  done
                    ? 'bg-[#13462E] text-white border-[#13462E]'
                    : current
                      ? 'bg-[#C9A24D] text-[#191C1E] border-[#C9A24D]'
                      : 'bg-white text-[#5C5F60] border-[#E5E7EB]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-[11px] leading-tight font-semibold ${
                  done || current ? 'text-[#13462E]' : 'text-[#5C5F60]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TrackingPage() {
  useDocumentTitle('Lacak Pesanan', 'Lacak status pesanan dan pembayaran Anda di Panyeppen Heritage.');
  const { data: config } = useStoreConfig();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryOrder = searchParams.get('order') || '';
  const queryPhone = searchParams.get('phone') || '';
  const [lastOrder] = useState(() => getSavedLastOrder());
  const trackingEnabled = config?.order_tracking_enabled !== false;

  const {
    data: order,
    isFetching: loading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['track-order', queryOrder, queryPhone],
    queryFn: async () => {
      try {
        return await storeApi.trackOrder(queryOrder, queryPhone);
      } catch (err) {
        toast.error(extractApiError(err, 'Pesanan tidak ditemukan atau nomor WhatsApp tidak cocok.'));
        throw err;
      }
    },
    enabled: Boolean(trackingEnabled && queryOrder && queryPhone),
    retry: false,
  });

  const handleSearch = (nextOrder, nextPhone) => {
    setSearchParams({ order: nextOrder, phone: nextPhone });
  };

  if (!trackingEnabled) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-[#937121] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">
            Fitur Lacak Pesanan Sedang Dinonaktifkan
          </h1>
          <p className="text-sm text-[#5C5F60]">
            Untuk sementara pengecekan status pesanan melalui halaman publik sedang dimatikan oleh panitia. Silakan hubungi WhatsApp Panitia untuk menanyakan status pesanan Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {config?.store_whatsapp && (
            <a
              href={`https://wa.me/${config.store_whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#13462E] text-white text-sm font-semibold hover:bg-[#191C1E]"
            >
              <MessageCircle className="w-4 h-4" /> Hubungi WhatsApp Panitia
            </a>
          )}
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold hover:bg-[#FFEFD4]"
          >
            Lihat Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="bg-[#ECEFF4] border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-6 lg:px-12 py-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-0.5 h-4 bg-[#13462E] inline-block" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#13462E]">Pelacakan Pesanan</span>
          </div>
          <h1 className="font-heritage text-3xl sm:text-4xl font-semibold text-[#13462E]">
            Lacak Status Pesanan Anda
          </h1>
          <p className="text-sm text-[#5C5F60] mt-2 max-w-2xl">
            Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout. Demi privasi, alamat pengiriman lengkap tidak ditampilkan di halaman publik.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 lg:px-12 py-10 space-y-6">
        <TrackingSearchForm
          key={`${queryOrder}:${queryPhone}`}
          initialOrder={queryOrder}
          initialPhone={queryPhone}
          loading={loading}
          onSearch={handleSearch}
        />

        {!queryOrder && !queryPhone && lastOrder && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EBF3EA]/60 border border-[#13462E]/20 rounded-sm px-4 py-3 text-xs">
            <span className="text-[#191C1E]">
              Anda baru saja membuat pesanan <strong className="font-mono text-[#13462E]">{lastOrder.orderNumber}</strong> di perangkat ini.
            </span>
            <button
              type="button"
              onClick={() => handleSearch(lastOrder.orderNumber, lastOrder.phone)}
              className="px-3 py-1.5 rounded-sm bg-[#13462E] text-white font-semibold hover:bg-[#191C1E] transition-colors"
            >
              Lacak Pesanan Ini
            </button>
          </div>
        )}

        {isError && queryOrder && queryPhone && (
          <div className="rounded-sm bg-rose-50 border border-rose-200 p-5 flex items-start gap-3 text-sm text-rose-900">
            <AlertCircle className="w-5 h-5 text-[#BA1A1A] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Pesanan Tidak Ditemukan</div>
              <p className="text-xs mt-1">
                {extractApiError(error, 'Pastikan nomor pesanan dan nomor WhatsApp sesuai dengan data saat checkout.')}
              </p>
            </div>
          </div>
        )}

        {order && (
          <div className="space-y-6">
            <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                <div>
                  <div className="text-xs text-[#5C5F60]">Nomor Pesanan</div>
                  <div className="font-mono text-xl font-semibold text-[#13462E] tabular-nums">{order.order_number}</div>
                  <div className="text-xs text-[#5C5F60] mt-1">
                    Tanggal: {formatDateTimeWIB(order.created_at)} · Pembeli: {order.customer_name}
                  </div>
                  {order.order_status === 'PENDING_PAYMENT' && ['UNPAID', 'REJECTED'].includes(order.payment_status) && order.expires_at && (
                    <div className="mt-2 inline-block text-xs text-[#937121] bg-[#FFEFD4] border border-[#C9A24D]/40 px-2.5 py-1 rounded-sm">
                      Selesaikan pembayaran sebelum: <strong>{formatDateTimeWIB(order.expires_at)}</strong>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.order_status} />
                  <PaymentStatusBadge status={order.payment_status} />
                  {order.is_preorder && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-sm border bg-[#FFEFD4] text-[#937121] border-[#C9A24D]/60 text-xs font-semibold uppercase">
                      Pre-Order
                    </span>
                  )}
                  <a
                    href={storeApi.getInvoiceUrl(order.order_number, queryPhone)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#E5E7EB] text-xs font-semibold text-[#191C1E] hover:border-[#13462E] hover:text-[#13462E] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Invoice PDF
                  </a>
                  {config?.store_whatsapp && (
                    <a
                      href={`https://wa.me/${config.store_whatsapp}?text=${encodeURIComponent(
                        `Assalamu'alaikum Panitia, saya ingin menanyakan pesanan ${order.order_number} a.n. ${order.customer_name}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#13462E] text-white text-xs font-semibold hover:bg-[#191C1E] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Hubungi WA
                    </a>
                  )}
                </div>
              </div>

              <OrderProgressStepper order={order} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] p-4 space-y-1">
                  <div className="text-xs font-semibold text-[#13462E] flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#C9A24D]" /> Status Pengambilan / Pengiriman
                  </div>
                  <div className="font-semibold text-[#191C1E]">{order.fulfillment_label}</div>
                  {order.fulfillment_method === 'pickup' && config?.pickup_location_info && (
                    <div className="text-xs text-[#5C5F60]">{config.pickup_location_info}</div>
                  )}
                  {order.is_preorder && (
                    <div className="text-xs text-[#937121] font-medium">
                      Pesanan Pre-Order{order.preorder_estimate ? ` · ${order.preorder_estimate}` : ''}
                    </div>
                  )}
                  {order.shipping_courier && (
                    <div className="text-xs text-[#5C5F60]">
                      Ekspedisi: <strong>{order.shipping_courier}</strong> — Resi: <strong>{order.tracking_number || '-'}</strong>
                    </div>
                  )}
                </div>

                <div className="rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] p-4 space-y-1">
                  <div className="text-xs font-semibold text-[#13462E]">Rincian Tagihan</div>
                  <div className="flex justify-between text-xs">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatRupiah(order.subtotal)}</span>
                  </div>
                  {order.discount_total > 0 && (
                    <div className="flex justify-between text-xs text-[#1E5037]">
                      <span>Diskon</span>
                      <span className="tabular-nums">- {formatRupiah(order.discount_total)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs">
                    <span>Ongkir</span>
                    <span className="tabular-nums">{formatRupiah(order.shipping_cost)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#13462E] pt-1 border-t border-[#E5E7EB]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatRupiah(order.grand_total)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-heritage text-lg font-semibold text-[#13462E] mb-2">Daftar Produk</h3>
                <div className="divide-y divide-[#E5E7EB]">
                  {(order.items || []).map((item) => {
                    const variantText = item.variant_snapshot
                      ? Object.entries(item.variant_snapshot)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(', ')
                      : '';
                    return (
                      <div key={item.id} className="py-2.5 flex justify-between text-sm">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-[#191C1E]">{item.product_name}</span>
                            {item.is_preorder && (
                              <span className="px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                                Pre-Order
                              </span>
                            )}
                            <span className="text-xs text-[#5C5F60] tabular-nums">({item.quantity}x)</span>
                          </div>
                          {variantText && <div className="text-xs text-[#5C5F60]">{variantText}</div>}
                          {item.is_preorder && item.preorder_estimate && (
                            <div className="text-[11px] text-[#937121]">{item.preorder_estimate}</div>
                          )}
                        </div>
                        <span className="font-semibold text-[#13462E] tabular-nums">{formatRupiah(item.subtotal)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-heritage text-lg font-semibold text-[#13462E] mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C9A24D]" /> Riwayat Perubahan Status
                </h3>
                <div className="space-y-3 border-l-2 border-[#C9A24D]/60 pl-4 ml-1">
                  {(order.status_histories || []).map((hist, idx) => (
                    <div key={idx} className="relative">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#13462E] absolute -left-[21px] top-1.5" />
                      <div className="text-xs font-semibold text-[#13462E]">{hist.status_label}</div>
                      <div className="text-xs text-[#5C5F60]">{hist.description}</div>
                      <div className="text-[11px] text-[#5C5F60]/80 mt-0.5">{formatDateTimeWIB(hist.created_at)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <PaymentInstructions
              order={order}
              phone={queryPhone}
              onProofUploaded={() => refetch()}
            />
          </div>
        )}
      </div>
    </div>
  );
}
