import { Router } from 'express';
import { createOrder, getOrderById, getMyOrders, acceptOrder, updateOrderStatus } from '../controller/order.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

// Seuls les expéditeurs peuvent créer des commandes
router.post('/', protect, authorize(UserRole.EXPEDITEUR), createOrder);

// Tous les utilisateurs authentifiés peuvent voir leurs propres commandes
router.get('/my-orders', protect, getMyOrders);

// Tous les utilisateurs authentifiés peuvent voir le détail d'une commande
router.get('/:id', protect, getOrderById);

// Seuls les livreurs peuvent accepter une commande
router.patch('/:id/accept', protect, authorize(UserRole.LIVREUR), acceptOrder);

// Seuls les livreurs peuvent mettre à jour le statut d'une commande qu'ils ont acceptée
router.patch('/:id/status', protect, authorize(UserRole.LIVREUR), updateOrderStatus);


export default router;
