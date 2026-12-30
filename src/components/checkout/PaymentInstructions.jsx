import { Building2, Check, CheckCircle2, Clock, Copy, Download, QrCode, UploadCloud, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useStoreConfig } from '../../hooks/useStoreQueries';
import { extractApiError } from '../../services/api';
import { storeApi } from '../../services/storeApi';
import { formatDateTimeWIB, formatRupiah } from '../../utils/formatters';

export function PaymentInstructions({ order, phone, onProofUploaded }) {
  const { data: config } = useStoreConfig();
  const [copiedAcc, setCopiedAcc] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(order?.payment?.payment_method || 'bank_transfer');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canUploadProof =
    order &&
    ['UNPAID', 'REJECTED'].includes(order.payment_status) &&
    !['CANCELLED', 'EXPIRED', 'COMPLETED'].includes(order.order_status);

  // The order may come from session storage, so the live switch decides, not the saved QR.
  const dynamicQris = (config?.qris_enabled && order?.qris) || null;
  const staticQrisUrl = config?.qris_enabled ? config.qris_image_url : null;
  const showQris = Boolean(dynamicQris || staticQrisUrl);
  const bankAccounts = config?.bank_accounts || [];
  const hasBankAccounts = bankAccounts.length > 0;
  const preferQrisFirst = order?.payment?.payment_method === 'qris';

  const copyText = async (text) => {
    await navigator.clipboard.writeText(text);
    setCopiedAcc(text);
    toast.success('Nomor rekening disalin.');
    setTimeout(() => setCopiedAcc(null), 2000);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Pilih file bukti transfer atau QRIS terlebih dahulu.');
      return;
    }

    const formData = new FormData();
    formData.append('phone', phone);
    formData.append('payment_method', paymentMethod);
    if (notes.trim()) formData.append('notes', notes.trim());
    formData.append('proof', selectedFile);

    setSubmitting(true);
    try {
      const res = await storeApi.uploadPaymentProof(order.order_number, formData);
      toast.success(res.message || 'Bukti pembayaran berhasil diunggah.');
      setSelectedFile(null);
      setNotes('');
      onProofUploaded?.(res.data);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const isClosedOrder = ['CANCELLED', 'EXPIRED'].includes(order?.order_status);
  const isPaid = order?.payment_status === 'PAID';
  const isWaitingVerification = order?.payment_status === 'WAITING_VERIFICATION';

  return (
    <div className="space-y-6">
      {isClosedOrder ? (
        <div className="rounded-sm bg-stone-100 border border-stone-300 p-5 flex items-start gap-3 text-sm text-stone-700">
          <XCircle className="w-5 h-5 text-stone-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#191C1E]">
              {order.order_status === 'EXPIRED' ? 'Pesanan Kedaluwarsa' : 'Pesanan Dibatalkan'}
            </div>
            <p className="text-xs mt-1">
              Pesanan ini tidak lagi aktif sehingga instruksi pembayaran dan unggah bukti sudah ditutup.
            </p>
          </div>
        </div>
      ) : isPaid ? (
        <div className="rounded-sm bg-[#EBF3EA] border border-[#13462E]/25 p-5 flex items-start gap-3 text-sm text-[#13462E]">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Pembayaran Lunas &amp; Terverifikasi</div>
            <p className="text-xs text-[#1E5037] mt-1">
              Tagihan sebesar {formatRupiah(order.grand_total)} telah dikonfirmasi panitia
              {order.payment?.verified_at ? ` pada ${formatDateTimeWIB(order.payment.verified_at)}` : ''}.
            </p>
          </div>
        </div>
      ) : (
        <>
          {isWaitingVerification && (
            <div className="rounded-sm bg-sky-50 border border-sky-200 p-5 flex items-start gap-3 text-sm text-sky-900">
              <Clock className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Bukti Pembayaran Menunggu Verifikasi</div>
                <p className="text-xs mt-1">
                  Bukti pembayaran Anda sudah diterima sistem dan sedang diperiksa oleh Admin Keuangan Panitia.
                </p>
              </div>
            </div>
          )}

          {!isWaitingVerification && (
            <div className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#E5E7EB] pb-4">
                <div>
                  <h3 className="font-heritage text-xl font-semibold text-[#13462E]">Instruksi Pembayaran</h3>
                  <p className="text-xs text-[#5C5F60] mt-1">
                    Bayar tepat sesuai nominal total tagihan sebelum batas waktu berakhir.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#5C5F60]">Total Tagihan</div>
                  <div className="text-xl font-semibold text-[#13462E] tabular-nums">{formatRupiah(order.grand_total)}</div>
                </div>
              </div>

              <div className={`grid grid-cols-1 gap-4 ${showQris && hasBankAccounts ? 'md:grid-cols-2' : ''}`}>
                {hasBankAccounts && (
                  <div className={`rounded-sm bg-[#F4F5F7] p-4 border border-[#E5E7EB] space-y-3 ${preferQrisFirst && showQris ? 'md:order-2' : ''}`}>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#13462E]">
                      <Building2 className="w-4 h-4 text-[#C9A24D]" />
                      <span>Transfer Bank Resmi Panitia</span>
                    </div>
                    <div className="space-y-2.5">
                      {bankAccounts.map((bank, idx) => (
                        <div key={idx} className="bg-white rounded-sm p-3 border border-[#E5E7EB] flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-[#13462E]">{bank.bank_name}</div>
                            <div className="font-mono text-sm font-semibold text-[#191C1E] tabular-nums">{bank.account_number}</div>
                            <div className="text-[11px] text-[#5C5F60]">a.n. {bank.account_holder}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyText(bank.account_number)}
                            className="p-2 rounded-sm bg-[#F4F5F7] hover:bg-[#EBF3EA] text-[#13462E] border border-[#E5E7EB]"
                            title="Salin nomor rekening"
                          >
                            {copiedAcc === bank.account_number ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {showQris && (
                  <div className={`rounded-sm bg-[#F4F5F7] p-4 border border-[#E5E7EB] flex flex-col items-center justify-center text-center ${preferQrisFirst && hasBankAccounts ? 'md:order-1' : ''}`}>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#13462E] mb-2">
                      <QrCode className="w-4 h-4 text-[#C9A24D]" />
                      <span>{dynamicQris ? 'QRIS Dinamis (Nominal Otomatis)' : 'QRIS'}</span>
                    </div>
                    <img
                      src={dynamicQris?.image || staticQrisUrl}
                      alt={dynamicQris ? `QRIS senilai ${formatRupiah(dynamicQris.amount)}` : 'QRIS toko'}
                      className="w-56 h-56 bg-white p-2 rounded-sm border border-[#E5E7EB] object-contain"
                    />
                    <p className="text-xs font-semibold text-[#13462E] mt-2">
                      {dynamicQris?.merchant_name || config?.qris_merchant_name}
                    </p>
                    {dynamicQris ? (
                      <>
                        <p className="text-lg font-semibold text-[#13462E] tabular-nums">{formatRupiah(dynamicQris.amount)}</p>
                        <p className="text-[11px] text-[#5C5F60]">Nominal terisi otomatis. QR ini khusus untuk pesanan {order.order_number}.</p>
                        <a
                          href={dynamicQris.image}
                          download={`QRIS-${order.order_number}.png`}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-white border border-[#E5E7EB] text-xs font-semibold text-[#13462E] hover:border-[#13462E]"
                        >
                          <Download className="w-3.5 h-3.5" /> Simpan Gambar QR
                        </a>
                      </>
                    ) : (
                      <p className="text-[11px] text-[#5C5F60]">
                        Ketik nominal {formatRupiah(order.grand_total)} saat membayar lewat e-wallet atau m-banking.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {order.payment?.rejection_reason && (
        <div className="rounded-sm bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          <div className="font-semibold mb-1">Pembayaran Sebelumnya Ditolak</div>
          <p>{order.payment.rejection_reason}</p>
        </div>
      )}

      {canUploadProof && (
        <form onSubmit={handleUpload} className="bg-white rounded-sm border border-[#E5E7EB] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-[#13462E]" />
            <h3 className="font-heritage text-xl font-semibold text-[#13462E]">Unggah Bukti Pembayaran</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#191C1E] mb-1.5">Metode Pembayaran</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-sm border border-[#E5E7EB] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#13462E]"
              >
                <option value="bank_transfer">Transfer Bank</option>
                {(showQris || paymentMethod === 'qris') && <option value="qris">QRIS</option>}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#191C1E] mb-1.5">File Bukti (JPG, PNG, WebP, PDF maks. 5MB)</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-sm file:border-0 file:bg-[#13462E] file:text-white file:text-xs file:font-semibold hover:file:bg-[#191C1E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#191C1E] mb-1.5">Catatan Tambahan (Opsional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Transfer dari BSI a.n. Ahmad"
              className="w-full rounded-sm border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-3 rounded-sm bg-[#C9A24D] text-[#191C1E] border border-[#C9A24D] font-semibold text-sm hover:bg-[#FFEFD4] disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
          </button>
        </form>
      )}
    </div>
  );
}
