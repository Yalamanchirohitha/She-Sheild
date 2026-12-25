export const BRAND = {
  name: 'SheShield',
  subtitle: "Women's Safety Portal",
  tagline: 'Empowering Women. Ensuring Safety.',
  logoUrl:
    'https://res.cloudinary.com/g4owcwrp/image/upload/v1784532847/ChatGPT_Image_Jul_20_2026_12_36_00_PM_zdtjz2.png',
  faviconUrl:
    'https://res.cloudinary.com/g4owcwrp/image/upload/v1784532882/Screenshot_2026-07-20_124632_lyvrpw.png',
};

export const CATEGORIES = [
  'Harassment',
  'Stalking',
  'Unsafe Area',
  'Transport Issue',
  'Other',
];

export const STATUSES = ['Pending', 'Under Review', 'Resolved', 'Rejected'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const SOS_STATUSES = [
  'Active',
  'Acknowledged',
  'Dispatched',
  'Resolved',
  'False Alarm',
];
export const STAFF_ROLES = ['admin', 'security', 'counselor'];

export function isStaffRole(role) {
  return STAFF_ROLES.includes(role);
}

export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleString(
    undefined,
    withTime
      ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { day: '2-digit', month: 'short', year: 'numeric' }
  );
}

export function roleLabel(role) {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'security':
      return 'Security Staff';
    case 'counselor':
      return 'Counselor';
    default:
      return 'Student';
  }
}

export function mapsUrl(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  return `https://www.google.com/maps?q=${lat},${lng}`;
}
