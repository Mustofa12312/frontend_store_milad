import { CheckCircle2, Download, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PaymentInstructions } from '../components/checkout/PaymentInstructions';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { storeApi } from '../services/storeApi';
import { formatDateTimeWIB, formatRupiah } from '../utils/formatters';

export function OrderSuccessPage() {
  useDocumentTitle('Pesanan Berhasil Dibuat');
  const location = useLocation();

  const initialData = (() => {
    if (location.state?.order) return location.state;
    try {
      const saved = sessionStorage.getItem('panyeppen_last_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  const [order, setOrder] = useState(initialData?.order || null);
  const phone = initialData?.phone || '';

  const refreshOrder = async () => {
    if (!order?.order_number || !phone) return;
    try {
      const fresh = await storeApi.trackOrder(order.order_number, phone);
      setOrder(fresh);
      sessionStorage.setItem('panyeppen_last_order', JSON.stringify({ order: fresh, phone }));
    } catch {
      // silent refresh fallback
    }
  };

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-bold text-[#123B2A]">Data Pesanan Tidak Ditemukan</h1>
        <p className="text-sm text-[#252925]/70">Silakan lacak pesanan Anda menggunakan nomor pesanan dan nomor WhatsApp.</p>
        <Link
          to="/tracking"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123B2A] text-white text-sm font-semibold"
        >
          <Search className="w-4 h-4" /> Lacak Pesanan
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white rounded-3xl border border-[#C5A15B]/50 p-6 sm:p-8 text-center space-y-4 shadow-xs">
        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-bold text-[#123B2A]">
          Pesanan Berhasil Dibuat!
        </h1>
        <p className="text-sm text-[#252925]/75">
          Simpan nomor pesanan Anda di bawah ini untuk melacak status atau mengunduh invoice.
        </p>

        <div className="inline-block px-6 py-3 rounded-2xl bg-[#F8F6EF] border border-[#C5A15B]">
          <div className="text-[11px] uppercase tracking-widest text-[#252925]/60">Nomor Pesanan</div>
          <div className="font-mono text-2xl font-bold text-[#123B2A]">{order.order_number}</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <OrderStatusBadge status={order.order_status} />
          <PaymentStatusBadge status={order.payment_status} />
        </div>

        {order.expires_at && (
          <p className="text-xs text-amber-800 bg-amber-50 inline-block px-3 py-1.5 rounded-lg">
            Selesaikan pembayaran sebelum: <strong>{formatDateTimeWIB(order.expires_at)}</strong>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          {phone && (
            <a
              href={storeApi.getInvoiceUrl(order.order_number, phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8F6EF] border border-[#123B2A]/20 text-[#123B2A] text-sm font-semibold hover:bg-[#123B2A] hover:text-white transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Invoice PDF</span>
            </a>
          )}
          <Link
            to={`/tracking?order=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(phone)}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123B2A] text-white text-sm font-semibold hover:bg-[#1B513B]"
          >
            <Search className="w-4 h-4" />
            <span>Halaman Lacak Pesanan</span>
          </Link>
        </div>
      </div>

      {/* Ringkasan Item */}
      <div className="bg-white rounded-2xl border border-[#123B2A]/10 p-5 sm:p-6 space-y-4">
        <h2 className="font-heritage text-lg font-bold text-[#123B2A]">Ringkasan Pembelian</h2>
        <div className="divide-y divide-[#123B2A]/10">
          {(order.items || []).map((item) => (
            <div key={item.id} className="py-3 flex justify-between text-sm">
              <div>
                <div className="font-semibold text-[#252925]">{item.product_name}</div>
                <div className="text-xs text-[#252925]/60">
                  {item.quantity} × {formatRupiah(item.price)}
                </div>
              </div>
              <div className="font-semibold text-[#123B2A]">{formatRupiah(item.subtotal)}</div>
            </div>
          ))}
        </div>
        <div className="border-t border-[#123B2A]/10 pt-3 flex justify-between font-bold text-base text-[#123B2A]">
          <span>Total Pembayaran</span>
          <span>{formatRupiah(order.grand_total)}</span>
        </div>
      </div>

      {phone && <PaymentInstructions order={order} phone={phone} onProofUploaded={refreshOrder} />}
    </div>
  );
}
