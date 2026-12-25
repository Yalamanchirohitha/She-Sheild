import mongoose from 'mongoose';

const safetyResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    link: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
      validate: {
        validator(v) {
          if (!v) return true;
          try {
            const parsed = new URL(v);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Resource link must be a valid http:// or https:// URL.',
      },
    },
  },
  { timestamps: true }
);

export const SafetyResource = mongoose.model('SafetyResource', safetyResourceSchema);
