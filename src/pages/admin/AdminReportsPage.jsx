import { useQuery } from '@tanstack/react-query';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi, openProtectedBlob } from '../../services/adminApi';
import { formatRupiah } from '../../utils/formatters';

export function AdminReportsPage() {
  useDocumentTitle('Laporan & Ekspor');
  const [period, setPeriod] = useState('monthly');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data: sales } = useQuery({
    queryKey: ['admin-report-sales', period, from, to],
    queryFn: () => adminApi.getSalesReport({ period, from: from || undefined, to: to || undefined }),
  });

  const { data: poReport } = useQuery({
    queryKey: ['admin-report-po', from, to],
    queryFn: () => adminApi.getPurchaseOrderReport({ from: from || undefined, to: to || undefined }),
  });

  const buildQuery = (format) => {
    const p = new URLSearchParams({ period, format });
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    return p.toString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Laporan &amp; Ekspor</h1>
        <p className="text-sm text-[#5C5F60]">Ringkasan laporan penjualan, stok produk, dan Purchase Order dalam format Excel (.xlsx) &amp; PDF.</p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Periode Penjualan</label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm bg-white">
            <option value="daily">Hari Ini</option>
            <option value="weekly">7 Hari Terakhir</option>
            <option value="monthly">Bulan Ini</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Dari Tanggal</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Sampai Tanggal</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2 text-sm" />
        </div>
      </div>

      {/* Sales Summary */}
      <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Laporan Penjualan</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => openProtectedBlob(`/admin/reports/sales?${buildQuery('xlsx')}`, 'laporan-penjualan.xlsx')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => openProtectedBlob(`/admin/reports/sales?${buildQuery('pdf')}`, 'laporan-penjualan.pdf')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
            >
              <FileDown className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Omzet Lunas</div><div className="text-lg font-semibold tabular-nums mt-1">{formatRupiah(sales?.total_revenue || 0)}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Transaksi Lunas</div><div className="text-lg font-semibold tabular-nums mt-1">{sales?.paid_orders || 0}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Belum Dibayar</div><div className="text-lg font-semibold tabular-nums mt-1">{sales?.unpaid_orders || 0}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Total Pesanan</div><div className="text-lg font-semibold tabular-nums mt-1">{sales?.total_orders || 0}</div></div>
        </div>
      </div>

      {/* PO Summary */}
      <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Laporan Purchase Order (PO)</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => openProtectedBlob(`/admin/reports/purchase-orders?${buildQuery('xlsx')}`, 'laporan-po.xlsx')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#C9A24D] text-[#191C1E] text-xs font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => openProtectedBlob(`/admin/reports/purchase-orders?${buildQuery('pdf')}`, 'laporan-po.pdf')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
            >
              <FileDown className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Total PO</div><div className="text-lg font-semibold tabular-nums mt-1">{poReport?.total_po || 0}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Total Nilai Pengadaan</div><div className="text-lg font-semibold tabular-nums mt-1">{formatRupiah(poReport?.total_value || 0)}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Sudah Dibayar (DP/Lunas)</div><div className="text-lg font-semibold tabular-nums mt-1">{formatRupiah(poReport?.total_paid || 0)}</div></div>
          <div className="bg-[#F4F5F7] p-4 rounded-sm"><div className="text-xs text-[#5C5F60]">Sisa Tagihan Supplier</div><div className="text-lg font-semibold text-[#BA1A1A] tabular-nums mt-1">{formatRupiah(poReport?.total_remaining || 0)}</div></div>
        </div>
      </div>

      {/* Inventory Export */}
      <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heritage text-xl font-semibold text-[#13462E]">Laporan Stok Produk</h2>
          <p className="text-xs text-[#5C5F60]">Unduh posisi stok fisik, reservasi, dan stok tersedia seluruh produk.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openProtectedBlob('/admin/reports/inventory?format=xlsx', 'laporan-stok.xlsx')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => openProtectedBlob('/admin/reports/inventory?format=pdf', 'laporan-stok.pdf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold"
          >
            <FileDown className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>
    </div>
  );
}
