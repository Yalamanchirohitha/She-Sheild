import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const historySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Resolved', 'Rejected'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
    },
    remark: { type: String, trim: true, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedByRole: { type: String, default: 'student' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

export const COMPLAINT_CATEGORIES = [
  'Harassment',
  'Stalking',
  'Unsafe Area',
  'Transport Issue',
  'Other',
];
export const COMPLAINT_STATUSES = ['Pending', 'Under Review', 'Resolved', 'Rejected'];
export const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High'];

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: COMPLAINT_CATEGORIES,
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    location: {
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
    },
    isAnonymous: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'Pending',
      index: true,
    },
    priority: {
      type: String,
      enum: COMPLAINT_PRIORITIES,
      default: 'Low',
      index: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    adminRemark: { type: String, trim: true, default: '' },
    images: { type: [imageSchema], default: [] },
    statusHistory: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ title: 'text', complaintId: 'text', category: 'text' });

export const Complaint = mongoose.model('Complaint', complaintSchema);
