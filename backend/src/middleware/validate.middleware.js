import { validationResult } from 'express-validator';

// Put after express-validator rules. Sends the first error message.
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
  next();
};
