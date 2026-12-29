import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { formatDateTimeWIB } from '../../utils/formatters';

export function AdminInventoryPage() {
  useDocumentTitle('Riwayat Mutasi Stok');
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');

  const { data: resp, isLoading } = useQuery({
    queryKey: ['admin-inventory-tx', type, search],
    queryFn: () => adminApi.getInventoryTransactions({ type: type || undefined, search: search || undefined, per_page: 30 }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Riwayat Mutasi Stok</h1>
        <p className="text-sm text-[#5C5F60]">Audit lengkap stok masuk (termasuk penerimaan PO), keluar, reservasi, dan pelepasan.</p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk atau SKU..."
          className="flex-1 min-w-[200px] rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-sm border border-[#E5E7EB] px-3.5 py-2 text-sm bg-white">
          <option value="">Semua Tipe</option>
          <option value="in">Stok Masuk</option>
          <option value="out">Stok Keluar</option>
          <option value="adjustment">Penyesuaian</option>
          <option value="reserve">Reservasi Checkout</option>
          <option value="release">Pelepasan Reservasi</option>
        </select>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F4F5F7] border-b border-[#E5E7EB] text-xs uppercase text-[#5C5F60]">
              <th className="py-3 px-4">Waktu</th>
              <th className="py-3 px-4">Produk</th>
              <th className="py-3 px-4">Tipe</th>
              <th className="py-3 px-4">Perubahan</th>
              <th className="py-3 px-4">Sebelum &rarr; Sesudah</th>
              <th className="py-3 px-4">Referensi</th>
              <th className="py-3 px-4">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {isLoading ? (
              <tr><td colSpan={7} className="p-6 text-center text-[#5C5F60]">Memuat...</td></tr>
            ) : (resp?.data || []).map((tx) => (
              <tr key={tx.id} className="hover:bg-[#F6F6F6]">
                <td className="py-3 px-4 text-xs">{formatDateTimeWIB(tx.created_at)}</td>
                <td className="py-3 px-4 font-semibold">{tx.product?.name || '-'}</td>
                <td className="py-3 px-4 text-xs font-semibold uppercase">{tx.type}</td>
                <td className="py-3 px-4 font-semibold tabular-nums">{tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity}</td>
                <td className="py-3 px-4 text-xs tabular-nums">{tx.stock_before} &rarr; {tx.stock_after}</td>
                <td className="py-3 px-4 font-mono text-xs">{tx.purchase_order?.po_number || tx.order?.order_number || '-'}</td>
                <td className="py-3 px-4 text-xs text-[#5C5F60]">{tx.note || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
