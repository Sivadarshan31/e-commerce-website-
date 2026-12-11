import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, PackageSearch, Search, XCircle } from 'lucide-react';
import { orderService } from '../services/storeService';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/LoadingState';
import StatusBadge from '../components/StatusBadge';
import ProductImage from '../components/ProductImage';
import {
  formatCurrency,
  formatDateTime,
  ORDER_PROGRESS_STEPS,
} from '../utils/formatters';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function OrderTrackingPage() {
  useDocumentTitle('Track Order');
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [lookupId, setLookupId] = useState(id || '');
  const [order, setOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');

  useEffect(() => {
    setLookupId(id || '');
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    orderService
      .myOrders()
      .then((data) => {
        if (active) setRecentOrders(data.orders || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!id) {
      setOrder(null);
      setError('');
      setLoading(false);
      return;
    }

    let active = true;
    async function loadOrder() {
      try {
        setLoading(true);
        setError('');
        const data = await orderService.getById(id);
        if (active) setOrder(data.order);
      } catch (err) {
        if (active) {
          setOrder(null);
          setError(err.message || 'Unable to find that order.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrder();
    return () => {
      active = false;
    };
  }, [id]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    if (!cleaned) return;
    navigate(`/track-order/${encodeURIComponent(cleaned)}`);
  };

  const currentStepIndex = order
    ? ORDER_PROGRESS_STEPS.indexOf(order.orderStatus)
    : -1;
  const isCancelled = order?.orderStatus === 'Cancelled';

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#E7E5E0] pb-6">
        <h1 className="text-2xl font-semibold text-[#18181B]">Order Tracking</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Enter your order ID (for example, NV-261201-DEMO01) to view real-time fulfillment progress.
        </p>

        <form onSubmit={handleLookupSubmit} className="mt-5 flex flex-col sm:flex-row gap-3 max-w-lg">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Order ID..."
              aria-label="Order ID"
              className="w-full rounded-md border border-[#E7E5E0] bg-white py-2 pl-9 pr-3 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[#18181B] px-5 py-2 text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            Track Order
          </button>
        </form>

        {recentOrders.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#71717A]">Your recent orders:</span>
            {recentOrders.slice(0, 4).map((o) => (
              <Link
                key={o.id}
                to={`/track-order/${encodeURIComponent(o.orderNumber)}`}
                className="rounded-md border border-[#E7E5E0] bg-white px-2.5 py-1 font-medium text-[#18181B] hover:border-[#18181B]"
              >
                {o.orderNumber}
              </Link>
            ))}
          </div>
        )}
      </div>

      {!isAuthenticated && (
        <div className="rounded-lg border border-[#E7E5E0] bg-white p-6 text-sm text-[#52525B]">
          Please{' '}
          <Link to="/login" className="font-medium text-[#9A4E28] hover:underline">
            sign in
          </Link>{' '}
          to view and track your orders securely. Customers can only access orders belonging to their account.
        </div>
      )}

      {loading ? (
        <LoadingState message="Fetching order status..." />
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      ) : !order && id ? null : !order ? (
        <div className="bg-white border border-[#E7E5E0] rounded-lg p-10 text-center">
          <PackageSearch className="h-8 w-8 text-[#71717A] mx-auto mb-3" />
          <p className="text-sm font-medium text-[#18181B]">No order selected</p>
          <p className="text-xs text-[#71717A] mt-1">
            Search with an order number above or select an order from your dashboard.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Overview Card */}
          <div className="bg-white border border-[#E7E5E0] rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E5E0] pb-5">
              <div>
                <p className="text-xs text-[#71717A]">Order Number</p>
                <h2 className="text-lg font-semibold text-[#18181B]">{order.orderNumber}</h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={order.orderStatus} />
                <span className="text-sm font-semibold text-[#18181B]">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>

            {/* Visual Progress Indicator */}
            {isCancelled ? (
              <div className="flex items-center gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                <XCircle className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">This order was cancelled.</p>
                  <p className="text-xs mt-0.5">
                    Any reserved stock has been returned to inventory.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-5 gap-2">
                  {ORDER_PROGRESS_STEPS.map((step, index) => {
                    const completed = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    return (
                      <div key={step} className="flex flex-col items-center text-center">
                        <div className="flex items-center w-full">
                          <div
                            className={`h-0.5 flex-1 ${
                              index === 0
                                ? 'bg-transparent'
                                : index <= currentStepIndex
                                  ? 'bg-[#18181B]'
                                  : 'bg-[#E7E5E0]'
                            }`}
                          />
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                              completed
                                ? 'bg-[#18181B] border-[#18181B] text-white'
                                : 'bg-white border-[#E7E5E0] text-[#71717A]'
                            } ${isCurrent ? 'ring-4 ring-[#9A4E28]/15' : ''}`}
                          >
                            {completed ? <Check className="h-3.5 w-3.5" /> : index + 1}
                          </div>
                          <div
                            className={`h-0.5 flex-1 ${
                              index === ORDER_PROGRESS_STEPS.length - 1
                                ? 'bg-transparent'
                                : index < currentStepIndex
                                  ? 'bg-[#18181B]'
                                  : 'bg-[#E7E5E0]'
                            }`}
                          />
                        </div>
                        <span
                          className={`mt-2 text-[11px] sm:text-xs font-medium ${
                            completed ? 'text-[#18181B]' : 'text-[#71717A]'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Status History */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="border-t border-[#E7E5E0] pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-3">
                  Order Timeline
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {order.statusHistory.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="text-[#18181B]">{entry.note}</span>
                      </div>
                      <span className="text-[#71717A] shrink-0">
                        {formatDateTime(entry.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Items & Shipping */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 bg-white border border-[#E7E5E0] rounded-lg p-6">
              <h3 className="text-sm font-semibold text-[#18181B] mb-4">Items in Order</h3>
              <div className="divide-y divide-[#E7E5E0]">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center gap-3">
                    <div className="h-14 w-16 rounded bg-[#F3F1ED] border border-[#E7E5E0] overflow-hidden shrink-0">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#18181B] truncate">{item.name}</p>
                      <p className="text-xs text-[#71717A]">
                        {formatCurrency(item.price)} &times; {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#18181B]">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 bg-white border border-[#E7E5E0] rounded-lg p-6 space-y-4 text-sm">
              <div>
                <h3 className="font-semibold text-[#18181B] mb-1.5">Shipping Details</h3>
                <p className="text-[#52525B]">{order.shippingAddress?.fullName}</p>
                <p className="text-[#52525B]">{order.shippingAddress?.phone}</p>
                <p className="text-[#52525B]">{order.shippingAddress?.email}</p>
                <p className="text-[#52525B] mt-1">
                  {order.shippingAddress?.address}, {order.shippingAddress?.city}{' '}
                  {order.shippingAddress?.postalCode}
                </p>
              </div>
              <div className="border-t border-[#E7E5E0] pt-4">
                <h3 className="font-semibold text-[#18181B] mb-1.5">Payment</h3>
                <p className="text-[#52525B]">Method: {order.paymentMethod}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[#52525B]">Status:</span>
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
