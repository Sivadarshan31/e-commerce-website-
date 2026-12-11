import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, X } from 'lucide-react';
import { orderService } from '../../services/storeService';
import LoadingState from '../../components/LoadingState';
import StatusBadge from '../../components/StatusBadge';
import ProductImage from '../../components/ProductImage';
import {
  ALL_ORDER_STATUSES,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../../utils/formatters';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function AdminOrdersPage() {
  useDocumentTitle('Admin — Orders');
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = async (status = statusFilter) => {
    try {
      setLoading(true);
      const data = await orderService.listAll(status);
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter);
  }, [statusFilter]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setNextStatus(order.orderStatus);
    setStatusNote('');
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setUpdating(true);
      const data = await orderService.updateStatus(selectedOrder.id, {
        status: nextStatus,
        note: statusNote.trim(),
      });
      toast.success(data.message || 'Order status updated.');
      setSelectedOrder(data.order);
      setStatusNote('');
      await loadOrders(statusFilter);
    } catch (err) {
      toast.error(err.message || 'Failed to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#18181B]">Order Management</h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Monitor customer orders, review delivery info, and update fulfillment statuses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...ALL_ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-[#18181B] text-white'
                  : 'bg-white border border-[#E7E5E0] text-[#52525B] hover:border-[#18181B]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading orders..." />
      ) : (
        <div className="bg-white border border-[#E7E5E0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F9F8F6] border-b border-[#E7E5E0] text-xs uppercase tracking-wider text-[#71717A]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Order ID</th>
                  <th className="px-5 py-3.5 font-medium">Customer</th>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium">Items</th>
                  <th className="px-5 py-3.5 font-medium">Total</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-[#71717A]">
                      No orders found for "{statusFilter}".
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F9F8F6]/60">
                      <td className="px-5 py-4 font-semibold text-[#18181B]">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#18181B]">
                          {order.shippingAddress?.fullName || order.customerName}
                        </p>
                        <p className="text-xs text-[#71717A]">
                          {order.shippingAddress?.email || order.customerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[#52525B]">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4 text-[#52525B]">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#18181B]">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openOrderModal(order)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F1ED]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail & Status Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="bg-white border border-[#E7E5E0] rounded-lg w-full max-w-2xl p-6 space-y-6 my-8">
            <div className="flex items-start justify-between border-b border-[#E7E5E0] pb-4">
              <div>
                <p className="text-xs text-[#71717A]">Order Details</p>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Placed {formatDateTime(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="p-1 text-[#71717A] hover:text-[#18181B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Customer & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-md bg-[#F9F8F6] border border-[#E7E5E0] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                  Customer &amp; Delivery
                </p>
                <p className="font-medium text-[#18181B]">
                  {selectedOrder.shippingAddress?.fullName}
                </p>
                <p className="text-xs text-[#52525B]">{selectedOrder.shippingAddress?.email}</p>
                <p className="text-xs text-[#52525B]">{selectedOrder.shippingAddress?.phone}</p>
                <p className="text-xs text-[#52525B] mt-2">
                  {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.city}{' '}
                  {selectedOrder.shippingAddress?.postalCode}
                </p>
              </div>

              <div className="rounded-md bg-[#F9F8F6] border border-[#E7E5E0] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                  Order Summary
                </p>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#52525B]">Current Status</span>
                  <StatusBadge status={selectedOrder.orderStatus} />
                </div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#52525B]">Payment Method</span>
                  <span className="font-medium text-[#18181B]">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#52525B]">Payment Status</span>
                  <StatusBadge status={selectedOrder.paymentStatus} />
                </div>
                <div className="flex items-center justify-between text-sm font-semibold text-[#18181B] border-t border-[#E7E5E0] pt-2 mt-2">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                Items
              </h3>
              <div className="border border-[#E7E5E0] rounded-md divide-y divide-[#E7E5E0]">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="p-3 flex items-center gap-3">
                    <div className="h-11 w-14 rounded bg-[#F3F1ED] overflow-hidden shrink-0">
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

            {/* Update Status Form */}
            <form
              onSubmit={handleStatusUpdate}
              className="border-t border-[#E7E5E0] pt-4 space-y-3"
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Update Order Status
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="rounded-md border border-[#E7E5E0] px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:outline-none"
                >
                  {ALL_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional status note (e.g. Tracking #)..."
                  className="sm:col-span-2 rounded-md border border-[#E7E5E0] px-3 py-2 text-sm focus:border-[#18181B] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-md border border-[#E7E5E0] px-4 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F3F1ED]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-md bg-[#18181B] px-5 py-2 text-sm font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </form>

            {/* Status History */}
            {selectedOrder.statusHistory?.length > 0 && (
              <div className="border-t border-[#E7E5E0] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                  Order History
                </h3>
                <ul className="space-y-2 text-xs">
                  {selectedOrder.statusHistory.map((h) => (
                    <li
                      key={h.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge status={h.status} />
                        <span className="text-[#18181B]">{h.note}</span>
                      </div>
                      <span className="text-[#71717A]">{formatDateTime(h.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
