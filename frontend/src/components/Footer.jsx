import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#E7E5E0] bg-white mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#18181B] text-white text-xs font-bold">
                N
              </span>
              <span className="text-sm font-semibold tracking-tight text-[#18181B]">
                NOVA STORE
              </span>
            </Link>
            <p className="mt-3 text-sm text-[#71717A] leading-relaxed">
              Curated everyday essentials across electronics, apparel, accessories, and modern home goods.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Shop
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#52525B]">
              <li>
                <Link to="/products" className="hover:text-[#18181B]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Electronics" className="hover:text-[#18181B]">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/products?category=Fashion" className="hover:text-[#18181B]">
                  Fashion
                </Link>
              </li>
              <li>
                <Link to="/products?category=Accessories" className="hover:text-[#18181B]">
                  Accessories
                </Link>
              </li>
              <li>
                <Link to="/products?category=Home%20%26%20Living" className="hover:text-[#18181B]">
                  Home &amp; Living
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Customer Care
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#52525B]">
              <li>
                <Link to="/track-order" className="hover:text-[#18181B]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#18181B]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#18181B]">
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#18181B]">
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#52525B]">
              <li>
                <Link to="/login" className="hover:text-[#18181B]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#18181B]">
                  Create Account
                </Link>
              </li>
              <li>
                <span className="text-[#71717A]">Payment: Cash on Delivery</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E7E5E0] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#71717A]">
          <p>&copy; {new Date().getFullYear()} NOVA STORE. All rights reserved.</p>
          <p>Built with React, Express &amp; PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
