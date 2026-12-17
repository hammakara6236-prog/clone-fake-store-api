import mongoose from 'mongoose';

export async function connectDB() {
  const url = process.env.MONGO_URL;
  if (!url) throw new Error('MONGO_URL is not set in .env');
  await mongoose.connect(url, { dbName: process.env.DB_NAME || 'fakestore' });
  console.log(`MongoDB connected (db: ${mongoose.connection.name})`);
}
