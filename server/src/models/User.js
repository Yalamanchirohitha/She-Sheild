import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const trustedContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    relationship: { type: String, trim: true, default: 'Family', maxlength: 60 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    notifyOnSos: { type: Boolean, default: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    department: { type: String, trim: true, default: '', maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['student', 'admin', 'security', 'counselor'],
      default: 'student',
      index: true,
    },
    isActive: { type: Boolean, default: true },
    trustedContacts: {
      type: [trustedContactSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'You can save up to 5 trusted contacts.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

/**
 * Verifies a plaintext password against bcrypt hashes, including legacy
 * PHP password_hash() hashes ($2y$...) migrated from MySQL.
 */
userSchema.methods.comparePassword = async function comparePassword(plain) {
  if (!this.passwordHash) return false;
  const normalizedHash = this.passwordHash.startsWith('$2y$')
    ? `$2a$${this.passwordHash.slice(4)}`
    : this.passwordHash;
  return bcrypt.compare(plain, normalizedHash);
};

userSchema.methods.isLegacyPhpHash = function isLegacyPhpHash() {
  return Boolean(this.passwordHash && this.passwordHash.startsWith('$2y$'));
};

export const User = mongoose.model('User', userSchema);
export const STAFF_ROLES = ['admin', 'security', 'counselor'];
export const ALL_ROLES = ['student', ...STAFF_ROLES];
