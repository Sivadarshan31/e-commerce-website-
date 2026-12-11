import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#9A4E28]' : 'text-[#52525B] hover:text-[#18181B]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E7E5E0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#18181B] text-white text-sm font-bold tracking-tight">
                N
              </span>
              <span className="text-base font-semibold tracking-tight text-[#18181B]">
                NOVA STORE
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/products" className={navLinkClass}>
                Catalog
              </NavLink>
              <NavLink to="/track-order" className={navLinkClass}>
                Track Order
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/dashboard" className={navLinkClass}>
                  My Orders
                </NavLink>
              )}
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-md border border-[#E7E5E0] bg-[#F9F8F6] py-1.5 pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9A4E28] px-1.5 text-[11px] font-semibold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
                  >
                    {isAdmin ? (
                      <LayoutDashboard className="h-4 w-4 text-[#9A4E28]" />
                    ) : (
                      <User className="h-4 w-4 text-[#71717A]" />
                    )}
                    <span className="max-w-[120px] truncate">{user?.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Log out"
                    className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E0] px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F3F1ED] hover:text-[#18181B] transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-md px-3 py-1.5 text-sm font-medium text-[#52525B] hover:text-[#18181B] transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-md bg-[#18181B] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center rounded-md border border-[#E7E5E0] p-2 text-[#18181B] hover:bg-[#F3F1ED]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E7E5E0] py-4 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-md border border-[#E7E5E0] bg-[#F9F8F6] py-2 pl-9 pr-3 text-sm text-[#18181B] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </form>

            <div className="flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
              >
                Home
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
              >
                Catalog
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
              >
                <PackageSearch className="h-4 w-4 text-[#71717A]" />
                Track Order
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-2 py-1.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
                  >
                    Account Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-md px-2 py-1.5 text-sm font-medium text-[#9A4E28] hover:bg-[#F3F1ED]"
                    >
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left rounded-md px-2 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-md border border-[#E7E5E0] py-2 text-sm font-medium text-[#18181B]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-md bg-[#18181B] py-2 text-sm font-medium text-white"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
