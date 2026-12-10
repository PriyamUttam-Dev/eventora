import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    // select:false → the hash is never returned by queries unless asked for explicitly.
    password: { type: String, required: true, select: false },
    logo: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 1000 },
    website: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    // Set once the owner enters the code we emailed. Accounts created before this field existed have no value and count as verified.
    emailVerified: { type: Boolean, default: false },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

organizationSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

organizationSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

organizationSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export const Organization = mongoose.model('Organization', organizationSchema);
