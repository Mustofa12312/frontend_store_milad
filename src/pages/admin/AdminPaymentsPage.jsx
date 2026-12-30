import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Eye, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PaymentStatusBadge } from '../../components/common/StatusBadge';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi, openProtectedBlob } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { formatDateTimeWIB, formatRupiah } from '../../utils/formatters';

export function AdminPaymentsPage() {
  useDocumentTitle('Verifikasi Pembayaran');
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: paymentsResp, isLoading } = useQuery({
    queryKey: ['admin-payments', statusFilter, search],
    queryFn: () =>
      adminApi.getPayments({
        status: statusFilter || undefined,
        search: search || undefined,
        per_page: 30,
      }),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin-payments'] });
    qc.invalidateQueries({ queryKey: ['admin-orders'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const handleVerify = async (payment) => {
    setVerifyingId(payment.id);
    try {
      await adminApi.verifyPayment(payment.id, { notes: 'Diverifikasi melalui Admin Panel' });
      toast.success(`Pembayaran pesanan ${payment.order?.order_number} disetujui.`);
      refresh();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setVerifyingId(null);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    try {
      await adminApi.rejectPayment(rejectTarget.id, { reason: rejectReason });
      toast.warning('Pembayaran ditolak.');
      setRejectTarget(null);
      setRejectReason('');
      refresh();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Verifikasi Pembayaran Pelanggan</h1>
        <p className="text-sm text-[#5C5F60]">Periksa bukti transfer / QRIS dari disk privat sebelum menyetujui pesanan.</p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor pesanan atau nama pembeli..."
          className="flex-1 min-w-[200px] rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white">
          <option value="">Semua Status</option>
          <option value="WAITING_VERIFICATION">Menunggu Verifikasi</option>
          <option value="UNPAID">Belum Dibayar</option>
          <option value="PAID">Lunas</option>
          <option value="REJECTED">Ditolak</option>
        </select>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">No. Pesanan</th>
              <th className="py-3 px-4">Pembeli</th>
              <th className="py-3 px-4">Metode</th>
              <th className="py-3 px-4">Nominal</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Diverifikasi</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={7} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (paymentsResp?.data || []).map((pay) => (
              <tr key={pay.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 font-mono font-semibold text-[#13462E]">{pay.order?.order_number}</td>
                <td className="py-3 px-4">{pay.order?.customer_name}</td>
                <td className="py-3 px-4 text-xs uppercase">{pay.payment_method}</td>
                <td className="py-3 px-4 font-semibold tabular-nums">{formatRupiah(pay.amount)}</td>
                <td className="py-3 px-4">
                  <PaymentStatusBadge status={pay.status} />
                  {pay.rejection_reason && (
                    <div className="text-[11px] text-[#BA1A1A] mt-1 max-w-xs">{pay.rejection_reason}</div>
                  )}
                </td>
                <td className="py-3 px-4 text-xs">
                  {pay.verifier?.name ? `${pay.verifier.name} (${formatDateTimeWIB(pay.verified_at)})` : '-'}
                </td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  {pay.proof_path && (
                    <button
                      type="button"
                      onClick={() => openProtectedBlob(`/admin/payments/${pay.id}/proof`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> Bukti
                    </button>
                  )}
                  {['WAITING_VERIFICATION', 'UNPAID', 'REJECTED'].includes(pay.status) && (
                    <button
                      type="button"
                      disabled={verifyingId === pay.id}
                      onClick={() => handleVerify(pay)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-[#13462E] text-white text-xs font-semibold disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {verifyingId === pay.id ? '...' : 'Setujui'}
                    </button>
                  )}
                  {['WAITING_VERIFICATION', 'UNPAID'].includes(pay.status) && (
                    <button
                      type="button"
                      onClick={() => setRejectTarget(pay)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-rose-300 text-[#BA1A1A] text-xs font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Tolak
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleReject} className="bg-white rounded-sm border border-[#E5E7EB] max-w-md w-full p-6 space-y-4">
            <h2 className="font-heritage text-lg font-semibold text-[#13462E]">
              Tolak Pembayaran ({rejectTarget.order?.order_number})
            </h2>
            <textarea
              required
              minLength={5}
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Tuliskan alasan penolakan yang jelas untuk pembeli..."
              className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRejectTarget(null)} className="px-4 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold">Batal</button>
              <button type="submit" className="px-4 py-2 rounded-sm bg-[#BA1A1A] text-white text-xs font-semibold">Tolak Pembayaran</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
