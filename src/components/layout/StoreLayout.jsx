import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function StoreLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6EF] text-[#252925]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
