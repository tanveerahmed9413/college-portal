import AuditLog from '../models/AuditLog.js';

const VERBS = { POST: 'CREATE', PUT: 'UPDATE', PATCH: 'UPDATE', DELETE: 'DELETE' };

// Har successful write request ko audit log me daal deta hai (protect ke baad lagana hai).
export const auditTrail = (req, res, next) => {
  if (!VERBS[req.method]) return next();
  res.on('finish', () => {
    if (!req.user || res.statusCode >= 400) return;
    const segments = req.originalUrl.split('?')[0].split('/').filter(Boolean); // [api, admin, students, :id]
    const entity = segments[2] || 'system';
    AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.role,
      action: `${VERBS[req.method]} ${entity}`,
      entity,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      status: res.statusCode,
      ip: req.ip,
    }).catch(() => {});
  });
  next();
};
