import { useQuery } from '@tanstack/react-query';
import { Clock, Download, Package, Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PaymentInstructions } from '../components/checkout/PaymentInstructions';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { extractApiError } from '../services/api';
import { storeApi } from '../services/storeApi';
import { formatDateTimeWIB, formatRupiah } from '../utils/formatters';

export function TrackingPage() {
  useDocumentTitle('Lacak Pesanan', 'Lacak status pesanan dan pembayaran Anda di Panyeppen Heritage Store.');
  const [searchParams, setSearchParams] = useSearchParams();

  const queryOrder = searchParams.get('order') || '';
  const queryPhone = searchParams.get('phone') || '';

  const [orderNumber, setOrderNumber] = useState(queryOrder);
  const [phone, setPhone] = useState(queryPhone);

  const {
    data: order,
    isFetching: loading,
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
    enabled: Boolean(queryOrder && queryPhone),
    retry: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      toast.error('Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout.');
      return;
    }
    setSearchParams({
      order: orderNumber.trim().toUpperCase(),
      phone: phone.trim(),
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A15B]">Pelacakan Pesanan</span>
        <h1 className="font-heritage text-3xl sm:text-4xl font-bold text-[#123B2A]">
          Lacak Status Pesanan Anda
        </h1>
        <p className="text-sm text-[#252925]/70">
          Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout. Demi privasi, alamat pengiriman lengkap tidak ditampilkan di halaman publik.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#123B2A]/15 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end shadow-xs"
      >
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold mb-1.5">Nomor Pesanan</label>
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Contoh: PNY-261229-A8F31"
            className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm uppercase focus:outline-none focus:border-[#123B2A]"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold mb-1.5">Nomor WhatsApp Checkout</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contoh: 081234567890"
            className="w-full rounded-xl border border-[#123B2A]/20 px-4 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#123B2A] text-white font-semibold text-sm hover:bg-[#1B513B] disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : 'Lacak'}</span>
          </button>
        </div>
      </form>

      {order && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#123B2A]/15 p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#123B2A]/10 pb-4">
              <div>
                <div className="text-xs text-[#252925]/60">Nomor Pesanan</div>
                <div className="font-mono text-xl font-bold text-[#123B2A]">{order.order_number}</div>
                <div className="text-xs text-[#252925]/65 mt-1">
                  Tanggal: {formatDateTimeWIB(order.created_at)} • Pembeli: {order.customer_name}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={order.order_status} />
                <PaymentStatusBadge status={order.payment_status} />
                <a
                  href={storeApi.getInvoiceUrl(order.order_number, queryPhone)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F6EF] border border-[#123B2A]/20 text-xs font-semibold text-[#123B2A] hover:bg-[#123B2A] hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Invoice PDF
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#F8F6EF] p-4 space-y-1">
                <div className="text-xs font-semibold text-[#123B2A] flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#C5A15B]" /> Status Pengambilan / Pengiriman
                </div>
                <div className="font-medium">{order.fulfillment_label}</div>
                {order.shipping_courier && (
                  <div className="text-xs text-[#252925]/75">
                    Ekspedisi: <strong>{order.shipping_courier}</strong> — Resi: <strong>{order.tracking_number || '-'}</strong>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#F8F6EF] p-4 space-y-1">
                <div className="text-xs font-semibold text-[#123B2A]">Rincian Tagihan</div>
                <div className="flex justify-between text-xs">
                  <span>Subtotal</span>
                  <span>{formatRupiah(order.subtotal)}</span>
                </div>
                {order.discount_total > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700">
                    <span>Diskon</span>
                    <span>- {formatRupiah(order.discount_total)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs">
                  <span>Ongkir</span>
                  <span>{formatRupiah(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#123B2A] pt-1 border-t border-[#123B2A]/10">
                  <span>Total</span>
                  <span>{formatRupiah(order.grand_total)}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-heritage font-bold text-[#123B2A] mb-2">Daftar Produk</h3>
              <div className="divide-y divide-[#123B2A]/10">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="py-2.5 flex justify-between text-sm">
                    <div>
                      <span className="font-medium">{item.product_name}</span>
                      <span className="text-xs text-[#252925]/60 ml-2">({item.quantity}x)</span>
                    </div>
                    <span className="font-semibold text-[#123B2A]">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-heritage font-bold text-[#123B2A] mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C5A15B]" /> Riwayat Perubahan Status
              </h3>
              <div className="space-y-3 border-l-2 border-[#C5A15B]/50 pl-4 ml-1">
                {(order.status_histories || []).map((hist, idx) => (
                  <div key={idx} className="relative">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#123B2A] absolute -left-[21px] top-1.5" />
                    <div className="text-xs font-semibold text-[#123B2A]">{hist.status_label}</div>
                    <div className="text-xs text-[#252925]/75">{hist.description}</div>
                    <div className="text-[11px] text-[#252925]/50 mt-0.5">{formatDateTimeWIB(hist.created_at)}</div>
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
  );
}
