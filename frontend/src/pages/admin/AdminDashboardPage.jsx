import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Package, ShoppingCart, Users } from 'lucide-react';
import { adminService } from '../../services/storeService';
import LoadingState from '../../components/LoadingState';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard');
  const [metrics, setMetrics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        setLoading(true);
        const data = await adminService.dashboard();
        if (!active) return;
        setMetrics(data.metrics);
        setRecentOrders(data.recentOrders || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard metrics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingState message="Loading dashboard data..." />;

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Products',
      value: metrics?.totalProducts ?? 0,
      icon: Package,
    },
    {
      label: 'Total Orders',
      value: metrics?.totalOrders ?? 0,
      icon: ShoppingCart,
    },
    {
      label: 'Pending Orders',
      value: metrics?.pendingOrders ?? 0,
      icon: Clock,
    },
    {
      label: 'Registered Users',
      value: metrics?.totalUsers ?? 0,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#18181B]">Dashboard</h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Live overview of catalog inventory, orders, and registered customers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="rounded-md border border-[#E7E5E0] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
          >
            Manage Products
          </Link>
          <Link
            to="/admin/orders"
            className="rounded-md bg-[#18181B] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#E7E5E0] rounded-lg p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#71717A]">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold text-[#18181B]">{card.value}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F3F1ED] text-[#18181B]">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <section className="bg-white border border-[#E7E5E0] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E7E5E0] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#18181B]">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#9A4E28] hover:underline"
          >
            View all orders
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#71717A]">No orders have been placed yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F9F8F6] border-b border-[#E7E5E0] text-xs uppercase tracking-wider text-[#71717A]">
                <tr>
                  <th className="px-6 py-3 font-medium">Order ID</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F9F8F6]/60">
                    <td className="px-6 py-3.5 font-semibold text-[#18181B]">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[#18181B]">{order.customerName}</p>
                      <p className="text-xs text-[#71717A]">{order.customerEmail}</p>
                    </td>
                    <td className="px-6 py-3.5 text-[#52525B]">{formatDate(order.createdAt)}</td>
                    <td className="px-6 py-3.5 font-medium text-[#18181B]">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
