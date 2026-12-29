import { Building2, Check, Copy, QrCode, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useStoreConfig } from '../../hooks/useStoreQueries';
import { extractApiError } from '../../services/api';
import { storeApi } from '../../services/storeApi';
import { formatRupiah } from '../../utils/formatters';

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
      onProofUploaded?.();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#123B2A]/15 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#123B2A]/10 pb-4">
          <div>
            <h3 className="font-heritage text-lg font-bold text-[#123B2A]">Instruksi Pembayaran</h3>
            <p className="text-xs text-[#252925]/70">
              Transfer tepat sesuai nominal total tagihan sebelum batas waktu berakhir.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#252925]/60">Total Tagihan</div>
            <div className="text-xl font-bold text-[#123B2A]">{formatRupiah(order.grand_total)}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F8F6EF] p-4 border border-[#C5A15B]/40 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#123B2A]">
              <Building2 className="w-4 h-4 text-[#C5A15B]" />
              <span>Transfer Bank Resmi Panitia</span>
            </div>
            <div className="space-y-2.5">
              {(config?.bank_accounts || []).map((bank, idx) => (
                <div key={idx} className="bg-white rounded-lg p-3 border border-[#123B2A]/10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#1B513B]">{bank.bank_name}</div>
                    <div className="font-mono text-sm font-bold text-[#252925]">{bank.account_number}</div>
                    <div className="text-[11px] text-[#252925]/65">a.n. {bank.account_holder}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(bank.account_number)}
                    className="p-2 rounded-lg bg-[#F8F6EF] hover:bg-[#C5A15B]/20 text-[#123B2A]"
                    title="Salin nomor rekening"
                  >
                    {copiedAcc === bank.account_number ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#F8F6EF] p-4 border border-[#C5A15B]/40 flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#123B2A] mb-2">
              <QrCode className="w-4 h-4 text-[#C5A15B]" />
              <span>QRIS Manual</span>
            </div>
            {config?.qris_image_url ? (
              <img
                src={config.qris_image_url}
                alt="QRIS Panyeppen Heritage Store"
                className="w-40 h-40 bg-white p-2 rounded-xl border border-[#123B2A]/15"
              />
            ) : (
              <div className="w-40 h-40 bg-white rounded-xl flex items-center justify-center text-xs text-stone-500">
                QRIS tersedia
              </div>
            )}
            <p className="text-xs font-medium text-[#123B2A] mt-2">{config?.qris_merchant_name}</p>
            <p className="text-[11px] text-[#252925]/65">Dapat dipindai melalui seluruh e-wallet &amp; m-banking</p>
          </div>
        </div>
      </div>

      {order.payment?.rejection_reason && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          <div className="font-semibold mb-1">Pembayaran Sebelumnya Ditolak</div>
          <p>{order.payment.rejection_reason}</p>
        </div>
      )}

      {canUploadProof && (
        <form onSubmit={handleUpload} className="bg-white rounded-2xl border border-[#123B2A]/15 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-[#123B2A]" />
            <h3 className="font-heritage text-lg font-bold text-[#123B2A]">Unggah Bukti Pembayaran</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252925] mb-1.5">Metode Pembayaran</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-[#123B2A]/20 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#123B2A]"
              >
                <option value="bank_transfer">Transfer Bank</option>
                <option value="qris">QRIS Manual</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252925] mb-1.5">File Bukti (JPG, PNG, WebP, PDF maks. 5MB)</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#123B2A] file:text-white file:text-xs file:font-semibold hover:file:bg-[#1B513B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252925] mb-1.5">Catatan Tambahan (Opsional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Transfer dari BSI a.n. Ahmad"
              className="w-full rounded-xl border border-[#123B2A]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#123B2A]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#123B2A] text-[#F8F6EF] font-semibold text-sm hover:bg-[#1B513B] disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
          </button>
        </form>
      )}
    </div>
  );
}
