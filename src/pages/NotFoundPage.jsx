import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Halaman Tidak Ditemukan');

  return (
    <div className="max-w-2xl mx-auto px-6 py-24 text-center space-y-5">
      <div className="w-16 h-16 rounded-sm bg-[#F4F5F7] border border-[#E5E7EB] text-[#13462E] flex items-center justify-center mx-auto">
        <Compass className="w-7 h-7" />
      </div>
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#937121]">404</span>
        <h1 className="font-heritage text-3xl font-semibold text-[#13462E]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#5C5F60]">
          Alamat halaman yang Anda buka tidak tersedia atau telah dipindahkan.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#13462E] text-white text-sm font-semibold hover:bg-[#191C1E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] text-sm font-semibold hover:bg-[#FFEFD4] transition-colors"
        >
          Lihat Katalog
        </Link>
      </div>
    </div>
  );
}
