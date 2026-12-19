import Department from '../../models/Department.js';
import Course from '../../models/Course.js';
import Subject from '../../models/Subject.js';
import Student from '../../models/Student.js';
import Faculty from '../../models/Faculty.js';
import { crud } from '../../utils/crud.js';
import { httpError } from '../../utils/httpError.js';


export const departmentsController = crud(Department, {
  searchFields: ['name', 'code'],
  sort: 'name',
  beforeDelete: async (req, dept) => {
    const used = (await Course.countDocuments({ department: dept._id })) + (await Faculty.countDocuments({ department: dept._id }));
    if (used) throw httpError(409, 'Department has courses or faculty linked. Remove them first.');
  },
});

export const coursesController = crud(Course, {
  populate: [{ path: 'department', select: 'name code' }],
  searchFields: ['name', 'code'],
  sort: 'name',
  beforeDelete: async (req, course) => {
    const used = (await Subject.countDocuments({ course: course._id })) + (await Student.countDocuments({ course: course._id }));
    if (used) throw httpError(409, 'Course has subjects or students linked. Remove them first.');
  },
});

export const subjectsController = crud(Subject, {
  populate: [
    { path: 'course', select: 'name code' },
    { path: 'faculty', select: 'employeeId user', populate: { path: 'user', select: 'name' } },
  ],
  searchFields: ['name', 'code'],
  sort: 'course semester name',
});
