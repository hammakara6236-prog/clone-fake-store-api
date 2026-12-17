import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/helpers.js';

const router = Router();

// POST /auth/login   body: { "username": "mor_2314", "password": "83r5^_" }
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ status: 'error', message: 'username and password are required' });
    }
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ status: 'error', message: 'username or password is incorrect' });
    }
    const token = jwt.sign(
      { sub: user.id, user: user.username, role: user.role },
      process.env.JWT_SECRET || 'change_this_secret',
      { expiresIn: '1d' }
    );
    res.json({ token });
  })
);

export default router;
