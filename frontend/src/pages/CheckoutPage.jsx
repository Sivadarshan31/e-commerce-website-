import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Banknote, Lock, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/storeService';
import ProductImage from '../components/ProductImage';
import EmptyState from '../components/EmptyState';
import { formatCurrency } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CheckoutPage() {
  useDocumentTitle('Checkout');
  const { user } = useAuth();
  const { items, subtotal, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
        },
      };

      const data = await orderService.create(payload);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${data.order.orderNumber}`, {
        state: { order: data.order },
      });
    } catch (err) {
      toast.error(err.message || 'Could not place your order. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E7E5E0] pb-6 mb-8">
        <h1 className="text-2xl font-semibold text-[#18181B]">Checkout</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Enter your delivery details to complete your Cash on Delivery order.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Details */}
          <div className="bg-white border border-[#E7E5E0] rounded-lg p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#18181B]">Delivery Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fullName" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Customer Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Alex Morgan"
                  className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="alex@example.com"
                  className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-medium text-[#18181B] mb-1.5">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                minLength={7}
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 (415) 555-0142"
                className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="address" className="block text-xs font-medium text-[#18181B] mb-1.5">
                Delivery Street Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                required
                minLength={5}
                value={form.address}
                onChange={handleChange}
                placeholder="418 Valencia Street, Apt 4B"
                className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  required
                  minLength={2}
                  value={form.city}
                  onChange={handleChange}
                  placeholder="San Francisco"
                  className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Postal Code
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  required
                  minLength={3}
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="94103"
                  className="w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white border border-[#E7E5E0] rounded-lg p-6">
            <h2 className="text-base font-semibold text-[#18181B] mb-3">Payment Method</h2>
            <div className="flex items-start gap-3 rounded-md border border-[#18181B] bg-[#F9F8F6] p-4">
              <Banknote className="h-5 w-5 text-[#9A4E28] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#18181B]">Cash on Delivery</p>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Pay in cash when your order is delivered to your shipping address.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E7E5E0] rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#18181B]">Order Summary</h2>
            <Link to="/cart" className="text-xs font-medium text-[#9A4E28] hover:underline">
              Edit Cart
            </Link>
          </div>

          <div className="divide-y divide-[#E7E5E0] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-3">
                <div className="h-14 w-16 shrink-0 rounded bg-[#F3F1ED] border border-[#E7E5E0] overflow-hidden">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#18181B] truncate">{item.name}</p>
                  <p className="text-xs text-[#71717A]">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium text-[#18181B]">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E7E5E0] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#52525B]">
              <span>Delivery</span>
              <span className="text-emerald-700 font-medium">Free</span>
            </div>
            <div className="border-t border-[#E7E5E0] pt-3 flex justify-between text-base font-semibold text-[#18181B]">
              <span>Total Amount</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] px-5 py-3 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60 transition-colors"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
