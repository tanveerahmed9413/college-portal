import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import Role from './models/Role.js';
import { DEFAULT_ROLES } from './config/permissions.js';

// Pehli baar chalne par default roles bana deta hai (seed na bhi chalao to login ke liye roles mil jayein)
const ensureRoles = async () => {
  for (const role of DEFAULT_ROLES) {
    await Role.updateOne({ name: role.name }, { $setOnInsert: role }, { upsert: true });
  }
};

const start = async () => {
  try {
    await connectDB();
    await ensureRoles();
    app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
