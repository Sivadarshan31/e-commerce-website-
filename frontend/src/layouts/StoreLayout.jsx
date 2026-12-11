import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function StoreLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#18181B]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
