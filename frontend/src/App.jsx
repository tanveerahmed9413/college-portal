import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './features/auth/context/AuthContext';
import ProtectedRoute from './shared/components/ProtectedRoute';
import DashboardLayout from './layout/DashboardLayout';
import { PageLoader } from './shared/components/Loader';

// Auth
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'));
const ForgotPassword = lazy(() => import('./features/auth/pages/ForgotPassword'));

// Admin
const AdminDashboard = lazy(() => import('./features/admin/pages/AdminDashboard'));
const StudentManagement = lazy(() => import('./features/admin/pages/StudentManagement'));
const TeacherManagement = lazy(() => import('./features/admin/pages/TeacherManagement'));
const DepartmentsCourses = lazy(() => import('./features/admin/pages/DepartmentsCourses'));
const AttendanceManagement = lazy(() => import('./features/admin/pages/AttendanceManagement'));
const FeesManagement = lazy(() => import('./features/admin/pages/FeesManagement'));
const NoticeManagement = lazy(() => import('./features/admin/pages/NoticeManagement'));
const TimetableManagement = lazy(() => import('./features/admin/pages/TimetableManagement'));
const ReportsAnalytics = lazy(() => import('./features/admin/pages/ReportsAnalytics'));
const RolesPermissions = lazy(() => import('./features/admin/pages/RolesPermissions'));
const SettingsAudit = lazy(() => import('./features/admin/pages/SettingsAudit'));

// Faculty
const TeacherDashboard = lazy(() => import('./features/teacher/pages/TeacherDashboard'));
const ClassStudents = lazy(() => import('./features/teacher/pages/ClassStudents'));
const MarkAttendance = lazy(() => import('./features/teacher/pages/MarkAttendance'));
const CorrectionRequests = lazy(() => import('./features/teacher/pages/CorrectionRequests'));
const TeacherAssignments = lazy(() => import('./features/teacher/pages/TeacherAssignments'));
const AssignmentSubmissions = lazy(() => import('./features/teacher/pages/AssignmentSubmissions'));
const InternalMarks = lazy(() => import('./features/teacher/pages/InternalMarks'));
const StudentPerformance = lazy(() => import('./features/teacher/pages/StudentPerformance'));
const TeacherTimetable = lazy(() => import('./features/teacher/pages/TeacherTimetable'));
const TeacherNotices = lazy(() => import('./features/teacher/pages/TeacherNotices'));
const StudentQueries = lazy(() => import('./features/teacher/pages/StudentQueries'));
const AttendanceReport = lazy(() => import('./features/teacher/pages/AttendanceReport'));
const TeacherMaterials = lazy(() => import('./features/teacher/pages/TeacherMaterials'));

// Student
const StudentDashboard = lazy(() => import('./features/student/pages/StudentDashboard'));
const MyProfile = lazy(() => import('./features/student/pages/MyProfile'));
const MyAttendance = lazy(() => import('./features/student/pages/MyAttendance'));
const StudentAssignments = lazy(() => import('./features/student/pages/StudentAssignments'));
const StudyMaterials = lazy(() => import('./features/student/pages/StudyMaterials'));
const MyFees = lazy(() => import('./features/student/pages/MyFees'));
const MyTimetable = lazy(() => import('./features/student/pages/MyTimetable'));
const StudentEvents = lazy(() => import('./features/student/pages/StudentEvents'));
const StudentNotifications = lazy(() => import('./features/student/pages/StudentNotifications'));
const ComplaintsFeedback = lazy(() => import('./features/student/pages/ComplaintsFeedback'));

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return <Navigate to={user ? `/${user.role}/dashboard` : '/login'} replace />;
}

const Panel = ({ role }) => (
  <ProtectedRoute roles={[role]}>
    <DashboardLayout />
  </ProtectedRoute>
);

export default function App() {
  // Har page alag chunk hai (React.lazy); load hote waqt loader dikhta hai
  return (
    <Suspense fallback={<PageLoader />}>
      <AppRoutes />
    </Suspense>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/admin" element={<Panel role="admin" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="faculty" element={<TeacherManagement />} />
        <Route path="academics" element={<DepartmentsCourses />} />
        <Route path="attendance" element={<AttendanceManagement />} />
        <Route path="fees" element={<FeesManagement />} />
        <Route path="notices" element={<NoticeManagement />} />
        <Route path="timetable" element={<TimetableManagement />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="roles" element={<RolesPermissions />} />
        <Route path="settings" element={<SettingsAudit />} />
      </Route>

      <Route path="/faculty" element={<Panel role="faculty" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="students" element={<ClassStudents />} />
        <Route path="attendance" element={<MarkAttendance />} />
        <Route path="corrections" element={<CorrectionRequests />} />
        <Route path="assignments" element={<TeacherAssignments />} />
        <Route path="assignments/:id" element={<AssignmentSubmissions />} />
        <Route path="marks" element={<InternalMarks />} />
        <Route path="performance" element={<StudentPerformance />} />
        <Route path="materials" element={<TeacherMaterials />} />
        <Route path="timetable" element={<TeacherTimetable />} />
        <Route path="notices" element={<TeacherNotices />} />
        <Route path="queries" element={<StudentQueries />} />
        <Route path="reports" element={<AttendanceReport />} />
      </Route>

      <Route path="/student" element={<Panel role="student" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<MyProfile />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="materials" element={<StudyMaterials />} />
        <Route path="fees" element={<MyFees />} />
        <Route path="timetable" element={<MyTimetable />} />
        <Route path="events" element={<StudentEvents />} />
        <Route path="notifications" element={<StudentNotifications />} />
        <Route path="complaints" element={<ComplaintsFeedback />} />
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
