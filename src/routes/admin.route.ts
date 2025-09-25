import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { UserRole } from '@prisma/client';
import { getDashboardStats, getAllUsers, getOrderByIdForAdmin } from '../controller/admin.controller';

const router = Router();

// Toutes les routes admin sont protégées et nécessitent le rôle ADMINISTRATEUR
router.use(protect, authorize(UserRole.ADMINISTRATEUR));

router.get('/stats',  getDashboardStats);
router.get('/users', getAllUsers);
router.get('/orders/:id', getOrderByIdForAdmin);
// Ajouter d'autres routes admin ici (ex: /users/:id/suspend, /orders/:id/cancel)

export default router;
