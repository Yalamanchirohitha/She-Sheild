import path from 'node:path';
import { Complaint } from '../models/Complaint.js';
import { STAFF_ROLES } from '../models/User.js';
import { fileExists, resolveSafeUploadPath } from '../services/storageService.js';

export async function serveEvidenceImage(req, res, next) {
  try {
    const filename = path.basename(String(req.params.filename || ''));
    const complaint = await Complaint.findOne({ 'images.filename': filename }).select(
      'userId images'
    );

    if (!complaint) {
      return res.status(404).json({ message: 'Evidence image not found.' });
    }

    const isStaff = STAFF_ROLES.includes(req.user.role);
    const isOwner = String(complaint.userId) === String(req.user._id);

    if (!isStaff && !isOwner) {
      return res.status(403).json({ message: 'Access denied to this evidence file.' });
    }

    if (!(await fileExists(filename))) {
      return res.status(404).json({ message: 'File missing from storage.' });
    }

    const meta = complaint.images.find((img) => img.filename === filename);
    const filePath = resolveSafeUploadPath(filename);

    res.setHeader('Content-Type', meta?.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.sendFile(filePath);
  } catch (err) {
    return next(err);
  }
}
