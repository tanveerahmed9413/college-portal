import { Router } from 'express';
import { login, me, updateMe, changePassword, forgotPassword, resetPassword } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.middleware.js';
import { loginRules, forgotRules, resetRules, passwordRules } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', authLimiter, loginRules, validate, login);
router.post('/forgot-password', authLimiter, forgotRules, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetRules, validate, resetPassword);
router.get('/me', protect, me);
router.put('/me', protect, updateMe);
router.put('/password', protect, passwordRules, validate, changePassword);

export default router;
