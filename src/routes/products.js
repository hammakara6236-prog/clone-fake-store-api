import { Router } from 'express';
import Product, { PRODUCT_STATUS } from '../models/Product.js';
import { nextId } from '../models/Counter.js';
import { asyncHandler, parseLimit, parseSort, parseId, notFound } from '../utils/helpers.js';

const router = Router();
const EDITABLE = ['title', 'price', 'description', 'category', 'image', 'rating', 'status'];

function pick(body) {
  const out = {};
  for (const k of EDITABLE) if (body[k] !== undefined) out[k] = body[k];
  return out;
}

// ?status=active|inactive  (optional filter)
function statusFilter(req, res) {
  const { status } = req.query;
  if (status === undefined) return {};
  if (!PRODUCT_STATUS.includes(status)) {
    res.status(400).json({ status: 'error', message: 'status must be "active" or "inactive"' });
    return null;
  }
  return { status };
}

// GET /products?limit=5&sort=desc&status=active
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = statusFilter(req, res);
    if (!filter) return;
    const products = await Product.find(filter).sort({ id: parseSort(req) }).limit(parseLimit(req));
    res.json(products);
  })
);

// GET /products/categories
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const filter = statusFilter(req, res);
    if (!filter) return;
    const categories = await Product.distinct('category', filter);
    res.json(categories.sort());
  })
);

// GET /products/category/:category?limit=&sort=&status=
router.get(
  '/category/:category',
  asyncHandler(async (req, res) => {
    const filter = statusFilter(req, res);
    if (!filter) return;
    const products = await Product.find({ ...filter, category: req.params.category })
      .sort({ id: parseSort(req) })
      .limit(parseLimit(req));
    res.json(products);
  })
);

// GET /products/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const product = await Product.findOne({ id });
    if (!product) return notFound(res, 'Product');
    res.json(product);
  })
);

// POST /products
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = pick(req.body);
    const product = new Product(data);
    await product.validate(); // validate before consuming an id
    product.id = await nextId('products');
    await product.save();
    res.status(201).json(product);
  })
);

// PUT /products/:id  (full replace) & PATCH /products/:id (partial update)
const update = (replace) =>
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const product = await Product.findOne({ id });
    if (!product) return notFound(res, 'Product');

    const data = pick(req.body);
    if (replace) {
      for (const k of EDITABLE) product[k] = undefined;
    }
    product.set(data);
    await product.save();
    res.json(product);
  });

router.put('/:id', update(true));
router.patch('/:id', update(false));

// PATCH /products/:id/status   body: { "status": "active" | "inactive" }
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const { status } = req.body || {};
    if (!PRODUCT_STATUS.includes(status)) {
      return res
        .status(400)
        .json({ status: 'error', message: 'status must be "active" or "inactive"' });
    }
    const product = await Product.findOneAndUpdate({ id }, { status }, { returnDocument: 'after' });
    if (!product) return notFound(res, 'Product');
    res.json(product);
  })
);

// DELETE /products/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const product = await Product.findOneAndDelete({ id });
    if (!product) return notFound(res, 'Product');
    res.json(product);
  })
);

export default router;
