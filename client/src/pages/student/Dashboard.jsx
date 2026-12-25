import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Hourglass,
  Search,
  CheckCircle2,
  PlusCircle,
  Phone,
  Eye,
  Users,
  AlertOctagon,
} from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  MetricCard,
  StatusBadge,
  PriorityBadge,
  SosStatusBadge,
  LoadingSpinner,
  EmptyState,
} from '../../components/ui/UIPrimitives.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/student')
      .then(({ data: res }) => setData(res))
      .catch((err) => showToast(getApiError(err), 'danger'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <AppShell heading="Student Dashboard" subtitle="Your safety dashboard at a glance.">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          {/* Welcome banner */}
          <div className="ss-card overflow-hidden bg-gradient-to-r from-ss-primary via-ss-secondary to-purple-900 p-6 text-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-pink-200">
                  Welcome back
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
                  {user?.name}
                </h2>
                <p className="mt-1 text-sm text-white/85">
                  You have <strong>{data?.trustedContactsCount || 0}</strong> trusted personal
                  contact{data?.trustedContactsCount === 1 ? '' : 's'} configured for SOS alerts.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/student/submit-complaint"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ss-secondary shadow hover:bg-pink-50 transition"
                >
                  <PlusCircle className="h-4 w-4" /> New Complaint
                </Link>
                <Link
                  to="/student/profile"
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/25 transition"
                >
                  <Users className="h-4 w-4" /> Trusted Contacts
                </Link>
              </div>
            </div>
          </div>

          {data?.activeSos && (
            <Link
              to="/student/sos"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 hover:bg-rose-100/70 transition"
            >
              <div className="flex items-center gap-3">
                <AlertOctagon className="h-6 w-6 text-rose-600 animate-pulse" />
                <div>
                  <p className="text-sm font-bold text-rose-900">
                    Active SOS Alert · {data.activeSos.alertId}
                  </p>
                  <p className="text-xs text-rose-700">
                    Tap to track live campus safety response status.
                  </p>
                </div>
              </div>
              <SosStatusBadge status={data.activeSos.status} />
            </Link>
          )}

          {/* KPI Cards */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              title="Total Complaints"
              value={data?.counts?.total ?? 0}
              icon={ShieldCheck}
              variant="primary"
              onClick={() => navigate('/student/complaints')}
            />
            <MetricCard
              title="Pending"
              value={data?.counts?.Pending ?? 0}
              icon={Hourglass}
              variant="amber"
              onClick={() => navigate('/student/complaints?status=Pending')}
            />
            <MetricCard
              title="Under Review"
              value={data?.counts?.['Under Review'] ?? 0}
              icon={Search}
              variant="blue"
              onClick={() => navigate('/student/complaints?status=Under+Review')}
            />
            <MetricCard
              title="Resolved"
              value={data?.counts?.Resolved ?? 0}
              icon={CheckCircle2}
              variant="green"
              onClick={() => navigate('/student/complaints?status=Resolved')}
            />
          </div>

          {/* Lower grid */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 ss-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-ss-ink">
                  Latest Complaint Status
                </h3>
                <Link to="/student/complaints" className="text-xs font-bold text-ss-primary hover:underline">
                  View all
                </Link>
              </div>
              {!data?.latestComplaints?.length ? (
                <EmptyState
                  icon={ShieldCheck}
                  title="No complaints submitted yet"
                  description="If you experience or witness an unsafe situation, submit a confidential report anytime."
                  action={
                    <Link to="/student/submit-complaint" className="btn-ss-gradient px-5 py-2.5 text-sm">
                      <PlusCircle className="h-4 w-4" /> Submit Complaint
                    </Link>
                  }
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                        <th className="py-3 pr-3">ID</th>
                        <th className="py-3 pr-3">Title</th>
                        <th className="py-3 pr-3">Status</th>
                        <th className="py-3 pr-3">Priority</th>
                        <th className="py-3 text-right">View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {data.latestComplaints.map((row) => (
                        <tr key={row._id} className="hover:bg-pink-50/30 transition">
                          <td className="py-3.5 pr-3 font-mono text-xs font-bold text-ss-secondary">
                            {row.complaintId}
                          </td>
                          <td className="py-3.5 pr-3 font-medium text-ss-ink">{row.title}</td>
                          <td className="py-3.5 pr-3">
                            <StatusBadge status={row.status} />
                          </td>
                          <td className="py-3.5 pr-3">
                            <PriorityBadge priority={row.priority} />
                          </td>
                          <td className="py-3.5 text-right">
                            <Link
                              to={`/student/complaints/${row._id}`}
                              className="inline-flex rounded-full bg-gray-100 p-2 text-gray-600 hover:bg-pink-50 hover:text-ss-primary"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 ss-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-ss-ink">Emergency Contacts</h3>
                <Link to="/student/contacts" className="text-xs font-bold text-ss-primary hover:underline">
                  See all
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {(data?.emergencyContacts || []).map((c) => (
                  <div key={c._id} className="flex items-center justify-between py-3.5 gap-3">
                    <div>
                      <p className="text-sm font-bold text-ss-ink">{c.name}</p>
                      <p className="text-xs text-ss-muted">{c.department} · {c.phone}</p>
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="btn-ss-soft h-9 w-9 p-0 shrink-0"
                      aria-label={`Call ${c.name}`}
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
