import mongoose from 'mongoose';

export const PRODUCT_STATUS = ['active', 'inactive'];

const toJSON = {
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
};

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    category: { type: String, required: true, trim: true, index: true },
    image: { type: String, default: '' },
    rating: {
      rate: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: { values: PRODUCT_STATUS, message: 'status must be "active" or "inactive"' },
      default: 'active',
      index: true,
    },
  },
  { timestamps: true, toJSON }
);

export default mongoose.model('Product', productSchema);
