import { Router } from 'express';
import Cart from '../models/Cart.js';
import { nextId } from '../models/Counter.js';
import { asyncHandler, parseLimit, parseSort, parseId, notFound } from '../utils/helpers.js';

const router = Router();

// ?startdate=2019-12-10&enddate=2020-10-10
function dateFilter(req) {
  const { startdate, enddate } = req.query;
  if (!startdate && !enddate) return {};
  const date = {};
  if (startdate) date.$gte = new Date(startdate);
  if (enddate) date.$lte = new Date(enddate);
  return { date };
}

// GET /carts?limit=&sort=&startdate=&enddate=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const carts = await Cart.find(dateFilter(req)).sort({ id: parseSort(req) }).limit(parseLimit(req));
    res.json(carts);
  })
);

// GET /carts/user/:userId
router.get(
  '/user/:id',
  asyncHandler(async (req, res) => {
    const userId = parseId(req, res);
    if (userId === null) return;
    const carts = await Cart.find({ userId, ...dateFilter(req) })
      .sort({ id: parseSort(req) })
      .limit(parseLimit(req));
    res.json(carts);
  })
);

// GET /carts/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const cart = await Cart.findOne({ id });
    if (!cart) return notFound(res, 'Cart');
    res.json(cart);
  })
);

// POST /carts
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { userId, date, products } = req.body || {};
    const cart = new Cart({ userId, date, products });
    await cart.validate();
    cart.id = await nextId('carts');
    await cart.save();
    res.status(201).json(cart);
  })
);

// PUT / PATCH /carts/:id
const update = asyncHandler(async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const cart = await Cart.findOne({ id });
  if (!cart) return notFound(res, 'Cart');
  const { userId, date, products } = req.body || {};
  if (userId !== undefined) cart.userId = userId;
  if (date !== undefined) cart.date = date;
  if (products !== undefined) cart.products = products;
  await cart.save();
  res.json(cart);
});
router.put('/:id', update);
router.patch('/:id', update);

// DELETE /carts/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const cart = await Cart.findOneAndDelete({ id });
    if (!cart) return notFound(res, 'Cart');
    res.json(cart);
  })
);

export default router;
