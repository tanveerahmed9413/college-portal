# 🏫 EduNexus – College Management System

### A Smart College Management Platform | MERN Stack Project

EduNexus is a full-stack College Management System designed to simplify and digitize college operations. It provides separate dashboards and functionalities for **Admin, Faculty, and Students**, making academic management more organized, efficient, and accessible.

🌐 **Live Demo:** https://college-portal-aziw.onrender.com/

💻 **GitHub Repository:** https://github.com/tanveerahmed9413/college-portal

---

## 🚀 Key Features

### 👨‍💼 Admin Dashboard
- Manage students and faculty.
- Manage user accounts and roles.
- Oversee college activities.
- Access centralized management features.

### 👨‍🏫 Faculty Dashboard
- Dedicated faculty dashboard.
- Manage lecture-related activities.
- Review student attendance submissions.
- Accept or reject attendance requests.

### 🎓 Student Dashboard
- Personalized student dashboard.
- Access academic information.
- Mark lecture-wise attendance.
- Track attendance-related information.



---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend Development |
| JavaScript | Application Logic |
| Tailwind CSS | UI Styling |
| Node.js | Backend Runtime |
| Express.js | Backend Framework |
| MongoDB | Database |
| Mongoose | Database Modeling |
| REST APIs | Client-Server Communication |
| Git & GitHub | Version Control |
| Render | Deployment |

---

## 👥 User Roles

| Role | Access |
|---|---|
| Admin | College and user management |
| Faculty | Lecture management and attendance verification |
| Student | Student dashboard and attendance submission |

---

## 📂 Project Structure


college-portal/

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
└── README.md
---

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/tanveerahmed9413/college-portal.git
```

### 2. Navigate to Project

```bash
cd college-portal
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 5. Configure Environment Variables

Create `.env` files according to the backend and frontend configuration.

Example backend variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Frontend:

```env
VITE_API_URL=http://localhost:5000
```

### 6. Run the Application

Start the backend and frontend in separate terminals using their configured npm scripts.

```bash
npm run dev
```

---

## 🎯 Project Objective

The main objective of EduNexus is to create a centralized digital platform that reduces manual college management work and improves coordination between administrators, faculty members, and students.

The platform focuses on:

- Digital college administration.
- Better student-faculty coordination.
- Location-based attendance management.
- Lecture-wise attendance tracking.
- Simplified academic workflows.

---


## 👨‍💻 Developed By

**Tanveer Ahmed**

BCA Final-Year Student | Full Stack Developer | MERN Stack Developer

- GitHub: https://github.com/tanveerahmed9413
- LinkedIn: https://linkedin.com/in/tanveerahmed9413/

---

⭐ If you like this project, don't forget to give it a star!

**EduNexus – Making College Management Smarter.**