import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    name: {
      firstname: { type: String, default: '' },
      lastname: { type: String, default: '' },
    },
    address: {
      city: String,
      street: String,
      number: Number,
      zipcode: String,
      geolocation: { lat: String, long: String },
    },
    phone: String,
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  {
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id;
        delete ret.password;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
