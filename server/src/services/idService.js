import { Counter } from '../models/Counter.js';

async function nextSequence(prefix) {
  const year = new Date().getFullYear();
  const key = `${prefix}_${year}`;
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}${year}${String(doc.seq).padStart(5, '0')}`;
}

export function generateComplaintId() {
  return nextSequence('SHS');
}

export function generateSosAlertId() {
  return nextSequence('SOS');
}
