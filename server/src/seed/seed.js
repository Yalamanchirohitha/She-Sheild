import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Complaint } from '../models/Complaint.js';
import { SosAlert } from '../models/SosAlert.js';
import { EmergencyContact } from '../models/EmergencyContact.js';
import { SafetyResource } from '../models/SafetyResource.js';
import { Counter } from '../models/Counter.js';

async function upsertUser({ name, email, phone, department, password, role, trustedContacts = [] }) {
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 12);
    user = await User.create({
      name,
      email,
      phone,
      department,
      passwordHash,
      role,
      trustedContacts,
    });
    console.log(`[Seed] Created ${role}: ${email}`);
  } else {
    console.log(`[Seed] Exists ${role}: ${email}`);
  }
  return user;
}

async function seed() {
  await connectDB();

  const admin = await upsertUser({
    name: 'Campus Admin',
    email: 'admin@sheshield.test',
    phone: '+91-9876500001',
    department: 'Administration',
    password: 'password',
    role: 'admin',
  });

  const security = await upsertUser({
    name: 'Chief Security Officer',
    email: 'security@sheshield.test',
    phone: '+91-9876500002',
    department: 'Campus Security',
    password: 'password',
    role: 'security',
  });

  const counselor = await upsertUser({
    name: 'Dr. Meera Nair',
    email: 'counselor@sheshield.test',
    phone: '+91-9876500003',
    department: 'Student Counseling',
    password: 'password',
    role: 'counselor',
  });

  const student = await upsertUser({
    name: 'Demo Student',
    email: 'student@sheshield.test',
    phone: '+91-9000000000',
    department: 'Computer Science',
    password: 'password',
    role: 'student',
    trustedContacts: [
      {
        name: 'Ananya Rao',
        relationship: 'Mother',
        phone: '+91-9845012345',
        email: 'parent.demo@sheshield.test',
        notifyOnSos: true,
      },
      {
        name: 'Priya Menon',
        relationship: 'Roommate',
        phone: '+91-9845098765',
        email: '',
        notifyOnSos: false,
      },
    ],
  });

  if ((await EmergencyContact.countDocuments()) === 0) {
    await EmergencyContact.insertMany([
      {
        department: 'Police',
        name: 'Police Emergency',
        phone: '100',
        email: 'police@example.edu',
      },
      {
        department: "Women's Helpline",
        name: 'Women Helpline',
        phone: '1091',
        email: 'helpline@example.edu',
      },
      {
        department: 'Campus Security',
        name: 'Campus Security Desk',
        phone: '+91-9876543210',
        email: 'security@example.edu',
      },
      {
        department: 'Ambulance',
        name: 'Medical Emergency',
        phone: '108',
        email: 'medical@example.edu',
      },
      {
        department: 'Counseling',
        name: '24x7 Student Support Desk',
        phone: '+91-9876543299',
        email: 'counselor@example.edu',
      },
    ]);
    console.log('[Seed] Seeded 5 emergency contacts.');
  }

  if ((await SafetyResource.countDocuments()) === 0) {
    await SafetyResource.insertMany([
      {
        title: 'Emergency Response Guidelines',
        description:
          'Know how to respond quickly during unsafe situations on or near campus, including instant SOS steps.',
        link: 'https://www.ncw.nic.in/helplines',
      },
      {
        title: 'Personal Safety Tips',
        description:
          'Practical tips for late-evening travel, campus movement, digital privacy, and confidential reporting.',
        link: 'https://www.who.int/health-topics/violence-against-women',
      },
      {
        title: 'Campus Support Process',
        description:
          'Learn how complaints are reviewed, assigned to security or counselors, escalated, and resolved.',
        link: '',
      },
    ]);
    console.log('[Seed] Seeded 3 safety resources.');
  }

  const year = new Date().getFullYear();
  if ((await Complaint.countDocuments()) === 0) {
    const samples = [
      {
        complaintId: `SHS${year}00001`,
        userId: student._id,
        category: 'Unsafe Area',
        title: 'Broken streetlights near Library West Pathway',
        description:
          'Three consecutive streetlights behind the west wing of the central library have been out for four evenings, leaving the footpath very dark after 7 PM.',
        location: { latitude: 17.4401, longitude: 78.3489 },
        isAnonymous: false,
        status: 'Under Review',
        priority: 'High',
        assignedTo: security._id,
        adminRemark: 'Maintenance and evening patrol notified.',
        statusHistory: [
          {
            status: 'Pending',
            priority: 'High',
            remark: 'Complaint submitted',
            updatedBy: student._id,
            updatedByRole: 'student',
          },
          {
            status: 'Under Review',
            priority: 'High',
            remark: 'Assigned to Campus Security. Evening patrol deployed while lights are repaired.',
            updatedBy: admin._id,
            updatedByRole: 'admin',
          },
        ],
      },
      {
        complaintId: `SHS${year}00002`,
        userId: student._id,
        category: 'Transport Issue',
        title: 'Late shuttle delay at Hostel Gate 2',
        description:
          'The 9:15 PM campus shuttle arrived 30 minutes late without notice, leaving several students waiting outside near the main road.',
        location: { latitude: 17.4422, longitude: 78.3511 },
        isAnonymous: true,
        status: 'Pending',
        priority: 'Medium',
        assignedTo: null,
        adminRemark: '',
        statusHistory: [
          {
            status: 'Pending',
            priority: 'Medium',
            remark: 'Complaint submitted',
            updatedBy: student._id,
            updatedByRole: 'student',
          },
        ],
      },
      {
        complaintId: `SHS${year}00003`,
        userId: student._id,
        category: 'Harassment',
        title: 'Follow-up counseling support request',
        description:
          'Requesting confidential guidance regarding repeated unwelcome messages from an unknown social account.',
        location: { latitude: null, longitude: null },
        isAnonymous: true,
        status: 'Resolved',
        priority: 'Medium',
        assignedTo: counselor._id,
        adminRemark: 'Student supported via counseling and digital safety checklist shared.',
        statusHistory: [
          {
            status: 'Pending',
            priority: 'Medium',
            remark: 'Complaint submitted',
            updatedBy: student._id,
            updatedByRole: 'student',
          },
          {
            status: 'Under Review',
            priority: 'Medium',
            remark: 'Assigned to Student Counseling.',
            updatedBy: admin._id,
            updatedByRole: 'admin',
          },
          {
            status: 'Resolved',
            priority: 'Medium',
            remark: 'Student supported via counseling and digital safety checklist shared.',
            updatedBy: counselor._id,
            updatedByRole: 'counselor',
          },
        ],
      },
    ];

    await Complaint.insertMany(samples);
    await Counter.findByIdAndUpdate(
      `SHS_${year}`,
      { $max: { seq: samples.length } },
      { upsert: true }
    );
    console.log('[Seed] Seeded 3 sample complaints.');
  }

  if ((await SosAlert.countDocuments()) === 0) {
    await SosAlert.create({
      alertId: `SOS${year}00001`,
      studentId: student._id,
      status: 'Resolved',
      message: 'Drill test SOS alert near Main Auditorium.',
      location: { latitude: 17.441, longitude: 78.3495, accuracy: 18 },
      acknowledgedBy: security._id,
      acknowledgedAt: new Date(Date.now() - 3600 * 1000),
      resolvedBy: security._id,
      resolvedAt: new Date(Date.now() - 3000 * 1000),
      responderNote: 'Verified safety drill completed cleanly.',
      timeline: [
        {
          status: 'Active',
          note: 'Drill test SOS alert near Main Auditorium.',
          updatedBy: student._id,
          updatedByName: student.name,
        },
        {
          status: 'Acknowledged',
          note: 'Security desk acknowledged alert.',
          updatedBy: security._id,
          updatedByName: security.name,
        },
        {
          status: 'Resolved',
          note: 'Verified safety drill completed cleanly.',
          updatedBy: security._id,
          updatedByName: security.name,
        },
      ],
    });
    await Counter.findByIdAndUpdate(`SOS_${year}`, { $max: { seq: 1 } }, { upsert: true });
    console.log('[Seed] Seeded 1 historical SOS drill alert.');
  }

  console.log('\n[Seed] Complete! Default dev credentials (password for all: "password"):');
  console.log('  Admin:     admin@sheshield.test');
  console.log('  Security:  security@sheshield.test');
  console.log('  Counselor: counselor@sheshield.test');
  console.log('  Student:   student@sheshield.test\n');

  await disconnectDB();
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
