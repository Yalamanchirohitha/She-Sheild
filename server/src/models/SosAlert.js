import mongoose from 'mongoose';

export const SOS_STATUSES = [
  'Active',
  'Acknowledged',
  'Dispatched',
  'Resolved',
  'False Alarm',
];

const notifiedContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    relationship: { type: String, default: '' },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    emailSent: { type: Boolean, default: false },
    sentAt: { type: Date, default: null },
  },
  { _id: false }
);

const sosTimelineSchema = new mongoose.Schema(
  {
    status: { type: String, enum: SOS_STATUSES, required: true },
    note: { type: String, trim: true, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedByName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const sosAlertSchema = new mongoose.Schema(
  {
    alertId: { type: String, required: true, unique: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: SOS_STATUSES,
      default: 'Active',
      index: true,
    },
    message: { type: String, trim: true, default: '', maxlength: 500 },
    location: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      accuracy: { type: Number, default: null },
    },
    notifiedContacts: { type: [notifiedContactSchema], default: [] },
    acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    acknowledgedAt: { type: Date, default: null },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
    responderNote: { type: String, trim: true, default: '' },
    timeline: { type: [sosTimelineSchema], default: [] },
  },
  { timestamps: true }
);

sosAlertSchema.index({ createdAt: -1 });

export const SosAlert = mongoose.model('SosAlert', sosAlertSchema);
