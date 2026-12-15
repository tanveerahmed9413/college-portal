import {
  LayoutDashboard, GraduationCap, UserCog, Building2, CalendarCheck, Wallet, Megaphone, Clock, BarChart3,
  ShieldCheck, Settings, Users, ClipboardList, FileText, Award, TrendingUp, MessageSquare, Download, BookOpen,
  User, CalendarDays, Bell, LifeBuoy, FileEdit, Library,
} from 'lucide-react';

// permission: sidebar me tabhi dikhega jab user ke paas wo permission ho
export const NAV = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
    { to: '/admin/faculty', label: 'Teacher Management', icon: UserCog },
    { to: '/admin/academics', label: 'Departments & Courses', icon: Building2 },
    { to: '/admin/attendance', label: 'Attendance Management', icon: CalendarCheck },
    { to: '/admin/fees', label: 'Fees Management', icon: Wallet },
    { to: '/admin/notices', label: 'Notice Management', icon: Megaphone },
    { to: '/admin/timetable', label: 'Timetable Management', icon: Clock },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { to: '/admin/settings', label: 'Settings & Audit Logs', icon: Settings },
  ],
  faculty: [
    { to: '/faculty/dashboard', label: 'Profile & Subjects', icon: LayoutDashboard },
    { to: '/faculty/students', label: 'Class Students', icon: Users, permission: 'students:read' },
    { to: '/faculty/attendance', label: 'Mark Attendance', icon: CalendarCheck, permission: 'attendance:write' },
    { to: '/faculty/corrections', label: 'Attendance Correction', icon: FileEdit, permission: 'attendance:correction' },
    { to: '/faculty/assignments', label: 'Assignments', icon: ClipboardList, permission: 'assignments:manage' },
    { to: '/faculty/marks', label: 'Internal Marks', icon: Award, permission: 'marks:write' },
    { to: '/faculty/performance', label: 'Student Performance', icon: TrendingUp, permission: 'students:read' },
    { to: '/faculty/materials', label: 'Study Materials', icon: Library, permission: 'materials:manage' },
    { to: '/faculty/timetable', label: 'Class Timetable', icon: Clock },
    { to: '/faculty/notices', label: 'Notices & Announcements', icon: Megaphone },
    { to: '/faculty/queries', label: 'Student Queries', icon: MessageSquare, permission: 'queries:reply' },
    { to: '/faculty/reports', label: 'Attendance Report', icon: Download, permission: 'reports:download' },
  ],
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: User },
    { to: '/student/attendance', label: 'My Attendance', icon: CalendarCheck, permission: 'attendance:view' },
    { to: '/student/assignments', label: 'Assignments', icon: ClipboardList, permission: 'assignments:view' },
    { to: '/student/materials', label: 'Study Materials', icon: BookOpen, permission: 'materials:view' },
    { to: '/student/fees', label: 'My Fees', icon: Wallet, permission: 'fees:view' },
    { to: '/student/timetable', label: 'My Timetable', icon: Clock },
    { to: '/student/events', label: 'Events', icon: CalendarDays },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/complaints', label: 'Complaints & Feedback', icon: LifeBuoy, permission: 'complaints:create' },
  ],
};

export const ROLE_LABEL = { admin: 'Admin Panel', faculty: 'Teacher Panel', student: 'Student Panel' };
export { FileText };
