import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { listNotifications, markRead, markAllRead } from '../controllers/student/communication.controller.js';

// Teeno roles (admin / faculty / student) ke liye shared - sab kuch req.user se scope hota hai
const router = Router();

router.use(protect);
router.get('/', listNotifications);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);

export default router;
