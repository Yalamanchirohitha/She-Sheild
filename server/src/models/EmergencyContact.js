import mongoose from 'mongoose';

const emergencyContactSchema = new mongoose.Schema(
  {
    department: { type: String, required: true, trim: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
  },
  { timestamps: true }
);

emergencyContactSchema.index({ department: 1, name: 1 });

export const EmergencyContact = mongoose.model('EmergencyContact', emergencyContactSchema);
