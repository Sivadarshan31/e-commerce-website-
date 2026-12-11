import crypto from 'node:crypto';
import { getClient, query } from '../config/db.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NV-${datePart}-${randomPart}`;
}

export function mapOrderRow(row, items = [], statusHistory = []) {
  if (!row) return null;
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name || row.shipping_address?.fullName || null,
    customerEmail: row.customer_email || row.shipping_address?.email || null,
    shippingAddress: row.shipping_address,
    totalAmount: Number(row.total_amount),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.product_name,
      image: item.product_image,
      price: Number(item.unit_price),
      quantity: item.quantity,
      lineTotal: Number((Number(item.unit_price) * item.quantity).toFixed(2)),
    })),
    statusHistory: statusHistory.map((h) => ({
      id: h.id,
      status: h.status,
      note: h.note,
      changedByName: h.changed_by_name || null,
      createdAt: h.created_at,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function attachOrderDetails(orderRows) {
  if (orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);

  const [itemsRes, historyRes] = await Promise.all([
    query(
      `SELECT id, order_id, product_id, product_name, product_image, unit_price, quantity
       FROM order_items
       WHERE order_id = ANY($1)
       ORDER BY id ASC`,
      [orderIds]
    ),
    query(
      `SELECT h.id, h.order_id, h.status, h.note, h.created_at, u.name AS changed_by_name
       FROM order_status_history h
       LEFT JOIN users u ON u.id = h.changed_by
       WHERE h.order_id = ANY($1)
       ORDER BY h.created_at ASC, h.id ASC`,
      [orderIds]
    ),
  ]);

  const itemsByOrder = new Map();
  for (const item of itemsRes.rows) {
    if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
    itemsByOrder.get(item.order_id).push(item);
  }

  const historyByOrder = new Map();
  for (const entry of historyRes.rows) {
    if (!historyByOrder.has(entry.order_id)) historyByOrder.set(entry.order_id, []);
    historyByOrder.get(entry.order_id).push(entry);
  }

  return orderRows.map((row) =>
    mapOrderRow(row, itemsByOrder.get(row.id) || [], historyByOrder.get(row.id) || [])
  );
}

export async function createOrderTransaction({ userId, items, shippingAddress }) {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Merge duplicate productIds in the payload safely
    const mergedMap = new Map();
    for (const rawItem of items) {
      const productId = Number(rawItem.productId);
      const quantity = Number(rawItem.quantity);
      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        const err = new Error('Each cart item must have a valid productId and positive integer quantity.');
        err.statusCode = 400;
        throw err;
      }
      mergedMap.set(productId, (mergedMap.get(productId) || 0) + quantity);
    }

    const productIds = Array.from(mergedMap.keys()).sort((a, b) => a - b);
    if (productIds.length === 0) {
      const err = new Error('Order must contain at least one item.');
      err.statusCode = 400;
      throw err;
    }

    // Lock rows in consistent ID order to prevent overselling and deadlocks
    const productsRes = await client.query(
      `SELECT id, name, price, image, stock
       FROM products
       WHERE id = ANY($1)
       ORDER BY id ASC
       FOR UPDATE`,
      [productIds]
    );

    const productById = new Map(productsRes.rows.map((p) => [p.id, p]));
    let totalAmount = 0;
    const verifiedItems = [];

    for (const productId of productIds) {
      const requestedQty = mergedMap.get(productId);
      const product = productById.get(productId);

      if (!product) {
        const err = new Error(`Product #${productId} no longer exists.`);
        err.statusCode = 404;
        throw err;
      }

      if (product.stock < requestedQty) {
        const err = new Error(
          product.stock === 0
            ? `"${product.name}" is currently out of stock.`
            : `Only ${product.stock} unit(s) of "${product.name}" available in stock.`
        );
        err.statusCode = 400;
        throw err;
      }

      const unitPrice = Number(product.price);
      totalAmount += unitPrice * requestedQty;

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        unitPrice,
        quantity: requestedQty,
      });

      await client.query(`UPDATE products SET stock = stock - $1 WHERE id = $2`, [
        requestedQty,
        product.id,
      ]);
    }

    totalAmount = Number(totalAmount.toFixed(2));
    const orderNumber = generateOrderNumber();

    const orderRes = await client.query(
      `INSERT INTO orders (
         order_number, user_id, shipping_address, total_amount,
         payment_method, payment_status, order_status
       )
       VALUES ($1, $2, $3::jsonb, $4, 'Cash on Delivery', 'Pending', 'Pending')
       RETURNING *`,
      [orderNumber, userId, JSON.stringify(shippingAddress), totalAmount]
    );

    const orderRow = orderRes.rows[0];

    for (const item of verifiedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderRow.id, item.productId, item.name, item.image, item.unitPrice, item.quantity]
      );
    }

    await client.query(
      `INSERT INTO order_status_history (order_id, status, note, changed_by)
       VALUES ($1, 'Pending', 'Order placed via Cash on Delivery.', $2)`,
      [orderRow.id, userId]
    );

    await client.query('COMMIT');
    return await findById(orderRow.id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function findByUserId(userId) {
  const result = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.user_id = $1
     ORDER BY o.created_at DESC, o.id DESC`,
    [userId]
  );
  return attachOrderDetails(result.rows);
}

export async function findAll({ status, limit } = {}) {
  const params = [];
  const conditions = [];

  if (status && status !== 'All') {
    params.push(status);
    conditions.push(`o.order_status = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let limitClause = '';
  if (limit && Number.isInteger(Number(limit)) && Number(limit) > 0) {
    params.push(Number(limit));
    limitClause = `LIMIT $${params.length}`;
  }

  const result = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ${whereClause}
     ORDER BY o.created_at DESC, o.id DESC
     ${limitClause}`,
    params
  );

  return attachOrderDetails(result.rows);
}

export async function findById(identifier) {
  const str = String(identifier ?? '').trim();
  const isNumeric = /^\d+$/.test(str);

  const result = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE ${isNumeric ? 'o.id = $1' : 'UPPER(o.order_number) = UPPER($1)'}
     LIMIT 1`,
    [isNumeric ? Number(str) : str]
  );

  const detailed = await attachOrderDetails(result.rows);
  return detailed[0] || null;
}

