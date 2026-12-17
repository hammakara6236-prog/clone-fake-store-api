// Shared helpers that mimic fakestoreapi.com query behaviour

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// ?limit=5
export function parseLimit(req) {
  const n = parseInt(req.query.limit, 10);
  return Number.isFinite(n) && n > 0 ? n : 0; // 0 = no limit in mongoose
}

// ?sort=desc  (sorted by id, default asc)
export function parseSort(req) {
  return req.query.sort === 'desc' ? -1 : 1;
}

export function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ status: 'error', message: 'id should be a positive number' });
    return null;
  }
  return id;
}

export function notFound(res, what = 'Resource') {
  return res.status(404).json({ status: 'error', message: `${what} not found` });
}
