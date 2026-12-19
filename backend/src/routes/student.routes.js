
import { Router } from 'express';
import {
  protect,
  authorize,
  can,
  loadProfile,
} from '../middleware/auth.middleware.js';

import { auditTrail } from '../middleware/audit.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

import * as core from '../controllers/student/core.controller.js';
import * as assignments from '../controllers/student/assignments.controller.js';
import * as comm from '../controllers/student/communication.controller.js';

const router = Router();

router.use(protect, authorize('student'), loadProfile, auditTrail);

// Dashboard
router.get('/dashboard', core.dashboard);

// Profile
router.get('/profile', core.getProfile);
router.put('/profile', upload.single('avatar'), core.updateProfile);

// Attendance
router.get('/attendance', can('attendance:view'), core.attendance);

// Assignments
router.get('/assignments', can('assignments:view'), assignments.list);

router.post(
  '/assignments/:id/submit',
  can('assignments:submit'),
  upload.single('file'),
  assignments.submit
);

// Study Materials
router.get('/materials', can('materials:view'), core.materials);

// Subjects
router.get('/subjects', core.subjects);

// Fees
router.get('/fees', can('fees:view'), core.fees);

// Timetable, Events, Notices, Marks
router.get('/timetable', core.timetable);
router.get('/events', core.events);
router.get('/notices', core.notices);
router.get('/marks', core.marks);

// Notifications
router.get('/notifications', comm.listNotifications);
router.put('/notifications/read-all', comm.markAllRead);
router.put('/notifications/:id/read', comm.markRead);

// Complaints
router.get('/complaints', comm.listComplaints);
router.post('/complaints', can('complaints:create'), comm.createComplaint);

export default router;
