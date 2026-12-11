import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/storeService';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function UserDashboardPage() {
  useDocumentTitle('My Account');
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      try {
        setLoading(true);
        const data = await orderService.myOrders();
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load order history.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome & Profile */}
      <div className="bg-white border border-[#E7E5E0] rounded-lg p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F1ED] text-[#18181B] shrink-0">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#18181B]">
              Welcome back, {user?.name}
            </h1>
            <p className="text-sm text-[#71717A] mt-0.5">{user?.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#71717A]">
              <span>
                Account Role: <strong className="text-[#18181B] capitalize">{user?.role}</strong>
              </span>
              <span>&bull;</span>
              <span>Member since {formatDate(user?.createdAt)}</span>
            </div>
          </div>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] transition-colors self-start md:self-auto"
        >
          Browse Catalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Order History */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#18181B]">Previous Orders</h2>
          <span className="text-xs text-[#71717A]">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        </div>

        {loading ? (
          <LoadingState message="Loading your orders..." />
        ) : error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders placed yet"
            description="Once you complete checkout, your orders and tracking status will appear here."
            actionLabel="Start Shopping"
            actionTo="/products"
          />
        ) : (
          <div className="bg-white border border-[#E7E5E0] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F9F8F6] border-b border-[#E7E5E0] text-xs uppercase tracking-wider text-[#71717A]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Order ID</th>
                    <th className="px-5 py-3.5 font-medium">Date</th>
                    <th className="px-5 py-3.5 font-medium">Items</th>
                    <th className="px-5 py-3.5 font-medium">Total</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E0]">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F9F8F6]/60">
                      <td className="px-5 py-4 font-semibold text-[#18181B]">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-4 text-[#52525B]">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4 text-[#52525B]">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                      </td>
                      <td className="px-5 py-4 font-medium text-[#18181B]">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/track-order/${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
                        >
                          View Order Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
