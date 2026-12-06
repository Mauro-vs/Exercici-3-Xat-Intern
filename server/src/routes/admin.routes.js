import { Router } from 'express';
import { getStats, listAllUsers, updateUserRole } from '../controllers/admin.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Todas las rutas de aquí exigen sesión + rol admin
router.use(requireAuth, requireAdmin);

router.get('/stats', getStats);
router.get('/users', listAllUsers);
router.patch('/users/:id/role', updateUserRole);

export default router;
