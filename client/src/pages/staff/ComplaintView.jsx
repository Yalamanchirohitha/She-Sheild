import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Printer, Shield, Save, UserCheck } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  StatusBadge,
  PriorityBadge,
  LoadingSpinner,
} from '../../components/ui/UIPrimitives.jsx';
import {
  ComplaintTimeline,
  EvidenceGallery,
} from '../../components/complaints/ComplaintWidgets.jsx';
import { STATUSES, PRIORITIES, formatDate, mapsUrl, roleLabel } from '../../config/brand.js';

export default function StaffComplaintView() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    status: 'Pending',
    priority: 'Low',
    adminRemark: '',
    assignedTo: '',
  });

  useEffect(() => {
    Promise.all([
      api.get(`/complaints/${id}`),
      api.get('/users/staff-list').catch(() => ({ data: { staff: [] } })),
    ])
      .then(([compRes, staffRes]) => {
        const c = compRes.data.complaint;
        setComplaint(c);
        setStaffList(staffRes.data.staff || []);
        setForm({
          status: c.status,
          priority: c.priority,
          adminRemark: c.adminRemark || '',
          assignedTo: c.assignedTo?._id || '',
        });
      })
      .catch((err) => showToast(getApiError(err), 'danger'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        status: form.status,
        priority: form.priority,
        adminRemark: form.adminRemark,
      };
      if (user?.role === 'admin') {
        payload.assignedTo = form.assignedTo || null;
      }
      const { data } = await api.patch(`/complaints/${id}`, payload);
      setComplaint(data.complaint);
      showToast('Complaint updated and student notified.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSaving(false);
    }
  };

  const mapLink = mapsUrl(complaint?.location?.latitude, complaint?.location?.longitude);

  return (
    <AppShell heading="Review Complaint" subtitle="Update status, escalate priority, assign staff, and log official remarks.">
      {loading ? (
        <LoadingSpinner />
      ) : !complaint ? (
        <div className="ss-card p-8 text-center">
          <p className="font-bold text-ss-ink">Complaint not found.</p>
          <Link to="/staff/complaints" className="btn-ss-soft mt-4 px-5 py-2 text-sm">
            Back to Complaints
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/staff/complaints"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ss-muted hover:text-ss-primary"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Complaints
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-ss-soft px-4 py-2 text-sm"
            >
              <Printer className="h-4 w-4" /> Print Dossier
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="ss-card p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-ss-secondary">
                      {complaint.complaintId} · {complaint.category}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-ss-ink">
                      {complaint.title}
                    </h2>
                    <p className="mt-1 text-xs text-ss-muted">
                      Submitted {formatDate(complaint.createdAt, true)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {complaint.description}
                </p>

                {mapLink && (
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="no-print btn-ss-soft mt-5 px-4 py-2 text-sm"
                  >
                    <MapPin className="h-4 w-4" /> Open in Google Maps
                  </a>
                )}

                <hr className="my-6 border-gray-100" />
                <h3 className="font-display text-base font-bold text-ss-ink mb-3">
                  Uploaded Evidence
                </h3>
                <EvidenceGallery images={complaint.images} />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5">
              {/* Reporter card */}
              <div className="ss-card p-5">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ss-muted mb-2">
                  Reporter
                </h3>
                {complaint.isAnonymous ? (
                  <div className="flex items-start gap-2.5">
                    <Shield className="h-5 w-5 text-ss-secondary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-ss-ink">Anonymous</p>
                      <p className="text-xs text-ss-muted">
                        Reporter identity is strictly protected on server and excluded from search.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-bold text-ss-ink">{complaint.student?.name}</p>
                    <p className="text-xs text-ss-muted mt-0.5">{complaint.student?.email}</p>
                    <p className="text-xs text-ss-muted">
                      {complaint.student?.department || 'No department'}
                      {complaint.student?.phone ? ` · ${complaint.student.phone}` : ''}
                    </p>
                  </div>
                )}
              </div>

              {/* Action form */}
              <form onSubmit={handleSave} className="no-print ss-card p-5 space-y-3.5">
                <h3 className="font-display text-base font-bold text-ss-ink">Case Action</h3>
                <div>
                  <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                    className="ss-input"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                    Priority Escalation
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                    className="ss-input"
                  >
                    {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                {user?.role === 'admin' && (
                  <div>
                    <label className="flex items-center gap-1 text-xs font-bold uppercase text-ss-muted mb-1">
                      <UserCheck className="h-3.5 w-3.5" /> Assign Staff
                    </label>
                    <select
                      value={form.assignedTo}
                      onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
                      className="ss-input"
                    >
                      <option value="">Unassigned</option>
                      {staffList.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({roleLabel(s.role)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
                    Official Remark
                  </label>
                  <textarea
                    rows={4}
                    value={form.adminRemark}
                    onChange={(e) => setForm((p) => ({ ...p, adminRemark: e.target.value }))}
                    placeholder="Add review notes or action taken..."
                    className="ss-input"
                  />
                </div>
                <button type="submit" disabled={saving} className="btn-ss-gradient w-full py-2.5 text-sm">
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </form>

              <div className="ss-card p-5">
                <h3 className="font-display text-base font-bold text-ss-ink mb-4">Timeline</h3>
                <ComplaintTimeline history={complaint.statusHistory} />
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
