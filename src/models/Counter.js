import mongoose from 'mongoose';

// Keeps numeric auto-increment ids (1, 2, 3...) just like fakestoreapi.com
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

export async function nextId(name) {
  const c = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { returnDocument: 'after', upsert: true }
  );
  return c.seq;
}

export async function setCounter(name, value) {
  await Counter.findByIdAndUpdate(name, { seq: value }, { upsert: true });
}

export default Counter;
