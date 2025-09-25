import { Router } from 'express';
import { updateLocation, updateStatus } from '../controller/driver.controller';
import { protect } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

// Routes protégées pour les livreurs
router.use(protect, authorize(UserRole.LIVREUR));

router.patch('/location', updateLocation);
router.patch('/status', updateStatus);

export default router;
