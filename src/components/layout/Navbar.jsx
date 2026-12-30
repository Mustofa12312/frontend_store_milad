import { Menu, Search, ShoppingBag, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStoreConfig } from '../../hooks/useStoreQueries';
import { useCartStore } from '../../stores/useCartStore';
import { CartDrawer } from '../cart/CartDrawer';

export function Navbar() {
  const { data: config } = useStoreConfig();
  const trackingEnabled = config?.order_tracking_enabled !== false;
  const promoBannerEnabled = Boolean(config?.promo_banner_enabled);
  const promoBannerLabel = config?.promo_banner_label || '';
  const promoBannerText = config?.promo_banner_text || '';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [dismissedPromoBar, setDismissedPromoBar] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const navigate = useNavigate();
  const totalItems = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  };

  const navClass = ({ isActive }) =>
    `text-sm font-semibold py-1 transition-colors duration-150 ease-out border-b-2 ${
      isActive
        ? 'text-[#13462E] border-[#13462E]'
        : 'text-[#5C5F60] border-transparent hover:text-[#13462E]'
    }`;

  return (
    <>
      {promoBannerEnabled && !dismissedPromoBar && promoBannerText && (
        <div className="bg-[#13462E] text-white text-[11px] sm:text-xs border-b border-[#0f3825]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-2 flex items-center justify-between gap-3">
            <p className="truncate">
              {promoBannerLabel && (
                <>
                  <span className="text-[#C9A24D] font-semibold">{promoBannerLabel}</span>
                  <span className="mx-2 opacity-50">·</span>
                </>
              )}
              <span>{promoBannerText}</span>
            </p>
            <button
              type="button"
              onClick={() => setDismissedPromoBar(true)}
              aria-label="Tutup pengumuman"
              className="text-white/70 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 h-16 md:h-20 flex items-center justify-between gap-3 lg:gap-8">
        {/* Left: Logo + Compact Navigation Links */}
        <div className="flex items-center gap-8 shrink-0">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
            <img
              src="/icon_logo.png"
              alt="Logo Milad 2 Abad Panyeppen"
              className="w-9 h-9 md:w-10 md:h-10 rounded-sm bg-white p-0.5 border border-[#E5E7EB] object-contain shrink-0"
            />
            <div className="flex flex-col">
              <span className="text-base font-semibold text-[#13462E] tracking-tight leading-none">
                Panyeppen Heritage
              </span>
              <span className="text-[11px] font-semibold text-[#5C5F60] uppercase tracking-widest mt-1">
                Official Milad Store
              </span>
            </div>
          </Link>

          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6">
            <NavLink to="/" className={navClass} end>Beranda</NavLink>
            <NavLink to="/products" className={navClass}>Katalog</NavLink>
            {trackingEnabled && <NavLink to="/tracking" className={navClass}>Lacak Pesanan</NavLink>}
          </nav>
        </div>

        {/* Center: Minimalist Inline Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md justify-center">
          <form
            role="search"
            onSubmit={handleSearch}
            className="flex items-stretch w-full border border-[#E5E7EB] rounded-sm bg-[#F6F6F6] focus-within:border-[#13462E] transition-colors duration-150 ease-out overflow-hidden"
          >
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Cari produk Panyeppen Heritage"
              placeholder="Cari peci, koko, kitab sejarah..."
              className="flex-1 bg-transparent border-0 px-4 py-2 text-[13px] text-[#191C1E] placeholder:text-[#5C5F60] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari produk"
              className="px-4 bg-[#191C1E] text-white hover:bg-[#13462E] transition-colors duration-150 ease-out flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right: Clean Utility Links */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileOpen(false);
            }}
            aria-label="Cari produk"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[#E5E7EB] rounded-sm text-[#191C1E] hover:border-[#13462E]"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {trackingEnabled && (
            <Link
              to="/tracking"
              className="hidden sm:inline-flex items-center gap-2 text-[#5C5F60] hover:text-[#13462E] transition-colors duration-150 ease-out"
            >
              <Truck className="w-[18px] h-[18px]" />
              <span className="text-sm font-semibold hidden xl:inline">Lacak Pesanan</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Buka keranjang belanja"
            className="relative inline-flex items-center gap-2 px-3 py-2 bg-white text-[#191C1E] rounded-sm border border-[#E5E7EB] hover:border-[#13462E] hover:text-[#13462E] transition-colors duration-150 ease-out"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-[#C9A24D] text-[#191C1E] rounded-full text-xs font-semibold tabular-nums">
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 border border-[#E5E7EB] rounded-sm text-[#191C1E] hover:border-[#13462E]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Quick Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="md:hidden border-t border-[#E5E7EB] bg-white px-4 py-3">
          <form
            role="search"
            onSubmit={(e) => {
              handleSearch(e);
              setMobileSearchOpen(false);
            }}
            className="flex items-stretch w-full border border-[#E5E7EB] rounded-sm bg-[#F6F6F6] focus-within:border-[#13462E] overflow-hidden"
          >
            <input
              type="search"
              autoFocus
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Cari produk"
              placeholder="Cari peci, koko, paket..."
              className="flex-1 bg-transparent border-0 px-3 py-2 text-sm text-[#191C1E] placeholder:text-[#5C5F60] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="px-4 bg-[#13462E] text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Search & Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-6 py-4 space-y-4">
          <form
            role="search"
            onSubmit={handleSearch}
            className="flex items-stretch w-full border border-[#E5E7EB] rounded-sm bg-[#F6F6F6] overflow-hidden"
          >
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Cari produk"
              placeholder="Cari peci, koko, kitab sejarah..."
              className="flex-1 bg-transparent border-0 px-3 py-2 text-[13px] text-[#191C1E] placeholder:text-[#5C5F60] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="px-3.5 bg-[#191C1E] text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-[#13462E]" end>
              Beranda
            </NavLink>
            <NavLink to="/products" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-[#191C1E]">
              Katalog
            </NavLink>
            {trackingEnabled && (
              <NavLink to="/tracking" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-[#191C1E]">
                Lacak Pesanan
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
