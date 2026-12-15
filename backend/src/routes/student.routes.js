import { Router } from 'express';
import { protect, authorize, can, loadProfile } from '../middleware/auth.middleware.js';
import { auditTrail } from '../middleware/audit.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import * as core from '../controllers/student/core.controller.js';
import * as assignments from '../controllers/student/assignments.controller.js';
import * as comm from '../controllers/student/communication.controller.js';

const router = Router();

router.use(protect, authorize('student'), loadProfile, auditTrail);

router.get('/dashboard', core.dashboard);
router.route('/profile').get(core.getProfile).put(core.updateProfile);

router.get('/attendance', can('attendance:view'), core.attendance);

router.get('/assignments', can('assignments:view'), assignments.list);
router.post('/assignments/:id/submit', can('assignments:submit'), upload.single('file'), assignments.submit);

router.get('/materials', can('materials:view'), core.materials);
router.get('/subjects', core.subjects);
router.get('/fees', can('fees:view'), core.fees);
router.get('/timetable', core.timetable);
router.get('/events', core.events);
router.get('/notices', core.notices);
router.get('/marks', core.marks);

router.get('/notifications', comm.listNotifications);
router.put('/notifications/read-all', comm.markAllRead);
router.put('/notifications/:id/read', comm.markRead);

router.get('/complaints', comm.listComplaints);
router.post('/complaints', can('complaints:create'), comm.createComplaint);

export default router;