export async function updateOrderStatus({ id, status, note, adminUserId }) {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const existingRes = await client.query(
      `SELECT id, order_status, payment_status FROM orders WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      const err = new Error('Order not found.');
      err.statusCode = 404;
      throw err;
    }

    const previousStatus = existing.order_status;
    let nextPaymentStatus = existing.payment_status;
    if (status === 'Delivered') {
      nextPaymentStatus = 'Paid';
    } else if (status === 'Cancelled') {
      nextPaymentStatus = 'Cancelled';
    } else if (existing.payment_status === 'Cancelled' && status !== 'Cancelled') {
      nextPaymentStatus = 'Pending';
    }

    // Restore product stock if transitioning into Cancelled from a non-cancelled state
    if (previousStatus !== 'Cancelled' && status === 'Cancelled') {
      const itemsRes = await client.query(
        `SELECT product_id, quantity FROM order_items WHERE order_id = $1 AND product_id IS NOT NULL`,
        [id]
      );
      for (const item of itemsRes.rows) {
        await client.query(`UPDATE products SET stock = stock + $1 WHERE id = $2`, [
          item.quantity,
          item.product_id,
        ]);
      }
    }

    await client.query(
      `UPDATE orders
       SET order_status = $1,
           payment_status = $2
       WHERE id = $3`,
      [status, nextPaymentStatus, id]
    );

    const historyNote =
      note && note.trim()
        ? note.trim()
        : `Order status updated from ${previousStatus} to ${status}.`;

    await client.query(
      `INSERT INTO order_status_history (order_id, status, note, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [id, status, historyNote, adminUserId]
    );

    await client.query('COMMIT');
    return await findById(id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getOrderMetrics() {
  const result = await query(`
    SELECT
      COUNT(*)::int AS total_orders,
      COUNT(*) FILTER (WHERE order_status = 'Pending')::int AS pending_orders,
      COALESCE(SUM(total_amount) FILTER (WHERE order_status <> 'Cancelled'), 0)::numeric(12,2) AS total_revenue
    FROM orders
  `);
  const row = result.rows[0];
  return {
    totalOrders: row.total_orders,
    pendingOrders: row.pending_orders,
    totalRevenue: Number(row.total_revenue),
  };
}
