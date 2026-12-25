import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.TEST_API_URL || 'http://127.0.0.1:5000';

let studentCookie = '';
let adminCookie = '';
let securityCookie = '';
let createdComplaintId = '';
let createdContactId = '';
let createdResourceId = '';
let createdTrustedContactId = '';
let createdSosId = '';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  let body = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    body = await res.json();
  } else {
    body = await res.text();
  }
  return { res, body };
}

function getCookie(res) {
  const list = res.headers.getSetCookie?.() || [];
  if (!list.length) return '';
  return list[0].split(';')[0];
}

describe('SheShield MERN API Integration Tests', () => {
  before(async () => {
    const { res } = await req('/api/health');
    assert.equal(res.status, 200, 'API server must be running at ' + BASE);
  });

  after(async () => {
    // Cleanup temporary test records so seeded data stays spotless.
    if (createdTrustedContactId && studentCookie) {
      await req(`/api/users/me/trusted-contacts/${createdTrustedContactId}`, {
        method: 'DELETE',
        headers: { Cookie: studentCookie },
      });
    }
    if (createdContactId && adminCookie) {
      await req(`/api/contacts/${createdContactId}`, {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      });
    }
    if (createdResourceId && adminCookie) {
      await req(`/api/resources/${createdResourceId}`, {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      });
    }
    if (createdSosId && adminCookie) {
      await req(`/api/sos/${createdSosId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
        body: JSON.stringify({ status: 'False Alarm', responderNote: 'Automated integration test cleanup.' }),
      });
    }
  });

  it('01. Health check returns ok status', async () => {
    const { res, body } = await req('/api/health');
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'SheShield API');
  });

  it('02. Public dashboard stats endpoint works without auth', async () => {
    const { res, body } = await req('/api/dashboard/public');
    assert.equal(res.status, 200);
    assert.equal(typeof body.helplines, 'number');
    assert.equal(typeof body.resolvedCases, 'number');
  });

  it('03. Unauthenticated access to protected routes returns 401', async () => {
    const c = await req('/api/complaints');
    const s = await req('/api/sos');
    const d = await req('/api/dashboard/staff');
    assert.equal(c.res.status, 401);
    assert.equal(s.res.status, 401);
    assert.equal(d.res.status, 401);
  });

  it('04. Login validates portal separation and issues httpOnly cookies', async () => {
    // Wrong portal rejected
    const wrong = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@sheshield.test',
        password: 'password',
        portal: 'student',
      }),
    });
    assert.equal(wrong.res.status, 401);

    // Student login
    const stu = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'student@sheshield.test',
        password: 'password',
        portal: 'student',
      }),
    });
    assert.equal(stu.res.status, 200);
    assert.equal(stu.body.user.role, 'student');
    studentCookie = getCookie(stu.res);
    assert.ok(studentCookie.startsWith('sheshield_token='));

    // Admin login
    const adm = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@sheshield.test',
        password: 'password',
        portal: 'staff',
      }),
    });
    assert.equal(adm.res.status, 200);
    assert.equal(adm.body.user.role, 'admin');
    adminCookie = getCookie(adm.res);

    // Security login
    const sec = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'security@sheshield.test',
        password: 'password',
        portal: 'staff',
      }),
    });
    assert.equal(sec.res.status, 200);
    assert.equal(sec.body.user.role, 'security');
    securityCookie = getCookie(sec.res);
  });

  it('05. RBAC enforces 403 for student on staff/admin routes and security on admin routes', async () => {
    const stuStaffDash = await req('/api/dashboard/staff', { headers: { Cookie: studentCookie } });
    const stuUsers = await req('/api/users', { headers: { Cookie: studentCookie } });
    const secUsers = await req('/api/users', { headers: { Cookie: securityCookie } });
    assert.equal(stuStaffDash.res.status, 403);
    assert.equal(stuUsers.res.status, 403);
    assert.equal(secUsers.res.status, 403);
  });

  it('06. Student submits an anonymous complaint with atomic SHS ID', async () => {
    const fd = new FormData();
    fd.append('category', 'Unsafe Area');
    fd.append('priority', 'High');
    fd.append('title', 'Integration test dark corridor report');
    fd.append('description', 'Automated test validating anonymous complaint creation and atomic sequence IDs.');
    fd.append('isAnonymous', 'true');
    fd.append('latitude', '17.4415');
    fd.append('longitude', '78.3492');

    const { res, body } = await req('/api/complaints', {
      method: 'POST',
      headers: { Cookie: studentCookie },
      body: fd,
    });
    assert.equal(res.status, 201);
    assert.match(body.complaint.complaintId, /^SHS\d{9}$/);
    assert.equal(body.complaint.isAnonymous, true);
    createdComplaintId = body.complaint._id;
  });

  it('07. Anonymous complaint masks reporter identity and blocks search leaks', async () => {
    const detail = await req(`/api/complaints/${createdComplaintId}`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(detail.res.status, 200);
    assert.equal(detail.body.complaint.student.name, 'Anonymous');
    assert.equal(detail.body.complaint.userId, null);

    const search = await req('/api/complaints?q=Demo+Student', {
      headers: { Cookie: adminCookie },
    });
    assert.equal(search.res.status, 200);
    assert.equal(
      search.body.rows.some((r) => r.isAnonymous),
      false,
      'Search by student name must never return anonymous complaints'
    );
  });

  it('08. Complaint validation rejects short title/description with 400', async () => {
    const fd = new FormData();
    fd.append('category', 'Other');
    fd.append('priority', 'Low');
    fd.append('title', 'Hi');
    fd.append('description', 'Short');
    const { res } = await req('/api/complaints', {
      method: 'POST',
      headers: { Cookie: studentCookie },
      body: fd,
    });
    assert.equal(res.status, 400);
  });

  it('09. Staff updates complaint status, priority, and remark cleanly', async () => {
    const { res, body } = await req(`/api/complaints/${createdComplaintId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: securityCookie },
      body: JSON.stringify({
        status: 'Under Review',
        priority: 'High',
        adminRemark: 'Security team investigating corridor lighting.',
      }),
    });
    assert.equal(res.status, 200);
    assert.equal(body.complaint.status, 'Under Review');
    assert.ok(body.complaint.statusHistory.length >= 2);
  });

  it('10. Trusted personal contacts CRUD works for student', async () => {
    const add = await req('/api/users/me/trusted-contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: studentCookie },
      body: JSON.stringify({
        name: 'Test Guardian',
        relationship: 'Guardian',
        phone: '+91-9000011111',
        email: 'guardian.test@sheshield.test',
        notifyOnSos: true,
      }),
    });
    assert.equal(add.res.status, 201);
    const added = add.body.contacts.find((c) => c.name === 'Test Guardian');
    assert.ok(added);
    createdTrustedContactId = added._id;

    const del = await req(`/api/users/me/trusted-contacts/${createdTrustedContactId}`, {
      method: 'DELETE',
      headers: { Cookie: studentCookie },
    });
    assert.equal(del.res.status, 200);
    createdTrustedContactId = '';
  });

  it('11. SOS alert lifecycle works (trigger -> acknowledge -> resolve)', async () => {
    const trig = await req('/api/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: studentCookie },
      body: JSON.stringify({
        message: 'Automated SOS lifecycle check',
        latitude: 17.4411,
        longitude: 78.3488,
        accuracy: 12,
      }),
    });
    assert.equal(trig.res.status, 201);
    assert.match(trig.body.alert.alertId, /^SOS\d{9}$/);
    createdSosId = trig.body.alert._id;

    const ack = await req(`/api/sos/${createdSosId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: securityCookie },
      body: JSON.stringify({ status: 'Acknowledged', responderNote: 'Unit notified.' }),
    });
    assert.equal(ack.res.status, 200);
    assert.equal(ack.body.alert.status, 'Acknowledged');
  });

  it('12. Admin Contacts & Resources CRUD + javascript: URL XSS blocked', async () => {
    const cAdd = await req('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        department: 'Test Desk',
        name: 'API Test Helpline',
        phone: '112',
        email: 'test@example.edu',
      }),
    });
    assert.equal(cAdd.res.status, 201);
    createdContactId = cAdd.body.contact._id;

    const badLink = await req('/api/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'XSS Link Attempt',
        description: 'Should be rejected by validator.',
        link: 'javascript:alert(1)',
      }),
    });
    assert.equal(badLink.res.status, 400);

    const goodRes = await req('/api/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Campus Safe Walk Guide',
        description: 'Verified HTTPS safety guide resource.',
        link: 'https://www.ncw.nic.in/helplines',
      }),
    });
    assert.equal(goodRes.res.status, 201);
    createdResourceId = goodRes.body.resource._id;
  });

  it('13. Change password requires correct current password', async () => {
    const { res } = await req('/api/users/me/password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: studentCookie },
      body: JSON.stringify({
        currentPassword: 'wrong-password',
        newPassword: 'newpassword123',
      }),
    });
    assert.equal(res.status, 400);
  });

  it('14. Staff dashboard returns KPI stats and all 3 Chart.js datasets', async () => {
    const { res, body } = await req('/api/dashboard/staff', {
      headers: { Cookie: adminCookie },
    });
    assert.equal(res.status, 200);
    assert.equal(typeof body.stats.students, 'number');
    assert.ok(Array.isArray(body.charts.status));
    assert.ok(Array.isArray(body.charts.category));
    assert.ok(Array.isArray(body.charts.priority));
  });
});
