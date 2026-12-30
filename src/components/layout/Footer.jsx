import { Link } from 'react-router-dom';
import { useStoreConfig } from '../../hooks/useStoreQueries';

export function Footer() {
  const { data: config } = useStoreConfig();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-[#E5E7EB] py-8 sm:py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 sm:gap-6">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#13462E]">
            {config?.store_name || 'Panyeppen Heritage'} — Official Milad Store
          </p>
          <p className="text-[13px] text-[#5C5F60]">
            Milad 2 Abad Pondok Pesantren Miftahul Ulum Panyeppen (1826–2026)
          </p>
          {config?.store_whatsapp && (
            <p className="text-xs text-[#5C5F60]">
              WhatsApp Panitia:{' '}
              <a
                href={`https://wa.me/${config.store_whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#13462E] font-medium hover:underline tabular-nums"
              >
                +{config.store_whatsapp}
              </a>
            </p>
          )}
        </div>

        <div className="flex items-center gap-6 text-[13px]">
          <Link to="/products" className="text-[#5C5F60] hover:text-[#13462E] transition-colors">
            Katalog
          </Link>
          {config?.order_tracking_enabled !== false && (
            <Link to="/tracking" className="text-[#5C5F60] hover:text-[#13462E] transition-colors">
              Lacak Pesanan
            </Link>
          )}
          <button
            type="button"
            onClick={scrollToTop}
            className="text-[#5C5F60] hover:text-[#13462E] transition-colors"
          >
            Kembali ke Atas
          </button>
        </div>
      </div>
    </footer>
  );
}
