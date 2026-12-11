import * as productModel from '../models/productModel.js';
import * as orderModel from '../models/orderModel.js';
import * as userModel from '../models/userModel.js';

export async function getDashboardStats(req, res, next) {
  try {
    const [totalProducts, totalUsers, orderMetrics, recentOrders] = await Promise.all([
      productModel.countProducts(),
      userModel.countUsers(),
      orderModel.getOrderMetrics(),
      orderModel.findAll({ limit: 8 }),
    ]);

    res.json({
      metrics: {
        totalProducts,
        totalUsers,
        totalOrders: orderMetrics.totalOrders,
        pendingOrders: orderMetrics.pendingOrders,
        totalRevenue: orderMetrics.totalRevenue,
      },
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
}
