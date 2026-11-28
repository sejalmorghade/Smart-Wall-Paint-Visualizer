import { Router } from 'express';
import {
  getPatterns,
  getPatternById,
  createPattern,
  updatePattern,
  removePattern,
} from '../controllers/patternController.js';
import { authenticate, requireRole } from '../middleware/authMiddleware.js';
import { singleImageUpload } from '../middleware/uploadMiddleware.js';
import { uploadRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(authenticate);

router.get('/', getPatterns);
router.get('/:patternId', getPatternById);
router.post('/', requireRole('admin'), uploadRateLimiter, singleImageUpload('image'), createPattern);
router.put('/:patternId', requireRole('admin'), uploadRateLimiter, singleImageUpload('image'), updatePattern);
router.delete('/:patternId', requireRole('admin'), removePattern);

export default router;
