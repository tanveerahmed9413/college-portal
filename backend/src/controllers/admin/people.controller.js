import User from '../../models/User.js';
import Student from '../../models/Student.js';
import Faculty from '../../models/Faculty.js';
import Subject from '../../models/Subject.js';
import Fee from '../../models/Fee.js';
import Marks from '../../models/Marks.js';
import Complaint from '../../models/Complaint.js';
import Notification from '../../models/Notification.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { cleanBody } from '../../utils/clean.js';

// Student aur Faculty dono "User + Profile" pattern follow karte hain, isliye ek factory.
const userProfileCrud = ({ Profile, role, populate = [], defaultPassword, onRemove }) => {
  const userSelect = 'name email phone isActive lastLogin';
  const load = (query) => {
    query.populate({ path: 'user', select: userSelect });
    populate.forEach((p) => query.populate(p));
    return query;
  };
  const split = (body, forUpdate) => {
    const { name, email, phone, password, isActive, ...profile } = cleanBody(body, { forUpdate });
    return { userData: { name, email, phone, password, isActive }, profile };
  };

  return {
    list: asyncHandler(async (req, res) => {
      const filter = {};
      for (const [key, value] of Object.entries(req.query)) {
        if (value !== '' && Profile.schema.path(key)) filter[key] = value;
      }
      const data = await load(Profile.find(filter).sort('-createdAt').limit(2000));
      res.json({ success: true, count: data.length, data });
    }),

    get: asyncHandler(async (req, res) => {
      const doc = await load(Profile.findById(req.params.id));
      if (!doc) throw httpError(404, `${role} not found`);
      res.json({ success: true, data: doc });
    }),

    create: asyncHandler(async (req, res) => {
      const { userData, profile } = split(req.body, false);
      if (!userData.name || !userData.email) throw httpError(400, 'Name and email are required');

      const password = userData.password || defaultPassword;
      const user = await User.create({ ...userData, password, role });
      try {
        const doc = await Profile.create({ ...profile, user: user._id });
        const data = await load(Profile.findById(doc._id));
        res.status(201).json({
          success: true,
          message: `${role} account created. Login password: ${userData.password ? '(as entered)' : defaultPassword}`,
          data,
        });
      } catch (err) {
        await User.findByIdAndDelete(user._id); // rollback
        throw err;
      }
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Profile.findById(req.params.id);
      if (!doc) throw httpError(404, `${role} not found`);
      const { userData, profile } = split(req.body, true);

      const user = await User.findById(doc.user).select('+password');
      for (const [key, value] of Object.entries(userData)) {
        if (value !== undefined) user[key] = value;
      }
      await user.save();

      doc.set(profile);
      await doc.save();
      res.json({ success: true, message: `${role} updated`, data: await load(Profile.findById(doc._id)) });
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Profile.findById(req.params.id);
      if (!doc) throw httpError(404, `${role} not found`);
      if (onRemove) await onRemove(doc);
      await User.findByIdAndDelete(doc.user);
      await Notification.deleteMany({ user: doc.user });
      await doc.deleteOne();
      res.json({ success: true, message: `${role} deleted` });
    }),
  };
};

export const studentsController = userProfileCrud({
  Profile: Student,
  role: 'student',
  populate: [{ path: 'course', select: 'name code' }],
  defaultPassword: 'Student@123',
  onRemove: async (student) => {
    await Promise.all([
      Fee.deleteMany({ student: student._id }),
      Marks.deleteMany({ student: student._id }),
      Complaint.deleteMany({ student: student._id }),
    ]);
  },
});

export const facultyController = userProfileCrud({
  Profile: Faculty,
  role: 'faculty',
  populate: [{ path: 'department', select: 'name code' }],
  defaultPassword: 'Faculty@123',
  onRemove: async (faculty) => {
    await Subject.updateMany({ faculty: faculty._id }, { $unset: { faculty: 1 } });
  },
});
