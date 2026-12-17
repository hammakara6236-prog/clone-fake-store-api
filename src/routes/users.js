import { Router } from 'express';
import User from '../models/User.js';
import { nextId } from '../models/Counter.js';
import { asyncHandler, parseLimit, parseSort, parseId, notFound } from '../utils/helpers.js';

const router = Router();
const EDITABLE = ['email', 'username', 'password', 'name', 'address', 'phone'];

function pick(body = {}) {
  const out = {};
  for (const k of EDITABLE) if (body[k] !== undefined) out[k] = body[k];
  return out;
}

// GET /users?limit=&sort=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const users = await User.find().sort({ id: parseSort(req) }).limit(parseLimit(req));
    res.json(users);
  })
);

// GET /users/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const user = await User.findOne({ id });
    if (!user) return notFound(res, 'User');
    res.json(user);
  })
);

// POST /users
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const user = new User(pick(req.body));
    await user.validate();
    user.id = await nextId('users');
    await user.save();
    res.status(201).json(user);
  })
);

// PUT / PATCH /users/:id
const update = asyncHandler(async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const user = await User.findOne({ id });
  if (!user) return notFound(res, 'User');
  user.set(pick(req.body));
  await user.save();
  res.json(user);
});
router.put('/:id', update);
router.patch('/:id', update);

// DELETE /users/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const user = await User.findOneAndDelete({ id });
    if (!user) return notFound(res, 'User');
    res.json(user);
  })
);

export default router;
