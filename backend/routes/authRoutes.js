import { Router } from 'express';
import {
  getCsrfToken,
  register,
  login,
  getCurrentUser,
  logout,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { ensureCsrfCookie } from '../middleware/csrfMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/csrf', ensureCsrfCookie, getCsrfToken);
router.post('/register', authRateLimiter, ensureCsrfCookie, register);
router.post('/login', authRateLimiter, ensureCsrfCookie, login);
router.get('/me', authenticate, ensureCsrfCookie, getCurrentUser);
router.post('/logout', authenticate, logout);

export default router;
