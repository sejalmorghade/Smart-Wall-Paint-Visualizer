import { Router } from 'express';
import {
  getAdminDashboard,
  getAdminActivity,
  getAdminSavedDesigns,
  getSystemConfigurations,
  updateSystemConfiguration,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/activity', getAdminActivity);
router.get('/saved-designs', getAdminSavedDesigns);
router.get('/configurations', getSystemConfigurations);
router.patch('/configurations/:configId', updateSystemConfiguration);

export default router;
