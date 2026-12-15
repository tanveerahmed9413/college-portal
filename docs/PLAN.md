# EduNexus — College Management System (Planning Document)

Role-based access wala full-stack project: **Admin**, **Faculty**, **Student** — teeno ke apne panels, apni permissions.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS 3, React Router 6, Axios, Recharts, lucide-react, react-hot-toast |
| Backend | Node.js (ESM) + Express 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (Bearer token) + bcrypt password hashing |
| RBAC | Role (admin / faculty / student) + **permission-based** checks (Roles & Permissions page se editable) |
| Files | Multer (assignments, study materials) -> `backend/uploads/` |
| Audit | Har successful write request (POST/PUT/DELETE) auto audit log me jaata hai |

---

## 2. Roles & Access Matrix

| Area | Admin | Faculty | Student |
|---|:---:|:---:|:---:|
| Students / Faculty / Departments / Courses / Subjects CRUD | Full | - | - |
| Attendance | Overview + approve corrections | Mark + request correction + report | View own |
| Fees | Create, bulk assign, record payments | - | View own + receipts |
| Notices | Publish to anyone | Publish (needs `notices:publish`) | Read |
| Timetable | Create/edit (conflict check) | View own classes | View own class |
| Assignments | - | Upload, check, grade | View, submit |
| Internal marks | - | Upload | View own |
| Study materials | - | Upload | Download |
| Complaints / Queries | Reply to complaints | Reply to student queries | Create + track |
| Reports & Analytics | Full + CSV export | Own class attendance report | - |
| Roles & Permissions | Edit faculty/student permissions | - | - |
| Settings & Audit Logs | Full | - | - |

**RBAC kaise kaam karta hai**
1. Login ke baad JWT milta hai, token me `id` + `role`.
2. `protect` middleware user ko DB se load karta hai aur `Role` collection se uski permissions attach karta hai.
3. `authorize('admin')` — poora route group role se lock.
4. `can('attendance:write')` — fine-grained permission. Admin ke paas `*` hota hai. Admin Roles page se faculty/student ki permission on/off kar sakta hai, bina code change ke.
5. Frontend me `ProtectedRoute` role check karta hai aur sidebar/buttons `can()` se hide hote hain (backend phir bhi enforce karta hai).

---

## 3. Modules

### Admin Panel
1. **Dashboard** — total students/faculty/courses, fee collected vs pending, today's attendance %, pending correction requests, students-per-course chart, monthly fee chart, recent audit activity.
2. **Student Management** — add/edit/delete, login account auto-create, filters (course, semester).
3. **Faculty Management** — add/edit/delete, department + designation.
4. **Departments & Courses** — 3 tabs: Departments, Courses, Subjects (subject -> faculty assignment yahin hota hai).
5. **Attendance Management** — student-wise summary with shortage flag, class sessions, correction requests approve/reject.
6. **Fees Management** — fee create, bulk assign (course + semester), payments with receipt no.
7. **Notice Management** — Notices, Events, Complaints & Feedback (3 tabs).
8. **Timetable Management** — slot CRUD (faculty/class clash detection) + grid view.
9. **Reports & Analytics** — charts + CSV exports (students, faculty, fees, attendance).
10. **Roles & Permissions** — permission toggles per role.
11. **Settings & Audit Logs** — college settings (attendance threshold etc.) + filterable audit trail.

### Faculty Panel
Profile + assigned subjects (dashboard), class-wise student list, daily attendance marking, attendance correction request, assignment upload, assignment checking & grading, internal marks upload, student performance tracking, class timetable, notice publishing, student queries reply, class attendance report (CSV), + study materials upload.

### Student Panel
Dashboard, My Profile, My Attendance (subject-wise + shortage warning), Assignments (submit), Study Materials, My Fees, My Timetable, Events, Notifications (+ notices), Complaints & Feedback.

---

## 4. Database Design (MongoDB collections)

