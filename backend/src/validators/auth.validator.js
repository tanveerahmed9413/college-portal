import { body } from 'express-validator';

const email = body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email');
const newPassword = body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters');

export const loginRules = [email, body('password').notEmpty().withMessage('Password is required')];
export const forgotRules = [email];
export const resetRules = [email, body('otp').trim().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'), newPassword];
export const passwordRules = [newPassword];
