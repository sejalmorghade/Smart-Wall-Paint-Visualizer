import { Router } from 'express';
import {
  getColors,
  getColorById,
  createColor,
  updateColor,
  removeColor,
} from '../controllers/colorController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getColors);
router.get('/:colorId', getColorById);
router.post('/', requireRole('admin'), createColor);
router.put('/:colorId', requireRole('admin'), updateColor);
router.delete('/:colorId', requireRole('admin'), removeColor);

export default router;
