// Seeds MongoDB with data cloned from https://fakestoreapi.com
// Usage: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import { setCounter } from '../models/Counter.js';
import { upsertAdmin } from './admin.js';

const BASE = 'https://fakestoreapi.com';

async function fetchJSON(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

async function run() {
  await connectDB();

  console.log('Fetching data from fakestoreapi.com ...');
  const [products, carts, users] = await Promise.all([
    fetchJSON('/products'),
    fetchJSON('/carts'),
    fetchJSON('/users'),
  ]);

  await Promise.all([Product.deleteMany({}), Cart.deleteMany({}), User.deleteMany({})]);

  // Every product gets a status; all start "active"
  await Product.insertMany(
    products.map(({ id, title, price, description, category, image, rating }) => ({
      id, title, price, description, category, image, rating, status: 'active',
    }))
  );

  await Cart.insertMany(
    carts.map(({ id, userId, date, products }) => ({ id, userId, date, products }))
  );

  // Use save() so passwords are hashed by the pre-save hook
  for (const u of users) {
    const { id, email, username, password, name, address, phone } = u;
    await new User({ id, email, username, password, name, address, phone }).save();
  }

  const maxId = (arr) => Math.max(0, ...arr.map((x) => x.id));
  await setCounter('products', maxId(products));
  await setCounter('carts', maxId(carts));
  await setCounter('users', maxId(users));

  await upsertAdmin();

  console.log(`Seeded ${products.length} products, ${carts.length} carts, ${users.length} users`);
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
