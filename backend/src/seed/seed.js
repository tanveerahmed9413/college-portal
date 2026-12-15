// Demo data: `npm run seed`  (puraana data delete ho jaata hai!)
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { DEFAULT_ROLES } from '../config/permissions.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Setting from '../models/Setting.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Subject from '../models/Subject.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import Attendance from '../models/Attendance.js';
import AttendanceCorrection from '../models/AttendanceCorrection.js';
import Assignment from '../models/Assignment.js';
import Material from '../models/Material.js';
import Marks from '../models/Marks.js';
import Fee from '../models/Fee.js';
import Notice from '../models/Notice.js';
import Timetable from '../models/Timetable.js';
import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import Complaint from '../models/Complaint.js';
import AuditLog from '../models/AuditLog.js';

const day = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
};
const dateStr = (offset) => day(offset).toISOString().slice(0, 10);
const isWeekend = (offset) => [0, 6].includes(day(offset).getDay());

const run = async () => {
  await connectDB();
  await Promise.all(
    [User, Role, Setting, Department, Course, Subject, Student, Faculty, Attendance, AttendanceCorrection, Assignment, Material, Marks, Fee, Notice, Timetable, Event, Notification, Complaint, AuditLog].map((m) => m.deleteMany({}))
  );

  // Roles + settings
  await Role.insertMany(DEFAULT_ROLES);
  await Setting.create({ key: 'app', collegeName: 'EduNexus College of Science & Management', academicYear: '2026-27', attendanceThreshold: 75 });

  // Admin
  const admin = await User.create({ name: 'Super Admin', email: 'admin@college.edu', password: 'Admin@123', role: 'admin', phone: '9000000001' });

  // Departments & courses
  const [dCA, dMgmt] = await Department.insertMany([
    { name: 'Computer Applications', code: 'CA', hod: 'Dr. Anita Sharma' },
    { name: 'Commerce & Management', code: 'CM', hod: 'Prof. Neha Gupta' },
  ]);
  const [bca, bba] = await Course.insertMany([
    { name: 'Bachelor of Computer Applications', code: 'BCA', department: dCA._id, durationYears: 3, totalSemesters: 6 },
    { name: 'Bachelor of Business Administration', code: 'BBA', department: dMgmt._id, durationYears: 3, totalSemesters: 6 },
  ]);

  // Faculty
  const facultySeed = [
    { name: 'Dr. Anita Sharma', email: 'faculty@college.edu', phone: '9000000011', employeeId: 'FAC001', department: dCA._id, designation: 'Professor & HOD', qualification: 'Ph.D. Computer Science' },
    { name: 'Prof. Rakesh Meena', email: 'rakesh.meena@college.edu', phone: '9000000012', employeeId: 'FAC002', department: dCA._id, designation: 'Assistant Professor', qualification: 'M.Tech' },
    { name: 'Prof. Neha Gupta', email: 'neha.gupta@college.edu', phone: '9000000013', employeeId: 'FAC003', department: dMgmt._id, designation: 'Associate Professor', qualification: 'MBA, NET' },
  ];
  const faculty = [];
  for (const f of facultySeed) {
    const user = await User.create({ name: f.name, email: f.email, phone: f.phone, password: 'Faculty@123', role: 'faculty' });
    faculty.push(await Faculty.create({ user: user._id, employeeId: f.employeeId, department: f.department, designation: f.designation, qualification: f.qualification, joiningDate: day(-900) }));
  }
  const [fAnita, fRakesh, fNeha] = faculty;

  // Subjects
  const subjects = await Subject.insertMany([
    { name: 'Data Structures', code: 'BCA301', course: bca._id, semester: 3, credits: 4, faculty: fAnita._id },
    { name: 'Database Management Systems', code: 'BCA302', course: bca._id, semester: 3, credits: 4, faculty: fAnita._id },
    { name: 'Web Technologies', code: 'BCA303', course: bca._id, semester: 3, credits: 4, faculty: fRakesh._id },
    { name: 'Operating Systems', code: 'BCA304', course: bca._id, semester: 3, credits: 3, faculty: fRakesh._id },
    { name: 'Principles of Management', code: 'BBA101', course: bba._id, semester: 1, credits: 4, faculty: fNeha._id },
    { name: 'Business Economics', code: 'BBA102', course: bba._id, semester: 1, credits: 4, faculty: fNeha._id },
  ]);
  const [ds, dbms, web, os, mgmt, econ] = subjects;

  // Students
  const studentSeed = [
    ['Rahul Verma', 'student@college.edu', 'BCA001', bca, 3, 'male'],
    ['Priya Singh', 'priya.singh@college.edu', 'BCA002', bca, 3, 'female'],
    ['Amit Yadav', 'amit.yadav@college.edu', 'BCA003', bca, 3, 'male'],
    ['Sneha Jain', 'sneha.jain@college.edu', 'BCA004', bca, 3, 'female'],
    ['Rohit Meena', 'rohit.meena@college.edu', 'BCA005', bca, 3, 'male'],
    ['Pooja Sharma', 'pooja.sharma@college.edu', 'BCA006', bca, 3, 'female'],
    ['Vikas Gupta', 'vikas.gupta@college.edu', 'BCA007', bca, 3, 'male'],
    ['Kavita Saini', 'kavita.saini@college.edu', 'BCA008', bca, 3, 'female'],
    ['Deepak Rao', 'deepak.rao@college.edu', 'BBA001', bba, 1, 'male'],
    ['Anjali Mathur', 'anjali.mathur@college.edu', 'BBA002', bba, 1, 'female'],
    ['Mohit Choudhary', 'mohit.choudhary@college.edu', 'BBA003', bba, 1, 'male'],
    ['Ritu Kumari', 'ritu.kumari@college.edu', 'BBA004', bba, 1, 'female'],
  ];
  const students = [];
  for (const [i, [name, email, rollNo, course, semester, gender]] of studentSeed.entries()) {
    const user = await User.create({ name, email, password: 'Student@123', role: 'student', phone: `98${String(10000000 + i * 1111).slice(0, 8)}` });
    students.push(await Student.create({
      user: user._id, rollNo, course: course._id, semester, section: 'A', gender,
      guardianName: `Mr. ${name.split(' ')[1]}`, guardianPhone: `97${String(20000000 + i * 777).slice(0, 8)}`,
      address: 'Alwar, Rajasthan', admissionYear: semester === 3 ? 2025 : 2026,
    }));
  }
  const bcaStudents = students.filter((s) => String(s.course) === String(bca._id));
  const bbaStudents = students.filter((s) => String(s.course) === String(bba._id));

  // Timetable
  const slots = [
    ['Mon', '09:00', '10:00', ds, fAnita, 'R-101'], ['Mon', '10:00', '11:00', web, fRakesh, 'Lab-2'],
    ['Tue', '09:00', '10:00', dbms, fAnita, 'R-101'], ['Tue', '11:00', '12:00', os, fRakesh, 'R-102'],
    ['Wed', '09:00', '10:00', ds, fAnita, 'R-101'], ['Wed', '10:00', '11:00', dbms, fAnita, 'R-101'],
    ['Thu', '09:00', '10:00', web, fRakesh, 'Lab-2'], ['Thu', '10:00', '11:00', os, fRakesh, 'R-102'],
    ['Fri', '09:00', '10:00', dbms, fAnita, 'R-101'], ['Fri', '11:00', '12:00', ds, fAnita, 'R-101'],
    ['Sat', '09:00', '10:00', web, fRakesh, 'Lab-2'],
  ].map(([d, s, e, sub, fac, room]) => ({ course: bca._id, semester: 3, section: 'A', day: d, startTime: s, endTime: e, subject: sub._id, faculty: fac._id, room }));
  [['Mon', '11:00', '12:00', mgmt], ['Tue', '10:00', '11:00', econ], ['Wed', '11:00', '12:00', mgmt], ['Thu', '11:00', '12:00', econ], ['Fri', '10:00', '11:00', mgmt]].forEach(([d, s, e, sub]) =>
    slots.push({ course: bba._id, semester: 1, section: 'A', day: d, startTime: s, endTime: e, subject: sub._id, faculty: fNeha._id, room: 'R-201' })
  );
  await Timetable.insertMany(slots);

  // Attendance: pichle ~3 hafte ke working days. Kuch students ki attendance jaan-boojhkar kam.
  const lowAttendance = new Set([bcaStudents[2]._id.toString(), bcaStudents[6]._id.toString(), bbaStudents[2]._id.toString()]);
  const sheets = [];
  for (let off = -21; off <= 0; off++) {
    if (isWeekend(off)) continue;
    for (const sub of [ds, dbms, web, os, mgmt, econ]) {
      const group = String(sub.course) === String(bca._id) ? bcaStudents : bbaStudents;
      sheets.push({
        subject: sub._id, course: sub.course, semester: sub.semester, date: dateStr(off), markedBy: faculty.find((f) => String(f._id) === String(sub.faculty)).user,
        records: group.map((s, i) => {
          const low = lowAttendance.has(s._id.toString());
          const absent = low ? (off + i) % 2 === 0 : (off * 7 + i * 3) % 11 === 0;
          return { student: s._id, status: absent ? 'absent' : (off + i) % 13 === 0 ? 'late' : 'present' };
        }),
      });
    }
  }
  const savedSheets = await Attendance.insertMany(sheets);

  // Ek pending correction request
  const sheet = savedSheets.find((s) => String(s.subject) === String(ds._id) && s.records.some((r) => r.status === 'absent'));
  const rec = sheet.records.find((r) => r.status === 'absent');
  await AttendanceCorrection.create({
    attendance: sheet._id, subject: ds._id, student: rec.student, date: sheet.date,
    currentStatus: 'absent', requestedStatus: 'present', reason: 'Student was present, marked absent by mistake.', requestedBy: fAnita.user,
  });

  // Assignments + submissions
  const assignments = await Assignment.insertMany([
    { title: 'Implement Linked List Operations', description: 'Write a C program for singly linked list: insert, delete, search, reverse.', subject: ds._id, course: bca._id, semester: 3, dueDate: day(-5), maxMarks: 10, createdBy: fAnita.user },
    { title: 'ER Diagram for Library System', description: 'Design a complete ER diagram and convert it to relational schema.', subject: dbms._id, course: bca._id, semester: 3, dueDate: day(6), maxMarks: 15, createdBy: fAnita.user },
    { title: 'Responsive Portfolio Page', description: 'Build a responsive portfolio using HTML, CSS and JavaScript.', subject: web._id, course: bca._id, semester: 3, dueDate: day(10), maxMarks: 20, createdBy: fRakesh.user },
    { title: 'Case Study: Planning in Organizations', description: 'Write a 2-page case study on planning at any company.', subject: mgmt._id, course: bba._id, semester: 1, dueDate: day(4), maxMarks: 10, createdBy: fNeha.user },
  ]);
  assignments[0].submissions.push(
    { student: bcaStudents[0]._id, text: 'Implemented all operations in C. Code attached in repo link.', status: 'graded', marks: 9, feedback: 'Great work, add edge-case handling.', gradedAt: day(-3) },
    { student: bcaStudents[1]._id, text: 'Submitted with reverse using recursion.', status: 'submitted' },
    { student: bcaStudents[3]._id, text: 'Late submission, sorry sir.', status: 'late' }
  );
  await assignments[0].save();
  assignments[1].submissions.push({ student: bcaStudents[1]._id, text: 'ER diagram done, schema in doc.', status: 'submitted' });
  await assignments[1].save();

  await Material.insertMany([
    { title: 'Data Structures - Unit 1 Notes', description: 'Arrays, linked lists, stacks and queues', subject: ds._id, course: bca._id, semester: 3, link: 'https://www.geeksforgeeks.org/data-structures/', uploadedBy: fAnita.user },
    { title: 'DBMS Normalization Cheat Sheet', subject: dbms._id, course: bca._id, semester: 3, link: 'https://www.geeksforgeeks.org/normal-forms-in-dbms/', uploadedBy: fAnita.user },
    { title: 'HTML + CSS Quick Reference', subject: web._id, course: bca._id, semester: 3, link: 'https://developer.mozilla.org/en-US/docs/Learn', uploadedBy: fRakesh.user },
  ]);

  // Internal marks
  const marks = [];
  for (const sub of [ds, dbms, web, os]) {
    bcaStudents.forEach((s, i) => {
      marks.push({ student: s._id, subject: sub._id, examType: 'internal1', maxMarks: 20, marks: Math.max(6, 19 - ((i * 3 + sub.code.length) % 12)), uploadedBy: faculty.find((f) => String(f._id) === String(sub.faculty)).user });
    });
  }
  await Marks.insertMany(marks);

  // Fees
  const fees = [];
  for (const s of students) {
    fees.push({ student: s._id, title: 'Tuition Fee - Semester', amount: 18000, dueDate: day(-10) });
    fees.push({ student: s._id, title: 'Exam Fee', amount: 2500, dueDate: day(20) });
  }
  const savedFees = [];
  for (const f of fees) savedFees.push(await Fee.create(f));
  for (const [i, f] of savedFees.entries()) {
    if (f.title.startsWith('Tuition')) {
      if (i % 3 === 0) f.payments.push({ amount: 18000, mode: 'upi', receiptNo: `RCPT-${10000 + i}` });
      else if (i % 3 === 1) f.payments.push({ amount: 9000, mode: 'cash', receiptNo: `RCPT-${10000 + i}` });
      await f.save();
    }
  }

  // Notices & events
  const notices = await Notice.insertMany([
    { title: 'Mid-term examination schedule released', body: 'Mid-term exams begin from the first week of next month. Detailed datesheet is available at the college office.', audience: 'all', priority: 'important', createdBy: admin._id, createdByName: admin.name, createdByRole: 'admin' },
    { title: 'Fee payment last date', body: 'Students are requested to clear pending tuition fee before the due date to avoid late charges.', audience: 'students', priority: 'urgent', createdBy: admin._id, createdByName: admin.name, createdByRole: 'admin' },
    { title: 'Faculty meeting on Friday', body: 'All faculty members must attend the department meeting at 3:00 PM in the seminar hall.', audience: 'faculty', priority: 'normal', createdBy: admin._id, createdByName: admin.name, createdByRole: 'admin' },
    { title: 'BCA Sem 3: Lab record submission', body: 'Submit your DBMS lab record before the next practical.', audience: 'students', priority: 'normal', course: bca._id, createdBy: fAnita.user, createdByName: 'Dr. Anita Sharma', createdByRole: 'faculty' },
  ]);
  await Event.insertMany([
    { title: 'Annual Tech Fest - Nexus 2026', description: 'Hackathon, coding contest, project expo and cultural night.', date: day(12), venue: 'Main Auditorium', category: 'cultural' },
    { title: 'Mid-term Examinations Begin', description: 'As per the datesheet published by the examination cell.', date: day(25), venue: 'Examination Hall', category: 'exam' },
    { title: 'Guest Lecture: Careers in AI', description: 'Industry expert session for BCA/MCA students.', date: day(7), venue: 'Seminar Hall', category: 'academic' },
    { title: 'Inter-College Cricket Tournament', date: day(18), venue: 'College Ground', category: 'sports' },
  ]);

  // Notifications for demo student + faculty + admin
  const demoStudent = bcaStudents[0];
  await Notification.insertMany([
    { user: demoStudent.user, title: 'New assignment: ER Diagram for Library System', message: 'Database Management Systems - due soon', type: 'assignment' },
    { user: demoStudent.user, title: 'Assignment graded', message: 'Implement Linked List Operations: 9/10', type: 'assignment' },
    { user: demoStudent.user, title: `New notice: ${notices[1].title}`, message: notices[1].body.slice(0, 120), type: 'notice' },
    { user: fAnita.user, title: 'New student query', message: 'Doubt regarding AVL tree rotations', type: 'complaint' },
  ]);

  // Complaints / queries
  await Complaint.insertMany([
    { student: demoStudent._id, type: 'query', category: 'academic', subject: 'Doubt regarding AVL tree rotations', message: 'Sir, please explain double rotation (LR case) with an example.', targetRole: 'faculty', faculty: fAnita._id, status: 'open' },
    { student: demoStudent._id, type: 'complaint', category: 'infrastructure', subject: 'Projector not working in R-101', message: 'The projector in R-101 has not been working for the last two days.', targetRole: 'admin', status: 'in_progress', reply: 'Maintenance team has been informed. It will be fixed by tomorrow.', repliedBy: admin._id, repliedAt: new Date() },
    { student: bcaStudents[1]._id, type: 'feedback', category: 'library', subject: 'More DBMS reference books', message: 'Library should add more copies of DBMS reference books.', targetRole: 'admin', status: 'open' },
  ]);

  console.log('\nSeed complete.\n');
  console.log('Admin   : admin@college.edu   / Admin@123');
  console.log('Faculty : faculty@college.edu / Faculty@123');
  console.log('Student : student@college.edu / Student@123\n');
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
