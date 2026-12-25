import mongoose from 'mongoose';
import { Complaint } from '../models/Complaint.js';
import { User, STAFF_ROLES } from '../models/User.js';
import { generateComplaintId } from '../services/idService.js';
import { deleteUploadedFile } from '../services/storageService.js';
import {
  sendComplaintStatusEmail,
  sendComplaintSubmittedEmails,
} from '../services/emailService.js';
import { emitToStaff, emitToUser } from '../socket/index.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strips reporter identity whenever a staff member views an anonymous complaint.
 */
export function sanitizeComplaintForViewer(complaintDoc, viewerRole) {
  const obj = typeof complaintDoc.toObject === 'function' ? complaintDoc.toObject() : { ...complaintDoc };
  const isStaff = STAFF_ROLES.includes(viewerRole);

  if (isStaff && obj.isAnonymous) {
    obj.student = {
      name: 'Anonymous',
      email: '',
      phone: '',
      department: 'Identity protected',
    };
    obj.userId = null;
  } else if (obj.userId && typeof obj.userId === 'object') {
    obj.student = {
      _id: obj.userId._id,
      name: obj.userId.name,
      email: obj.userId.email,
      phone: obj.userId.phone,
      department: obj.userId.department,
    };
    obj.userId = obj.userId._id;
  }

  return obj;
}

export async function createComplaint(req, res, next) {
  try {
    const { category, priority, title, description, latitude, longitude, isAnonymous } =
      req.body;
    const complaintId = await generateComplaintId();

    const images = (req.files || []).map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    }));

    const complaint = await Complaint.create({
      complaintId,
      userId: req.user._id,
      category,
      priority,
      title,
      description,
      location: {
        latitude: latitude ?? null,
        longitude: longitude ?? null,
      },
      isAnonymous: Boolean(isAnonymous),
      status: 'Pending',
      images,
      statusHistory: [
        {
          status: 'Pending',
          priority,
          remark: 'Complaint submitted',
          updatedBy: req.user._id,
          updatedByRole: 'student',
        },
      ],
    });

    // Send emails & live staff event asynchronously so submission stays fast.
    sendComplaintSubmittedEmails(complaint, req.user).catch(() => {});
    emitToStaff('complaint:new', {
      id: String(complaint._id),
      complaintId: complaint.complaintId,
      title: complaint.title,
      category: complaint.category,
      priority: complaint.priority,
      isAnonymous: complaint.isAnonymous,
      createdAt: complaint.createdAt,
    });

    return res.status(201).json({
      message: 'Complaint submitted successfully.',
      complaint: sanitizeComplaintForViewer(complaint, req.user.role),
    });
  } catch (err) {
    // Cleanup any orphaned files if DB save fails.
    for (const file of req.files || []) {
      await deleteUploadedFile(file.filename);
    }
    return next(err);
  }
}

export async function listComplaints(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const status = String(req.query.status || '').trim();
    const priority = String(req.query.priority || '').trim();
    const category = String(req.query.category || '').trim();
    const anonymous = String(req.query.anonymous || '').trim();
    const assigned = String(req.query.assigned || '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const isStaff = STAFF_ROLES.includes(req.user.role);
    const filter = isStaff ? {} : { userId: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (isStaff && anonymous === 'true') filter.isAnonymous = true;
    if (isStaff && anonymous === 'false') filter.isAnonymous = false;
    if (isStaff && assigned === 'me') filter.assignedTo = req.user._id;
    if (isStaff && assigned === 'unassigned') filter.assignedTo = null;

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      const orClauses = [{ complaintId: rx }, { title: rx }, { category: rx }];

      // FIX for legacy PHP anonymous search leak:
      // Staff name/email search ONLY matches non-anonymous complaints.
      if (isStaff) {
        const matchedUsers = await User.find({
          role: 'student',
          $or: [{ name: rx }, { email: rx }],
        }).select('_id');
        if (matchedUsers.length > 0) {
          orClauses.push({
            isAnonymous: false,
            userId: { $in: matchedUsers.map((u) => u._id) },
          });
        }
      }

      filter.$or = orClauses;
    }

    const [docs, total] = await Promise.all([
      Complaint.find(filter)
        .populate('userId', 'name email phone department')
        .populate('assignedTo', 'name email role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Complaint.countDocuments(filter),
    ]);

    return res.json({
      rows: docs.map((d) => sanitizeComplaintForViewer(d, req.user.role)),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getComplaint(req, res, next) {
  try {
    const isStaff = STAFF_ROLES.includes(req.user.role);
    const idParam = req.params.id;
    const query = mongoose.isValidObjectId(idParam)
      ? { _id: idParam }
      : { complaintId: idParam };

    const complaint = await Complaint.findOne(query)
      .populate('userId', 'name email phone department')
      .populate('assignedTo', 'name email role department')
      .populate('statusHistory.updatedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (!isStaff && String(complaint.userId?._id || complaint.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You do not have access to this complaint.' });
    }

    return res.json({
      complaint: sanitizeComplaintForViewer(complaint, req.user.role),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      'userId',
      'name email phone department'
    );
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const { status, priority, adminRemark, assignedTo } = req.body;
    const changes = [];

    if (status && status !== complaint.status) {
      complaint.status = status;
      changes.push(`Status changed to ${status}`);
    }

    if (priority && priority !== complaint.priority) {
      complaint.priority = priority;
      changes.push(`Priority changed to ${priority}`);
    }

    if (typeof adminRemark === 'string') {
      complaint.adminRemark = adminRemark;
    }

    if (assignedTo !== undefined && req.user.role === 'admin') {
      if (!assignedTo) {
        complaint.assignedTo = null;
        changes.push('Case unassigned');
      } else {
        const staffMember = await User.findOne({
          _id: assignedTo,
          role: { $in: STAFF_ROLES },
          isActive: true,
        });
        if (!staffMember) {
          return res.status(400).json({ message: 'Selected staff member is invalid.' });
        }
        complaint.assignedTo = staffMember._id;
        changes.push(`Assigned to ${staffMember.name} (${staffMember.role})`);
      }
    }

    const remarkText =
      (typeof adminRemark === 'string' && adminRemark.trim()) ||
      changes.join(' · ') ||
      'Case reviewed by safety team';

    complaint.statusHistory.push({
      status: complaint.status,
      priority: complaint.priority,
      remark: remarkText,
      updatedBy: req.user._id,
      updatedByRole: req.user.role,
    });

    await complaint.save();
    await complaint.populate([
      { path: 'assignedTo', select: 'name email role department' },
      { path: 'statusHistory.updatedBy', select: 'name role' },
    ]);

    if (complaint.userId?.email) {
      sendComplaintStatusEmail(complaint, complaint.userId).catch(() => {});
    }

    emitToUser(complaint.userId?._id || complaint.userId, 'complaint:updated', {
      id: String(complaint._id),
      complaintId: complaint.complaintId,
      status: complaint.status,
      priority: complaint.priority,
    });

    return res.json({
      message: 'Complaint updated successfully.',
      complaint: sanitizeComplaintForViewer(complaint, req.user.role),
    });
  } catch (err) {
    return next(err);
  }
}
