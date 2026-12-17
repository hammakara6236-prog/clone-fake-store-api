// Creates (or resets) the admin account without touching other data.
// Usage: npm run seed:admin
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { nextId } from '../models/Counter.js';

export const ADMIN = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || '12341234',
  email: process.env.ADMIN_EMAIL || 'admin@fakestore.com',
};

export async function upsertAdmin() {
  let admin = await User.findOne({ username: ADMIN.username });
  if (!admin) {
    admin = new User({
      id: await nextId('users'),
      username: ADMIN.username,
      email: ADMIN.email,
      name: { firstname: 'admin', lastname: '' },
    });
  }
  admin.password = ADMIN.password; // hashed by pre-save hook
  admin.role = 'admin';
  await admin.save();
  console.log(`Admin ready: username="${admin.username}" (id ${admin.id})`);
  return admin;
}

// Run directly
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  connectDB()
    .then(upsertAdmin)
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}
