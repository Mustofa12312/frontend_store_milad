import { CheckCircle2, Download, MessageCircle, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PaymentInstructions } from '../components/checkout/PaymentInstructions';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStoreConfig } from '../hooks/useStoreQueries';
import { storeApi } from '../services/storeApi';
import { buildOrderWhatsAppUrl, formatDateTimeWIB, formatRupiah } from '../utils/formatters';

export function OrderSuccessPage() {
  useDocumentTitle('Pesanan Berhasil Dibuat');
  const location = useLocation();
  const { data: config } = useStoreConfig();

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
  const waUrl = initialData?.waUrl || (order && config?.store_whatsapp ? buildOrderWhatsAppUrl(config.store_whatsapp, order, { customerPhone: phone }) : '');
  const isWhatsappOrder = order?.payment?.payment_method === 'whatsapp' || Boolean(initialData?.waUrl);

  const refreshOrder = async (proofResult = null) => {
    if (!order?.order_number || !phone) return;
    if (config?.order_tracking_enabled === false) {
      if (proofResult) {
        const updated = {
          ...order,
          order_status: proofResult.order_status || order.order_status,
          payment_status: proofResult.payment_status || order.payment_status,
        };
        setOrder(updated);
        sessionStorage.setItem('panyeppen_last_order', JSON.stringify({ order: updated, phone }));
      }
      return;
    }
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
      <div className="max-w-2xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-heritage text-2xl font-semibold text-[#13462E]">Data Pesanan Tidak Ditemukan</h1>
        <p className="text-sm text-[#5C5F60]">
          {config?.order_tracking_enabled === false
            ? 'Silakan hubungi WhatsApp Panitia atau kembali ke katalog.'
            : 'Silakan lacak pesanan Anda menggunakan nomor pesanan dan nomor WhatsApp.'}
        </p>
        <Link
          to={config?.order_tracking_enabled === false ? '/products' : '/tracking'}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold"
        >
          <Search className="w-4 h-4" /> {config?.order_tracking_enabled === false ? 'Kembali ke Katalog' : 'Lacak Pesanan'}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-12 py-10 space-y-8">
      <div className="bg-[#ECEFF4] rounded-sm border border-[#E5E7EB] p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-sm bg-[#EBF3EA] border border-[#13462E]/20 text-[#13462E] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">
          Pesanan Berhasil Dibuat!
        </h1>
        <p className="text-sm text-[#5C5F60]">
          Simpan nomor pesanan Anda di bawah ini untuk melacak status atau mengunduh invoice.
        </p>

        <div className="inline-block px-6 py-3 rounded-sm bg-white border border-[#E5E7EB]">
          <div className="text-[11px] uppercase tracking-widest text-[#5C5F60]">Nomor Pesanan</div>
          <div className="font-mono text-2xl font-semibold text-[#13462E] tabular-nums">{order.order_number}</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <OrderStatusBadge status={order.order_status} />
          <PaymentStatusBadge status={order.payment_status} />
          {order.is_preorder && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-sm border bg-[#FFEFD4] text-[#937121] border-[#C9A24D]/60 text-xs font-semibold uppercase tracking-wider">
              Pre-Order{order.preorder_estimate ? ` · ${order.preorder_estimate}` : ''}
            </span>
          )}
        </div>

        {order.expires_at && (
          <p className="text-xs text-[#937121] bg-[#FFEFD4] border border-[#C9A24D]/40 inline-block px-3 py-1.5 rounded-sm">
            Selesaikan pembayaran sebelum: <strong>{formatDateTimeWIB(order.expires_at)}</strong>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          {phone && (
            <a
              href={storeApi.getInvoiceUrl(order.order_number, phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-white border border-[#E5E7EB] text-[#191C1E] text-sm font-semibold hover:border-[#13462E] hover:text-[#13462E] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Invoice PDF</span>
            </a>
          )}
          {config?.order_tracking_enabled !== false && (
            <Link
              to={`/tracking?order=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(phone)}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold hover:bg-[#FFEFD4]"
            >
              <Search className="w-4 h-4" />
              <span>Halaman Lacak Pesanan</span>
            </Link>
          )}
          {waUrl && (
            <a
              href={waUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#13462E] border border-[#13462E] text-white text-sm font-semibold hover:bg-[#191C1E] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isWhatsappOrder ? 'Buka Aplikasi WhatsApp Panitia' : 'Konfirmasi WhatsApp'}</span>
            </a>
          )}
        </div>
      </div>

      <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-4">
        <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Ringkasan Pembelian</h2>
        <div className="divide-y divide-[#E5E7EB]">
          {(order.items || []).map((item) => {
            const variantText = item.variant_snapshot
              ? Object.entries(item.variant_snapshot)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(', ')
              : '';
            return (
              <div key={item.id} className="py-3 flex justify-between text-sm">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#191C1E]">{item.product_name}</span>
                    {item.is_preorder && (
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#FFEFD4] text-[#937121] border border-[#C9A24D]/60 text-[10px] font-semibold uppercase">
                        Pre-Order
                      </span>
                    )}
                  </div>
                  {variantText && <div className="text-xs text-[#5C5F60]">{variantText}</div>}
                  {item.is_preorder && item.preorder_estimate && (
                    <div className="text-[11px] text-[#937121]">{item.preorder_estimate}</div>
                  )}
                  <div className="text-xs text-[#5C5F60] tabular-nums">
                    {item.quantity} × {formatRupiah(item.price)}
                  </div>
                </div>
                <div className="font-semibold text-[#13462E] tabular-nums">{formatRupiah(item.subtotal)}</div>
              </div>
            );
          })}
        </div>
        <div className="border-t border-[#E5E7EB] pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-[#5C5F60]">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatRupiah(order.subtotal)}</span>
          </div>
          {Number(order.discount_total) > 0 && (
            <div className="flex justify-between text-[#1E5037]">
              <span>Diskon{order.coupon_code ? ` (${order.coupon_code})` : ''}</span>
              <span className="tabular-nums">- {formatRupiah(order.discount_total)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#5C5F60]">
            <span>Ongkos Kirim</span>
            <span className="tabular-nums">
              {Number(order.shipping_cost) > 0 ? formatRupiah(order.shipping_cost) : 'Gratis'}
            </span>
          </div>
          <div className="flex justify-between font-semibold text-base text-[#13462E] pt-2 border-t border-[#E5E7EB]">
            <span>Total Pembayaran</span>
            <span className="tabular-nums">{formatRupiah(order.grand_total)}</span>
          </div>
        </div>
      </div>

      {phone && <PaymentInstructions order={order} phone={phone} onProofUploaded={refreshOrder} />}
    </div>
  );
}
