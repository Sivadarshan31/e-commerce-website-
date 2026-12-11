import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#18181B] text-white'
        : 'text-[#52525B] hover:bg-[#F3F1ED] hover:text-[#18181B]'
    }`;

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#E7E5E0] flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#E7E5E0]">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#18181B] text-white text-xs font-bold">
              N
            </span>
            <div>
              <p className="text-sm font-semibold text-[#18181B] leading-none">NOVA STORE</p>
              <p className="text-[11px] text-[#71717A] mt-0.5">Admin Console</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1 text-[#71717A] hover:text-[#18181B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavLink
            to="/admin"
            end
            onClick={() => setSidebarOpen(false)}
            className={navClass}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/products"
            onClick={() => setSidebarOpen(false)}
            className={navClass}
          >
            <Package className="h-4 w-4" />
            Products
          </NavLink>
          <NavLink
            to="/admin/orders"
            onClick={() => setSidebarOpen(false)}
            className={navClass}
          >
            <ClipboardList className="h-4 w-4" />
            Orders
          </NavLink>
        </nav>

        <div className="border-t border-[#E7E5E0] p-4 space-y-2">
          <div className="px-2 py-1">
            <p className="text-xs font-medium text-[#18181B] truncate">{user?.name}</p>
            <p className="text-[11px] text-[#71717A] truncate">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-[#52525B] hover:bg-[#F3F1ED] hover:text-[#18181B] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E7E5E0] px-4 sm:px-6 flex items-center justify-between lg:justify-end">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="lg:hidden inline-flex items-center gap-2 rounded-md border border-[#E7E5E0] px-3 py-1.5 text-sm font-medium text-[#18181B]"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="text-xs font-medium text-[#71717A]">
            Signed in as <strong className="text-[#18181B]">{user?.role}</strong>
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
