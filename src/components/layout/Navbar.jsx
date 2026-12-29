import { Menu, Search, ShoppingBag, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../stores/useCartStore';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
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
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#C5A15B]' : 'text-[#F8F6EF]/90 hover:text-[#C5A15B]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#123B2A] text-[#F8F6EF] border-b border-[#C5A15B]/30 shadow-sm">
      <div className="bg-[#0D2B1E] text-[#C5A15B] text-[11px] sm:text-xs py-1.5 px-4 text-center tracking-wide">
        MILAD 2 ABAD PP. PANYEPPEN (1826–2026) • Gunakan voucher <span className="font-semibold underline">MILAD2ABAD</span> untuk diskon 10%
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#1B513B] border border-[#C5A15B]/70 flex items-center justify-center font-heritage text-xl font-bold text-[#C5A15B]">
            P
          </div>
          <div>
            <div className="font-heritage text-base sm:text-lg font-bold tracking-tight leading-none">
              Panyeppen Heritage
            </div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-[#C5A15B] mt-0.5">
              Official Milad Store
            </div>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari peci, koko, kitab sejarah..."
            className="w-full rounded-full bg-[#1B513B]/70 border border-[#C5A15B]/30 pl-4 pr-10 py-2 text-sm text-[#F8F6EF] placeholder-[#F8F6EF]/60 focus:outline-none focus:border-[#C5A15B]"
          />
          <button
            type="submit"
            aria-label="Cari produk"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C5A15B] hover:text-white"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        <nav className="hidden lg:flex items-center gap-6">
          <NavLink to="/" className={navClass} end>Beranda</NavLink>
          <NavLink to="/products" className={navClass}>Katalog</NavLink>
          <NavLink to="/tracking" className={navClass}>Lacak Pesanan</NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/tracking"
            className="lg:hidden p-2 rounded-full hover:bg-[#1B513B] text-[#F8F6EF]"
            aria-label="Lacak Pesanan"
          >
            <Truck className="w-5 h-5" />
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#C5A15B] text-[#123B2A] font-semibold text-sm hover:bg-[#d3b270] transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-[#123B2A] text-[#F8F6EF] text-xs flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg hover:bg-[#1B513B]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C5A15B]/20 bg-[#123B2A] px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari suvenir Milad 2 Abad..."
              className="w-full rounded-xl bg-[#1B513B] border border-[#C5A15B]/30 pl-4 pr-10 py-2.5 text-sm text-[#F8F6EF] placeholder-[#F8F6EF]/60 focus:outline-none"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C5A15B]">
              <Search className="w-4 h-4" />
            </button>
          </form>
          <div className="flex flex-col gap-2 pt-1">
            <NavLink to="/" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#1B513B] text-sm">
              Beranda
            </NavLink>
            <NavLink to="/products" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#1B513B] text-sm">
              Katalog Produk
            </NavLink>
            <NavLink to="/tracking" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-[#1B513B] text-sm">
              Lacak Pesanan
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
