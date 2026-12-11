import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, PackageSearch } from 'lucide-react';
import { orderService } from '../services/storeService';
import LoadingState from '../components/LoadingState';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function OrderConfirmationPage() {
  useDocumentTitle('Order Confirmed');
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    let active = true;
    async function fetchOrder() {
      try {
        setLoading(true);
        const data = await orderService.getById(id);
        if (active) setOrder(data.order);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load order confirmation.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchOrder();
    return () => {
      active = false;
    };
  }, [id, order]);

  if (loading) return <LoadingState message="Loading order confirmation..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-rose-700">{error || 'Order not found.'}</p>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex items-center rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-white"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E7E5E0] rounded-lg p-6 sm:p-10">
        <div className="flex items-start gap-4 border-b border-[#E7E5E0] pb-6">
          <CheckCircle2 className="h-9 w-9 text-emerald-700 shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Order Confirmed
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#18181B]">
              Thank you for your order, {order.shippingAddress?.fullName}
            </h1>
            <p className="mt-1 text-sm text-[#71717A]">
              Placed on {formatDateTime(order.createdAt)} via {order.paymentMethod}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-b border-[#E7E5E0] text-sm">
          <div>
            <p className="text-xs text-[#71717A]">Order ID</p>
            <p className="mt-1 font-semibold text-[#18181B]">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-[#71717A]">Current Status</p>
            <div className="mt-1">
              <StatusBadge status={order.orderStatus} />
            </div>
          </div>
          <div>
            <p className="text-xs text-[#71717A]">Total Amount</p>
            <p className="mt-1 font-semibold text-[#18181B]">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
        </div>

        <div className="py-6 border-b border-[#E7E5E0]">
          <h2 className="text-sm font-semibold text-[#18181B] mb-3">Items Ordered</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-[#52525B]">
                  {item.name} &times; {item.quantity}
                </span>
                <span className="font-medium text-[#18181B]">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="py-6 text-sm">
          <h2 className="font-semibold text-[#18181B] mb-1.5">Delivery Address</h2>
          <p className="text-[#52525B]">
            {order.shippingAddress?.fullName} &bull; {order.shippingAddress?.phone}
          </p>
          <p className="text-[#52525B]">
            {order.shippingAddress?.address}, {order.shippingAddress?.city}{' '}
            {order.shippingAddress?.postalCode}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to={`/track-order/${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex items-center gap-2 rounded-md bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            <PackageSearch className="h-4 w-4" />
            Track Order
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-md border border-[#E7E5E0] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED] transition-colors"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
