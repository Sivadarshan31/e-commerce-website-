import { Router } from 'express';
import { getDashboardStats } from '../controllers/adminController.js';
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', authenticate, requireAdmin, getDashboardStats);

export default router;
