import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './features/auth/context/AuthContext';
import ProtectedRoute from './shared/components/ProtectedRoute';
import DashboardLayout from './layout/DashboardLayout';
import { PageLoader } from './shared/components/Loader';
import LoginPage from './features/auth/pages/LoginPage';
import ForgotPassword from './features/auth/pages/ForgotPassword';

// Admin
import AdminDashboard from './features/admin/pages/AdminDashboard';
import StudentManagement from './features/admin/pages/StudentManagement';
import TeacherManagement from './features/admin/pages/TeacherManagement';
import DepartmentsCourses from './features/admin/pages/DepartmentsCourses';
import AttendanceManagement from './features/admin/pages/AttendanceManagement';
import FeesManagement from './features/admin/pages/FeesManagement';
import NoticeManagement from './features/admin/pages/NoticeManagement';
import TimetableManagement from './features/admin/pages/TimetableManagement';
import ReportsAnalytics from './features/admin/pages/ReportsAnalytics';
import RolesPermissions from './features/admin/pages/RolesPermissions';
import SettingsAudit from './features/admin/pages/SettingsAudit';

// Faculty
import TeacherDashboard from './features/teacher/pages/TeacherDashboard';
import ClassStudents from './features/teacher/pages/ClassStudents';
import MarkAttendance from './features/teacher/pages/MarkAttendance';
import CorrectionRequests from './features/teacher/pages/CorrectionRequests';
import TeacherAssignments from './features/teacher/pages/TeacherAssignments';
import AssignmentSubmissions from './features/teacher/pages/AssignmentSubmissions';
import InternalMarks from './features/teacher/pages/InternalMarks';
import StudentPerformance from './features/teacher/pages/StudentPerformance';
import TeacherTimetable from './features/teacher/pages/TeacherTimetable';
import TeacherNotices from './features/teacher/pages/TeacherNotices';
import StudentQueries from './features/teacher/pages/StudentQueries';
import AttendanceReport from './features/teacher/pages/AttendanceReport';
import TeacherMaterials from './features/teacher/pages/TeacherMaterials';

// Student
import StudentDashboard from './features/student/pages/StudentDashboard';
import MyProfile from './features/student/pages/MyProfile';
import MyAttendance from './features/student/pages/MyAttendance';
import StudentAssignments from './features/student/pages/StudentAssignments';
import StudyMaterials from './features/student/pages/StudyMaterials';
import MyFees from './features/student/pages/MyFees';
import MyTimetable from './features/student/pages/MyTimetable';
import StudentEvents from './features/student/pages/StudentEvents';
import StudentNotifications from './features/student/pages/StudentNotifications';
import ComplaintsFeedback from './features/student/pages/ComplaintsFeedback';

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
