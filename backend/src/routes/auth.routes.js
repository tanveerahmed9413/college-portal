
import { Router } from 'express';

import {
  login,
  me,
  updateMe,
  uploadAvatar,
  removeAvatar,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller.js';

import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.middleware.js';

import {
  loginRules,
  forgotRules,
  resetRules,
  passwordRules,
} from '../validators/auth.validator.js';

const router = Router();

// Authentication
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/forgot-password', authLimiter, forgotRules, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetRules, validate, resetPassword);

// Current user
router.get('/me', protect, me);
router.put('/me', protect, updateMe);

// Profile avatar - ImageKit upload
router.put(
  '/avatar',
  protect,
  upload.single('avatar'),
  uploadAvatar
);

router.delete('/avatar', protect, removeAvatar);

// Password
router.put('/password', protect, passwordRules, validate, changePassword);

export default router;
