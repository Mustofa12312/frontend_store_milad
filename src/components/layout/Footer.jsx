import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStoreConfig } from '../../hooks/useStoreQueries';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { data: config } = useStoreConfig();

  return (
    <footer className="bg-[#123B2A] text-[#F8F6EF] border-t border-[#C5A15B]/30 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#1B513B] border border-[#C5A15B] flex items-center justify-center font-heritage text-xl font-bold text-[#C5A15B]">
              P
            </div>
            <div>
              <h3 className="font-heritage text-lg font-bold text-white">
                {config?.store_name || 'Panyeppen Heritage Store'}
              </h3>
              <p className="text-xs text-[#C5A15B]">
                {config?.store_tagline || 'Celebrating Two Centuries of Heritage.'}
              </p>
            </div>
          </div>
          <p className="text-sm text-[#F8F6EF]/75 leading-relaxed">
            Platform resmi suvenir peringatan Milad 2 Abad Pondok Pesantren Miftahul Ulum Panyeppen (1826–2026). Belanja mudah tanpa akun untuk alumni, santri, dan masyarakat umum.
          </p>
        </div>

        <div>
          <h4 className="font-heritage text-base font-semibold text-[#C5A15B] mb-4">Navigasi</h4>
          <ul className="space-y-2.5 text-sm text-[#F8F6EF]/80">
            <li><Link to="/" className="hover:text-[#C5A15B] transition-colors">Beranda</Link></li>
            <li><Link to="/products" className="hover:text-[#C5A15B] transition-colors">Katalog Suvenir</Link></li>
            <li><Link to="/cart" className="hover:text-[#C5A15B] transition-colors">Keranjang Belanja</Link></li>
            <li><Link to="/tracking" className="hover:text-[#C5A15B] transition-colors">Lacak Pesanan &amp; Upload Bukti</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-heritage text-base font-semibold text-[#C5A15B] mb-4">Kontak Panitia</h4>
          <ul className="space-y-3 text-sm text-[#F8F6EF]/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
              <span>{config?.store_address || 'PP. Miftahul Ulum Panyeppen, Palengaan, Pamekasan, Madura'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#C5A15B] shrink-0" />
              <a
                href={`https://wa.me/${config?.store_whatsapp || '6281234567890'}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#C5A15B]"
              >
                WhatsApp +{config?.store_whatsapp || '6281234567890'}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#C5A15B] shrink-0" />
              <span>{config?.store_email || 'store@panyeppen.com'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#C5A15B]/20 py-4 px-4 text-center text-xs text-[#F8F6EF]/60">
        &copy; {CURRENT_YEAR} Panyeppen Heritage Store — Two Centuries of Heritage, One Digital Store.
      </div>
    </footer>
  );
}
