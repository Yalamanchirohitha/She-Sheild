import { SosAlert } from '../models/SosAlert.js';
import { STAFF_ROLES } from '../models/User.js';
import { generateSosAlertId } from '../services/idService.js';
import { sendSosAlertEmails } from '../services/emailService.js';
import { emitToStaff, emitToUser } from '../socket/index.js';

export async function triggerSos(req, res, next) {
  try {
    const { message, latitude, longitude, accuracy } = req.body;
    const alertId = await generateSosAlertId();

    const alert = await SosAlert.create({
      alertId,
      studentId: req.user._id,
      status: 'Active',
      message: message || 'Emergency SOS triggered — immediate help requested.',
      location: {
        latitude: latitude ?? null,
        longitude: longitude ?? null,
        accuracy: accuracy ?? null,
      },
      timeline: [
        {
          status: 'Active',
          note: message || 'SOS alert triggered by student',
          updatedBy: req.user._id,
          updatedByName: req.user.name,
        },
      ],
    });

    const populated = await SosAlert.findById(alert._id).populate(
      'studentId',
      'name email phone department'
    );

    // Immediately broadcast live to all connected staff consoles.
    emitToStaff('sos:new', populated.toObject());

    // Email campus alert inbox & student's trusted contacts asynchronously.
    sendSosAlertEmails(alert, req.user)
      .then(async (notifiedContacts) => {
        await SosAlert.findByIdAndUpdate(alert._id, { notifiedContacts });
        const refreshed = await SosAlert.findById(alert._id).populate(
          'studentId',
          'name email phone department'
        );
        if (refreshed) {
          emitToUser(req.user._id, 'sos:updated', refreshed.toObject());
          emitToStaff('sos:updated', refreshed.toObject());
        }
      })
      .catch(() => {});

    return res.status(201).json({
      message: 'SOS Alert sent! Campus safety and your trusted contacts are being notified.',
      alert: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listSosAlerts(req, res, next) {
  try {
    const isStaff = STAFF_ROLES.includes(req.user.role);
    const status = String(req.query.status || '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const filter = isStaff ? {} : { studentId: req.user._id };
    if (status === 'open') {
      filter.status = { $in: ['Active', 'Acknowledged', 'Dispatched'] };
    } else if (status) {
      filter.status = status;
    }

    const [rows, total, activeCount] = await Promise.all([
      SosAlert.find(filter)
        .populate('studentId', 'name email phone department')
        .populate('acknowledgedBy', 'name role')
        .populate('resolvedBy', 'name role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      SosAlert.countDocuments(filter),
      isStaff
        ? SosAlert.countDocuments({ status: { $in: ['Active', 'Acknowledged', 'Dispatched'] } })
        : SosAlert.countDocuments({
            studentId: req.user._id,
            status: { $in: ['Active', 'Acknowledged', 'Dispatched'] },
          }),
    ]);

    return res.json({
      rows,
      total,
      activeCount,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateSosAlert(req, res, next) {
  try {
    const { status, responderNote } = req.body;
    const alert = await SosAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'SOS alert not found.' });
    }

    alert.status = status;
    if (responderNote) {
      alert.responderNote = responderNote;
    }
    if (status === 'Acknowledged' && !alert.acknowledgedAt) {
      alert.acknowledgedBy = req.user._id;
      alert.acknowledgedAt = new Date();
    }
    if ((status === 'Resolved' || status === 'False Alarm') && !alert.resolvedAt) {
      alert.resolvedBy = req.user._id;
      alert.resolvedAt = new Date();
    }

    alert.timeline.push({
      status,
      note: responderNote || `Status updated to ${status} by ${req.user.name}`,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
    });

    await alert.save();
    await alert.populate([
      { path: 'studentId', select: 'name email phone department' },
      { path: 'acknowledgedBy', select: 'name role' },
      { path: 'resolvedBy', select: 'name role' },
    ]);

    emitToStaff('sos:updated', alert.toObject());
    emitToUser(alert.studentId?._id || alert.studentId, 'sos:updated', alert.toObject());

    return res.json({
      message: `SOS alert marked as ${status}.`,
      alert,
    });
  } catch (err) {
    return next(err);
  }
}
