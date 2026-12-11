import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import EmptyState from '../components/EmptyState';
import { formatCurrency } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CartPage() {
  useDocumentTitle('Shopping Cart');
  const { items, subtotal, total, updateQuantity, removeFromCart } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E7E5E0] pb-6 mb-8">
        <h1 className="text-2xl font-semibold text-[#18181B]">Shopping Cart</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Review your selected items and adjust quantities before checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Browse the catalog to add items to your cart."
          actionLabel="Explore Catalog"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 bg-white border border-[#E7E5E0] rounded-lg divide-y divide-[#E7E5E0]">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <Link
                  to={`/products/${item.id}`}
                  className="h-24 w-28 shrink-0 overflow-hidden rounded-md bg-[#F3F1ED] border border-[#E7E5E0]"
                >
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#71717A]">{item.category}</p>
                  <Link
                    to={`/products/${item.id}`}
                    className="text-sm font-semibold text-[#18181B] hover:text-[#9A4E28] truncate block mt-0.5"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-[#52525B] mt-1">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-md border border-[#E7E5E0] bg-[#F9F8F6]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity for ${item.name}`}
                      className="p-1.5 text-[#18181B] hover:bg-[#F3F1ED]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= (item.stock || 999)}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity for ${item.name}`}
                      className="p-1.5 text-[#18181B] hover:bg-[#F3F1ED] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-24 text-right text-sm font-semibold text-[#18181B]">
                    {formatCurrency(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-[#71717A] hover:text-rose-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#E7E5E0] rounded-lg p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#18181B]">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="font-medium text-[#18181B]">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Shipping</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>
              <div className="border-t border-[#E7E5E0] pt-3 flex justify-between text-base font-semibold text-[#18181B]">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/products"
              className="block text-center text-xs font-medium text-[#71717A] hover:text-[#18181B]"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
