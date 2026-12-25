import { getTransporter } from '../config/mailer.js';
import { env } from '../config/env.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(title, bodyHtml) {
  return `
    <div style="font-family: Inter, Arial, sans-serif; background:#f8f9fa; padding:24px; color:#222235;">
      <div style="max-width:580px; margin:0 auto; background:#ffffff; border-radius:18px; overflow:hidden; box-shadow:0 12px 32px rgba(34,34,53,0.08);">
        <div style="background:linear-gradient(135deg,#e91e63,#6a1b9a); padding:24px 28px; color:#ffffff;">
          <h1 style="margin:0; font-size:22px; font-weight:700;">SheShield</h1>
          <p style="margin:4px 0 0; font-size:13px; opacity:0.9;">Empowering Women. Ensuring Safety.</p>
        </div>
        <div style="padding:28px;">
          <h2 style="margin:0 0 12px; font-size:18px; color:#222235;">${escapeHtml(title)}</h2>
          ${bodyHtml}
        </div>
        <div style="background:#f8f9fa; padding:14px 28px; font-size:12px; color:#6b7280; text-align:center;">
          This is an automated safety notification from SheShield Portal.
        </div>
      </div>
    </div>
  `;
}

async function safeSend({ to, subject, text, html }) {
  if (!to) return false;
  try {
    await getTransporter().sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (err) {
    console.error('[Mail] Failed to send email:', err.message);
    return false;
  }
}

export function sendWelcomeEmail(user) {
  const html = wrapLayout(
    `Welcome to SheShield, ${user.name}`,
    `<p style="line-height:1.6;">Your student account has been created successfully. You can now submit confidential safety reports, track status updates, access emergency helplines, and configure trusted personal contacts for SOS alerts.</p>
     <p style="margin:20px 0;"><a href="${escapeHtml(env.clientUrl)}/login" style="display:inline-block; background:linear-gradient(135deg,#e91e63,#6a1b9a); color:#fff; text-decoration:none; padding:12px 24px; border-radius:999px; font-weight:600;">Open SheShield Portal</a></p>`
  );
  return safeSend({
    to: user.email,
    subject: 'Welcome to SheShield — Women\'s Safety Portal',
    text: `Welcome to SheShield, ${user.name}. Your account is ready at ${env.clientUrl}/login`,
    html,
  });
}

export function sendPasswordResetEmail(user, resetUrl) {
  const html = wrapLayout(
    'Reset your password',
    `<p style="line-height:1.6;">We received a request to reset your SheShield password. This link is valid for <strong>30 minutes</strong> and can only be used once.</p>
     <p style="margin:20px 0;"><a href="${escapeHtml(resetUrl)}" style="display:inline-block; background:linear-gradient(135deg,#e91e63,#6a1b9a); color:#fff; text-decoration:none; padding:12px 24px; border-radius:999px; font-weight:600;">Reset Password</a></p>
     <p style="font-size:12px; color:#6b7280;">If you did not request this, you can safely ignore this email.</p>`
  );
  return safeSend({
    to: user.email,
    subject: 'SheShield Password Reset Link',
    text: `Reset your SheShield password (expires in 30 minutes): ${resetUrl}`,
    html,
  });
}

export async function sendComplaintSubmittedEmails(complaint, student) {
  const created = new Date(complaint.createdAt).toLocaleString();
  const studentHtml = wrapLayout(
    'Complaint Submitted Successfully',
    `<p style="line-height:1.6;">Your report <strong>${escapeHtml(complaint.complaintId)}</strong> has been received and logged for review.</p>
     <ul style="line-height:1.8; padding-left:20px;">
       <li><strong>Category:</strong> ${escapeHtml(complaint.category)}</li>
       <li><strong>Priority:</strong> ${escapeHtml(complaint.priority)}</li>
       <li><strong>Status:</strong> ${escapeHtml(complaint.status)}</li>
       <li><strong>Submitted:</strong> ${escapeHtml(created)}</li>
     </ul>`
  );

  const staffHtml = wrapLayout(
    `New Complaint Logged: ${complaint.complaintId}`,
    `<p style="line-height:1.6;">A new safety report requires review in the SheShield command center.</p>
     <ul style="line-height:1.8; padding-left:20px;">
       <li><strong>Reporter:</strong> ${complaint.isAnonymous ? 'Anonymous' : escapeHtml(student.name)}</li>
       <li><strong>Category:</strong> ${escapeHtml(complaint.category)}</li>
       <li><strong>Priority:</strong> ${escapeHtml(complaint.priority)}</li>
       <li><strong>Title:</strong> ${escapeHtml(complaint.title)}</li>
     </ul>`
  );

  await Promise.all([
    safeSend({
      to: student.email,
      subject: `[SheShield] Complaint Received — ${complaint.complaintId}`,
      text: `Your complaint ${complaint.complaintId} (${complaint.category}) has been received with status ${complaint.status}.`,
      html: studentHtml,
    }),
    safeSend({
      to: env.adminAlertEmail,
      subject: `[SheShield ALERT] New ${complaint.priority} Complaint — ${complaint.complaintId}`,
      text: `New complaint ${complaint.complaintId} (${complaint.category}, ${complaint.priority}) submitted by ${complaint.isAnonymous ? 'Anonymous' : student.name}.`,
      html: staffHtml,
    }),
  ]);
}

export function sendComplaintStatusEmail(complaint, student) {
  const html = wrapLayout(
    `Complaint Status Updated: ${complaint.complaintId}`,
    `<p style="line-height:1.6;">Hello ${escapeHtml(student.name)}, your report <strong>${escapeHtml(complaint.title)}</strong> has been updated.</p>
     <ul style="line-height:1.8; padding-left:20px;">
       <li><strong>Status:</strong> ${escapeHtml(complaint.status)}</li>
       <li><strong>Priority:</strong> ${escapeHtml(complaint.priority)}</li>
       ${complaint.adminRemark ? `<li><strong>Remark:</strong> ${escapeHtml(complaint.adminRemark)}</li>` : ''}
     </ul>`
  );
  return safeSend({
    to: student.email,
    subject: `[SheShield] Update on ${complaint.complaintId} — ${complaint.status}`,
    text: `Complaint ${complaint.complaintId} is now ${complaint.status}. ${complaint.adminRemark || ''}`,
    html,
  });
}

export async function sendSosAlertEmails(alert, student) {
  const hasCoords =
    typeof alert.location?.latitude === 'number' &&
    typeof alert.location?.longitude === 'number';
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${alert.location.latitude},${alert.location.longitude}`
    : '';
  const timeText = new Date(alert.createdAt).toLocaleString();

  const buildHtml = (recipientLabel) =>
    wrapLayout(
      `URGENT SOS ALERT — ${alert.alertId}`,
      `<p style="color:#dc2626; font-weight:700; font-size:15px;">Emergency assistance requested by ${escapeHtml(student.name)}</p>
       <p style="line-height:1.6;">Hello ${escapeHtml(recipientLabel)}, an SOS alert was triggered via SheShield at <strong>${escapeHtml(timeText)}</strong>.</p>
       <ul style="line-height:1.8; padding-left:20px;">
         <li><strong>Student:</strong> ${escapeHtml(student.name)}</li>
         ${student.phone ? `<li><strong>Phone:</strong> ${escapeHtml(student.phone)}</li>` : ''}
         ${student.department ? `<li><strong>Department:</strong> ${escapeHtml(student.department)}</li>` : ''}
         ${alert.message ? `<li><strong>Message:</strong> ${escapeHtml(alert.message)}</li>` : ''}
       </ul>
       ${mapsUrl ? `<p style="margin:20px 0;"><a href="${escapeHtml(mapsUrl)}" style="display:inline-block; background:#dc2626; color:#fff; text-decoration:none; padding:12px 24px; border-radius:999px; font-weight:600;">Open Live GPS Location</a></p>` : '<p style="color:#6b7280;">GPS coordinates were unavailable from the device.</p>'}`
    );

  // Notify campus admin alert inbox
  await safeSend({
    to: env.adminAlertEmail,
    subject: `[URGENT SOS] ${alert.alertId} — ${student.name}`,
    text: `SOS Alert ${alert.alertId} triggered by ${student.name} at ${timeText}. ${mapsUrl ? 'Location: ' + mapsUrl : ''}`,
    html: buildHtml('Campus Safety Team'),
  });

  // Notify each opted-in trusted contact that has an email address
  const results = [];
  for (const contact of student.trustedContacts || []) {
    if (contact.notifyOnSos && contact.email) {
      const sent = await safeSend({
        to: contact.email,
        subject: `[URGENT SOS] ${student.name} triggered an emergency alert`,
        text: `${student.name} triggered SOS alert ${alert.alertId} at ${timeText}. Phone: ${student.phone || 'N/A'}. ${mapsUrl ? 'Location: ' + mapsUrl : ''}`,
        html: buildHtml(contact.name),
      });
      results.push({
        name: contact.name,
        relationship: contact.relationship || '',
        phone: contact.phone,
        email: contact.email,
        emailSent: sent,
        sentAt: sent ? new Date() : null,
      });
    } else {
      results.push({
        name: contact.name,
        relationship: contact.relationship || '',
        phone: contact.phone,
        email: contact.email || '',
        emailSent: false,
        sentAt: null,
      });
    }
  }
  return results;
}
