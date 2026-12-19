import { Router } from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { auditTrail } from "../middleware/audit.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import { getDashboard } from "../controllers/admin/dashboard.controller.js";
import {
  studentsController,
  facultyController,
} from "../controllers/admin/people.controller.js";
import {
  departmentsController,
  coursesController,
  subjectsController,
} from "../controllers/admin/academics.controller.js";
import * as attendance from "../controllers/admin/attendance.controller.js";
import {
  feesController,
  bulkAssign,
  addPayment,
} from "../controllers/admin/fees.controller.js";
import {
  noticesController,
  eventsController,
  timetableController,
} from "../controllers/admin/content.controller.js";
import * as reports from "../controllers/admin/reports.controller.js";
import * as system from "../controllers/admin/system.controller.js";

const router = Router();

// Poora admin panel sirf 'admin' role ke liye
router.use(protect, authorize("admin"), auditTrail);

// helper: standard CRUD routes mount karta hai
const mountCrud = (path, c) => {
  router.route(path).get(c.list).post(c.create);
  router.route(`${path}/:id`).get(c.get).put(c.update).delete(c.remove);
};

router.get("/dashboard", getDashboard);

// Admin uploads student / faculty profile photos to ImageKit
router.put(
  "/students/:id/avatar",
  upload.single("avatar"),
  studentsController.setAvatar,
);

router.delete("/students/:id/avatar", studentsController.removeAvatar);

router.put(
  "/faculty/:id/avatar",
  upload.single("avatar"),
  facultyController.setAvatar,
);

router.delete("/faculty/:id/avatar", facultyController.removeAvatar);
mountCrud("/students", studentsController);
mountCrud("/faculty", facultyController);
mountCrud("/departments", departmentsController);
mountCrud("/courses", coursesController);
mountCrud("/subjects", subjectsController);

// Attendance
router.get("/attendance", attendance.listSessions);
router.get("/attendance/summary", attendance.summary);
router.get("/attendance/corrections", attendance.listCorrections);
router.put("/attendance/corrections/:id", attendance.reviewCorrection);

// Fees (specific routes pehle, :id wale baad me)
router.post("/fees/bulk", bulkAssign);
router.post("/fees/:id/payments", addPayment);
mountCrud("/fees", feesController);

mountCrud("/notices", noticesController);
mountCrud("/events", eventsController);
mountCrud("/timetable", timetableController);

// Complaints
router.get("/complaints", system.listComplaints);
router.put("/complaints/:id", system.replyComplaint);

// Reports
router.get("/reports/overview", reports.overview);
router.get("/reports/export/:type", reports.exportCSV);

// Roles, settings, audit
router.get("/roles", system.listRoles);
router.put("/roles/:name", system.updateRole);
router.route("/settings").get(system.getSettings).put(system.updateSettings);
router.get("/audit-logs", system.listAuditLogs);

export default router;
