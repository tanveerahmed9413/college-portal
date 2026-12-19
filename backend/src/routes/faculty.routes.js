import { Router } from 'express';
import { protect, authorize, can, loadProfile } from '../middleware/auth.middleware.js';
import { auditTrail } from '../middleware/audit.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import * as academic from '../controllers/faculty/academic.controller.js';
import * as attendance from '../controllers/faculty/attendance.controller.js';
import * as work from '../controllers/faculty/work.controller.js';
import * as comm from '../controllers/faculty/communication.controller.js';

const router = Router();

router.use(protect, authorize('faculty'), loadProfile, auditTrail);

// Profile & subjects
router.get('/dashboard', academic.dashboard);
router.get('/profile', academic.dashboard);
router.put('/profile', upload.single('avatar'), academic.updateProfile);
router.get('/subjects', academic.mySubjects);
router.get('/timetable', academic.timetable);

// Class students & performance
router.get('/students', can('students:read'), academic.classStudents);
router.get('/performance', can('students:read'), academic.performance);

// Attendance
router.get('/attendance', can('attendance:write'), attendance.getSheet);
router.post('/attendance', can('attendance:write'), attendance.markAttendance);
router.get('/attendance/sessions', can('attendance:correction'), attendance.sessions);
router.get('/attendance/corrections', can('attendance:correction'), attendance.myCorrections);
router.post('/attendance/corrections', can('attendance:correction'), attendance.requestCorrection);
router.get('/attendance/report', can('reports:download'), attendance.report);

// Assignments
router.get('/assignments', can('assignments:manage'), work.listAssignments);
router.post('/assignments', can('assignments:manage'), upload.single('file'), work.createAssignment);
router.get('/assignments/:id', can('assignments:manage'), work.getAssignment);
router.put('/assignments/:id/grade', can('assignments:manage'), work.gradeSubmission);
router.delete('/assignments/:id', can('assignments:manage'), work.deleteAssignment);

// Study materials
router.get('/materials', can('materials:manage'), work.listMaterials);
router.post('/materials', can('materials:manage'), upload.single('file'), work.createMaterial);
router.delete('/materials/:id', can('materials:manage'), work.deleteMaterial);

// Internal marks
router.get('/marks', can('marks:write'), work.getMarks);
router.post('/marks', can('marks:write'), work.saveMarks);

// Notices & queries
router.get('/notices', comm.listNotices);
router.post('/notices', can('notices:publish'), comm.createNotice);
router.delete('/notices/:id', can('notices:publish'), comm.deleteNotice);
router.get('/queries', can('queries:reply'), comm.listQueries);
router.put('/queries/:id', can('queries:reply'), comm.replyQuery);

export default router;
