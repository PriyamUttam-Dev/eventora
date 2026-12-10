import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Platform owner accounts. Kept in a separate collection from organizations so an
// org account can never be "upgraded" to admin by editing a role field.
const adminSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Platform Admin' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

adminSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

adminSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

adminSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export const Admin = mongoose.model('Admin', adminSchema);
