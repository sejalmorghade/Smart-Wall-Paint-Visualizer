import { Router } from 'express';
import {
  getAdminDashboard,
  getAdminActivity,
  getAdminSavedDesigns,
  getSystemConfigurations,
  updateSystemConfiguration,
  getAdminUsers,
  getAdminUserById,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  getAdminFeedback,
  getAdminFeedbackSummary,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.post('/users', createAdminUser);
router.get('/users/:userId', getAdminUserById);
router.put('/users/:userId', updateAdminUser);
router.delete('/users/:userId', deleteAdminUser);
router.get('/feedback/summary', getAdminFeedbackSummary);
router.get('/feedback', getAdminFeedback);
router.get('/activity', getAdminActivity);
router.get('/saved-designs', getAdminSavedDesigns);
router.get('/configurations', getSystemConfigurations);
router.patch('/configurations/:configId', updateSystemConfiguration);

export default router;
