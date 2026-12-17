import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/carts.js';
import userRoutes from './routes/users.js';
import authRoutes from './routes/auth.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    name: 'Fake Store API clone',
    resources: ['/products', '/carts', '/users', '/auth/login'],
  });
});

app.use('/products', productRoutes);
app.use('/carts', cartRoutes);
app.use('/users', userRoutes);
app.use('/auth', authRoutes);

app.use((_req, res) => res.status(404).json({ status: 'error', message: 'Route not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      status: 'error',
      message: Object.values(err.errors).map((e) => e.message).join(', '),
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      status: 'error',
      message: `Duplicate value for ${Object.keys(err.keyValue || {}).join(', ')}`,
    });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 'error', message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ status: 'error', message: 'Internal server error' });
});

export default app;