```
User            name, email, password(hash), role, phone, isActive, lastLogin
Role            name, permissions[], locked
Setting         collegeName, academicYear, attendanceThreshold, ...
Department      name, code, hod
Course          name, code, department -> Department, durationYears, totalSemesters
Subject         name, code, course -> Course, semester, credits, faculty -> Faculty
Student         user -> User, rollNo, course -> Course, semester, section, guardian*, address
Faculty         user -> User, employeeId, department -> Department, designation, qualification
Attendance      subject, course, semester, date(YYYY-MM-DD), records[{student,status}], markedBy   (unique: subject+date)
AttendanceCorrection  attendance, subject, student, date, currentStatus, requestedStatus, reason, status
Assignment      title, subject, course, semester, dueDate, maxMarks, fileUrl, submissions[{student,fileUrl,text,marks,feedback,status}]
Material        title, subject, fileUrl / link, uploadedBy
Marks           student, subject, examType, marks, maxMarks      (unique: student+subject+examType)
Fee             student, title, amount, dueDate, payments[{amount,mode,receiptNo,date}], paidAmount, status
Notice          title, body, audience, priority, course?, createdBy
Timetable       course, semester, section, day, startTime, endTime, subject, faculty, room
Event           title, description, date, venue, category
Notification    user, title, message, type, read
Complaint       student, type(complaint|feedback|query), targetRole(admin|faculty), faculty?, subject, message, status, reply
AuditLog        user, userName, role, action, entity, method, path, status, ip
```

---

## 5. API Map (base `/api`)

```
AUTH      POST /auth/login | GET /auth/me | PUT /auth/me | PUT /auth/password

ADMIN     /admin/dashboard
          /admin/students, /admin/faculty                 (CRUD)
          /admin/departments, /admin/courses, /admin/subjects (CRUD)
          /admin/attendance, /admin/attendance/summary
          /admin/attendance/corrections, PUT .../corrections/:id
          /admin/fees (CRUD), POST /admin/fees/bulk, POST /admin/fees/:id/payments
          /admin/notices, /admin/events, /admin/timetable (CRUD)
          /admin/complaints, PUT /admin/complaints/:id
          /admin/reports/overview, GET /admin/reports/export/:type
          /admin/roles, PUT /admin/roles/:name
          /admin/settings (GET, PUT), /admin/audit-logs

FACULTY   /faculty/profile, /faculty/subjects, /faculty/students?subject=
          /faculty/attendance (GET, POST), /faculty/attendance/sessions
          /faculty/attendance/corrections (GET, POST), /faculty/attendance/report
          /faculty/assignments (CRUD + upload), PUT /faculty/assignments/:id/grade
          /faculty/marks (GET, POST bulk), /faculty/performance
          /faculty/materials, /faculty/timetable
          /faculty/notices, /faculty/queries, PUT /faculty/queries/:id

STUDENT   /student/dashboard, /student/profile
          /student/attendance, /student/assignments, POST .../:id/submit
          /student/materials, /student/fees, /student/timetable, /student/events
          /student/marks, /student/notices
          /student/notifications, PUT .../:id/read, PUT .../read-all
          /student/complaints (GET, POST), /student/faculty
```

---

## 6. Folder Structure

```
college-management-system/
├── docs/PLAN.md
├── backend/
│   └── src/
│       ├── config/        env, db, permissions
│       ├── models/        20 mongoose models
│       ├── middleware/    auth (protect/authorize/can), audit, upload, error
│       ├── controllers/   admin/, faculty/, student/, auth
│       ├── routes/        admin, faculty, student, auth
│       ├── utils/         crud factory, csv, notify, attendance helpers
│       └── seed/          demo data
└── frontend/
    └── src/
        ├── api/           axios client
        ├── context/       AuthContext
        ├── components/    DataTable, Modal, CrudPage, FormField, StatCard ...
        ├── layouts/       DashboardLayout (sidebar + topbar)
        ├── routes/        ProtectedRoute, nav config
        └── features/      (feature-wise)
            ├── auth/
            ├── admin/     dashboard, students, faculty, academics, attendance,
            │              fees, notices, timetable, reports, roles, settings
            ├── faculty/   dashboard, students, attendance, assignments, marks,
            │              performance, timetable, notices, queries, reports, materials
            └── student/   dashboard, profile, attendance, assignments, materials,
                           fees, timetable, events, notifications, complaints
```

---

## 7. Build Phases

1. Planning (ye document)
2. Backend: models -> auth + RBAC -> admin APIs -> faculty APIs -> student APIs -> seed
3. Frontend core: auth, layout, shared components
4. Frontend panels: Admin -> Faculty -> Student
5. Testing, README, deploy notes

---

## 8. Demo Logins (seed ke baad)

| Role | Email | Password |
|---|---|---|
| Admin | admin@college.edu | Admin@123 |
| Faculty | faculty@college.edu | Faculty@123 |
| Student | student@college.edu | Student@123 |
