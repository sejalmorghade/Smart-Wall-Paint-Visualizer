import { Router } from 'express';
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateWallSelection,
  updateRegionSettings,
  saveDesignVersion,
  getSavedDesigns,
  getSavedDesignById,
} from '../controllers/projectController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { singleImageUpload } from '../middleware/uploadMiddleware.js';
import { uploadRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(authenticate);

router.post('/', uploadRateLimiter, singleImageUpload('image'), createProject);
router.get('/', getUserProjects);
router.get('/:projectId', getProjectById);
router.patch('/:projectId/selection', updateWallSelection);
router.patch('/:projectId/regions/:regionId/settings', updateRegionSettings);
router.post('/:projectId/designs', uploadRateLimiter, singleImageUpload('image'), saveDesignVersion);
router.get('/:projectId/designs', getSavedDesigns);
router.get('/:projectId/designs/:designId', getSavedDesignById);

export default router;
