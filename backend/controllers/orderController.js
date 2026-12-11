import * as orderModel from '../models/orderModel.js';
import { ORDER_STATUSES, parsePositiveInt, validateShippingAddress } from '../utils/validators.js';

export async function createOrder(req, res, next) {
  try {
    const { items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const { isValid, errors, data: cleanAddress } = validateShippingAddress(shippingAddress);
    if (!isValid) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const order = await orderModel.createOrderTransaction({
      userId: req.user.id,
      items,
      shippingAddress: cleanAddress,
    });

    res.status(201).json({ order, message: 'Order placed successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await orderModel.findByUserId(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      return res.status(400).json({ message: 'Order ID is required.' });
    }

    const order = await orderModel.findById(identifier);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({ message: 'You are not authorized to view this order.' });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const { status } = req.query;
    if (status && status !== 'All' && !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status filter.' });
    }

    const orders = await orderModel.findAll({ status });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Invalid order ID.' });
    }

    const status = typeof req.body.status === 'string' ? req.body.status.trim() : '';
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ORDER_STATUSES.join(', ')}.`,
      });
    }

    const order = await orderModel.updateOrderStatus({
      id,
      status,
      note,
      adminUserId: req.user.id,
    });

    res.json({ order, message: `Order status updated to ${status}.` });
  } catch (err) {
    next(err);
  }
}
