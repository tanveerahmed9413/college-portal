# EduNexus: College Management System (MERN)

Roles: Admin, Teacher, Student. The teacher panel uses the role name `faculty` inside the database and the API (`/api/faculty/...`), but everything on screen says Teacher.

## Setup

Needs Node.js 18+ and MongoDB (local or Atlas).

```bash
# 1) Backend
cd backend
npm install
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm run seed              # demo data (deletes old data)
npm run dev               # http://localhost:5000

# 2) Frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

## Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@college.edu | Admin@123 |
| Teacher | faculty@college.edu | Faculty@123 |
| Student | student@college.edu | Student@123 |

## Optional services (backend/.env)

- **Forgot password (OTP)**: fill `SMTP_USER`, `SMTP_PASS` (Gmail App Password). Empty = the OTP is printed in the backend terminal.
- **ImageKit** (file uploads): fill the 3 `IMAGEKIT_*` keys. Empty = files are saved in `backend/uploads`.

## Folder structure

```
backend/src
  config/        env, db, permissions
  services/      mail.service, imagekit.service, storage.service   (third party code)
  models/        Mongoose models
  controllers/   admin/, faculty/, student/, auth
  routes/        admin, faculty, student, auth, notification
  middleware/    auth, audit, error, upload, validate, rateLimiter  (*.middleware.js)
  validators/    auth.validator.js  (express-validator rules)
  utils/         crud factory, csv, notify, attendance helpers
  seed/          demo data

frontend/src
  features/
    auth/      components, hooks, pages, context, service
    student/   components, hooks, pages, context, service
    teacher/   components, hooks, pages, context, service
    admin/     components, hooks, pages, context, service
  layout/      DashboardLayout, NotificationBell
  shared/      components, hooks, service (axios, notification api)
  utils/       format, file, navConfig
```

Every `service/*.api.js` file holds the API calls of that feature. Simple list/add/edit/delete pages use the shared `CrudPage` component with just an endpoint.
