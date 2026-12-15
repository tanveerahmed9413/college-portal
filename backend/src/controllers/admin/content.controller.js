import Notice from '../../models/Notice.js';
import Timetable from '../../models/Timetable.js';
import Event from '../../models/Event.js';
import { crud } from '../../utils/crud.js';
import { httpError } from '../../utils/httpError.js';
import { notifyNotice, notifyRoles } from '../../utils/notify.js';

export const noticesController = crud(Notice, {
  populate: [{ path: 'course', select: 'name code' }],
  searchFields: ['title', 'body'],
  beforeCreate: async (req, body) => {
    body.createdBy = req.user._id;
    body.createdByName = req.user.name;
    body.createdByRole = 'admin';
  },
  afterCreate: (req, notice) => notifyNotice(notice),
});

export const eventsController = crud(Event, {
  searchFields: ['title', 'venue'],
  sort: 'date',
  afterCreate: (req, event) =>
    notifyRoles(['student', 'faculty'], {
      title: `New event: ${event.title}`,
      message: `${event.date.toISOString().slice(0, 10)}${event.venue ? ` at ${event.venue}` : ''}`,
      type: 'event',
    }),
});

// Same faculty ya same class ek time par do jagah nahi ho sakti
const checkClash = async (body, current = {}) => {
  const merged = { ...(current.toObject?.() || current), ...body };
  if (!merged.day || !merged.startTime || !merged.endTime) return;
  if (merged.startTime >= merged.endTime) throw httpError(400, 'End time must be after start time');

  const or = [{ course: merged.course, semester: merged.semester, section: merged.section || 'A' }];
  if (merged.faculty) or.push({ faculty: merged.faculty });

  const clash = await Timetable.findOne({
    _id: { $ne: current._id },
    day: merged.day,
    startTime: { $lt: merged.endTime },
    endTime: { $gt: merged.startTime },
    $or: or,
  }).populate('subject', 'name');
  if (clash) {
    throw httpError(409, `Time clash with ${clash.subject?.name || 'another class'} (${clash.startTime}-${clash.endTime}) on ${clash.day}`);
  }
};

export const timetableController = crud(Timetable, {
  populate: [
    { path: 'course', select: 'name code' },
    { path: 'subject', select: 'name code' },
    { path: 'faculty', select: 'employeeId user', populate: { path: 'user', select: 'name' } },
  ],
  sort: 'day startTime',
  beforeCreate: (req, body) => checkClash(body),
  beforeUpdate: (req, body, doc) => checkClash(body, doc),
});
