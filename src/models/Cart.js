import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    userId: { type: Number, required: true, index: true },
    date: { type: Date, default: Date.now },
    products: [
      {
        _id: false,
        productId: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
  },
  {
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

export default mongoose.model('Cart', cartSchema);
