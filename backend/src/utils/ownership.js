import Subject from '../models/Subject.js';
import { httpError } from './httpError.js';

// Faculty sirf apne assigned subject par kaam kar sakta hai.
export const ownSubject = async (req, subjectId) => {
  if (!subjectId) throw httpError(400, 'Subject is required');
  const subject = await Subject.findById(subjectId);
  if (!subject) throw httpError(404, 'Subject not found');
  if (String(subject.faculty) !== String(req.faculty._id)) {
    throw httpError(403, 'This subject is not assigned to you');
  }
  return subject;
};
