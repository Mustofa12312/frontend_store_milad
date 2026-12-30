import { Gift, Home, LayoutGrid, ShoppingBag, Truck } from 'lucide-react';
import { NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { useStoreConfig } from '../../hooks/useStoreQueries';
import { useCartStore } from '../../stores/useCartStore';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { data: config } = useStoreConfig();
  const totalItems = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const trackingEnabled = config?.order_tracking_enabled !== false;

  // Sembunyikan bottom nav di halaman detail produk & checkout agar tidak bertumpuk dengan tombol aksi beli
  if (pathname.startsWith('/products/') || pathname === '/checkout') {
    return null;
  }

  const isBundleFilter = pathname === '/products' && searchParams.get('bundle') === '1';
  const isCatalogAll = pathname === '/products' && searchParams.get('bundle') !== '1';

  const baseItem =
    'flex-1 flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition-colors';

  return (
    <nav
      aria-label="Navigasi Bawah Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(19,70,46,0.06)]"
    >
      <div className="flex items-stretch h-16">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `${baseItem} ${isActive ? 'text-[#13462E]' : 'text-[#5C5F60] hover:text-[#13462E]'}`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`px-3 py-1 rounded-full transition-colors ${isActive ? 'bg-[#EBF3EA]' : ''}`}>
                <Home className="w-[18px] h-[18px]" />
              </span>
              <span>Beranda</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/products"
          className={() =>
            `${baseItem} ${isCatalogAll ? 'text-[#13462E]' : 'text-[#5C5F60] hover:text-[#13462E]'}`
          }
        >
          <span className={`px-3 py-1 rounded-full transition-colors ${isCatalogAll ? 'bg-[#EBF3EA]' : ''}`}>
            <LayoutGrid className="w-[18px] h-[18px]" />
          </span>
          <span>Katalog</span>
        </NavLink>

        <NavLink
          to="/products?bundle=1"
          className={() =>
            `${baseItem} ${isBundleFilter ? 'text-[#13462E]' : 'text-[#5C5F60] hover:text-[#13462E]'}`
          }
        >
          <span className={`px-3 py-1 rounded-full transition-colors ${isBundleFilter ? 'bg-[#EBF3EA]' : ''}`}>
            <Gift className="w-[18px] h-[18px]" />
          </span>
          <span>Paket</span>
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `${baseItem} relative ${isActive ? 'text-[#13462E]' : 'text-[#5C5F60] hover:text-[#13462E]'}`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`relative px-3 py-1 rounded-full transition-colors ${isActive ? 'bg-[#EBF3EA]' : ''}`}>
                <ShoppingBag className="w-[18px] h-[18px]" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C9A24D] text-[#191C1E] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {totalItems}
                  </span>
                )}
              </span>
              <span>Keranjang</span>
            </>
          )}
        </NavLink>

        {trackingEnabled && (
          <NavLink
            to="/tracking"
            className={({ isActive }) =>
              `${baseItem} ${isActive ? 'text-[#13462E]' : 'text-[#5C5F60] hover:text-[#13462E]'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`px-3 py-1 rounded-full transition-colors ${isActive ? 'bg-[#EBF3EA]' : ''}`}>
                  <Truck className="w-[18px] h-[18px]" />
                </span>
                <span>Lacak</span>
              </>
            )}
          </NavLink>
        )}
      </div>
    </nav>
  );
}
