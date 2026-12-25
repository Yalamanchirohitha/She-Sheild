import { Complaint } from '../models/Complaint.js';
import { User } from '../models/User.js';
import { EmergencyContact } from '../models/EmergencyContact.js';
import { SosAlert } from '../models/SosAlert.js';
import { sanitizeComplaintForViewer } from './complaintController.js';

export async function getStudentDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const [countsAgg, latest, contacts, activeSos] = await Promise.all([
      Complaint.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Complaint.find({ userId }).sort({ createdAt: -1 }).limit(5),
      EmergencyContact.find().sort({ department: 1, name: 1 }).limit(4),
      SosAlert.findOne({
        studentId: userId,
        status: { $in: ['Active', 'Acknowledged', 'Dispatched'] },
      }).sort({ createdAt: -1 }),
    ]);

    const counts = { total: 0, Pending: 0, 'Under Review': 0, Resolved: 0, Rejected: 0 };
    for (const row of countsAgg) {
      counts[row._id] = row.count;
      counts.total += row.count;
    }

    return res.json({
      counts,
      latestComplaints: latest,
      emergencyContacts: contacts,
      trustedContactsCount: req.user.trustedContacts?.length || 0,
      activeSos,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getStaffDashboard(req, res, next) {
  try {
    const [
      studentsCount,
      totalComplaints,
      pendingCount,
      reviewCount,
      resolvedCount,
      highPriorityCount,
      statusChart,
      categoryChart,
      priorityChart,
      latestDocs,
      openSosAlerts,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'Under Review' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ priority: 'High' }),
      Complaint.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$category', total: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$priority', total: { $sum: 1 } } }]),
      Complaint.find()
        .populate('userId', 'name email department')
        .populate('assignedTo', 'name role')
        .sort({ createdAt: -1 })
        .limit(8),
      SosAlert.find({ status: { $in: ['Active', 'Acknowledged', 'Dispatched'] } })
        .populate('studentId', 'name email phone department')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    return res.json({
      stats: {
        students: studentsCount,
        complaints: totalComplaints,
        pending: pendingCount,
        review: reviewCount,
        resolved: resolvedCount,
        high: highPriorityCount,
        activeSos: openSosAlerts.length,
      },
      charts: {
        status: statusChart.map((r) => ({ label: r._id, total: r.total })),
        category: categoryChart.map((r) => ({ label: r._id, total: r.total })),
        priority: priorityChart.map((r) => ({ label: r._id, total: r.total })),
      },
      latestComplaints: latestDocs.map((d) => sanitizeComplaintForViewer(d, req.user.role)),
      openSosAlerts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicStats(_req, res, next) {
  try {
    const [contactsCount, resourcesCount] = await Promise.all([
      EmergencyContact.countDocuments(),
      Complaint.countDocuments({ status: 'Resolved' }),
    ]);
    return res.json({
      helplines: contactsCount,
      resolvedCases: resourcesCount,
      responseMode: '24/7 Live SOS',
    });
  } catch (err) {
    return next(err);
  }
}
