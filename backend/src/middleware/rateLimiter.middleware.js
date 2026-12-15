import rateLimit from 'express-rate-limit';

const skip = () => process.env.NODE_ENV === 'test';

// Whole API: 600 requests per 15 minutes per IP
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  skip,
  message: { success: false, message: 'Too many requests, please try again later' },
});

// Login / OTP routes: 30 attempts per 15 minutes per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skip,
  message: { success: false, message: 'Too many attempts, please try again after 15 minutes' },
});
