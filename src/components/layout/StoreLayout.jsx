import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { Navbar } from './Navbar';

export function StoreLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#191C1E] pb-16 md:pb-0">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
