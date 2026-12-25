import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Users,
  FileWarning,
  Hourglass,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Eye,
  MapPin,
} from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  MetricCard,
  StatusBadge,
  PriorityBadge,
  SosStatusBadge,
  LoadingSpinner,
} from '../../components/ui/UIPrimitives.jsx';
import { mapsUrl, formatDate } from '../../config/brand.js';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const STATUS_COLORS = {
  Pending: '#6b7280',
  'Under Review': '#f59e0b',
  Resolved: '#16a34a',
  Rejected: '#dc2626',
};

const PRIORITY_COLORS = {
  Low: '#16a34a',
  Medium: '#f59e0b',
  High: '#e91e63',
};

export default function StaffDashboard() {
  const { showToast } = useToast();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data: res } = await api.get('/dashboard/staff');
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => load();
    socket.on('sos:new', refresh);
    socket.on('sos:updated', refresh);
    socket.on('complaint:new', refresh);
    return () => {
      socket.off('sos:new', refresh);
      socket.off('sos:updated', refresh);
      socket.off('complaint:new', refresh);
    };
  }, [socket, load]);

  const statusData = {
    labels: (data?.charts?.status || []).map((i) => i.label),
    datasets: [
      {
        data: (data?.charts?.status || []).map((i) => i.total),
        backgroundColor: (data?.charts?.status || []).map(
          (i) => STATUS_COLORS[i.label] || '#e91e63'
        ),
        borderWidth: 0,
      },
    ],
  };

  const categoryData = {
    labels: (data?.charts?.category || []).map((i) => i.label),
    datasets: [
      {
        label: 'Complaints',
        data: (data?.charts?.category || []).map((i) => i.total),
        backgroundColor: ['#e91e63', '#6a1b9a', '#ff4081', '#2563eb', '#f59e0b'],
        borderRadius: 10,
      },
    ],
  };

  const priorityData = {
    labels: (data?.charts?.priority || []).map((i) => i.label),
    datasets: [
      {
        data: (data?.charts?.priority || []).map((i) => i.total),
        backgroundColor: (data?.charts?.priority || []).map(
          (i) => PRIORITY_COLORS[i.label] || '#6a1b9a'
        ),
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 14 } } },
  };

  return (
    <AppShell
      heading="Campus Safety Command Center"
      subtitle="Monitor live SOS alerts, trends, priorities, and recent activity."
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          {/* Open SOS strip */}
          {data?.openSosAlerts?.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-rose-800">
                  <ShieldAlert className="h-5 w-5 text-rose-600 animate-pulse" />
                  {data.openSosAlerts.length} Active SOS Alert
                  {data.openSosAlerts.length === 1 ? '' : 's'}
                </h2>
                <Link
                  to="/staff/sos"
                  className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                >
                  Open SOS Console
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {data.openSosAlerts.slice(0, 4).map((alert) => {
                  const link = mapsUrl(alert.location?.latitude, alert.location?.longitude);
                  return (
                    <div
                      key={alert._id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white p-3.5 shadow-sm border border-rose-100"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ss-ink truncate">
                          {alert.studentId?.name || 'Student'} · {alert.alertId}
                        </p>
                        <p className="text-xs text-ss-muted truncate">
                          {formatDate(alert.createdAt, true)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {link && (
                          <a
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                          >
                            <MapPin className="h-4 w-4" />
                          </a>
                        )}
                        <SosStatusBadge status={alert.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <MetricCard
              title="Students"
              value={data?.stats?.students ?? 0}
              icon={Users}
              variant="primary"
            />
            <MetricCard
              title="Complaints"
              value={data?.stats?.complaints ?? 0}
              icon={FileWarning}
              variant="blue"
              onClick={() => navigate('/staff/complaints')}
            />
            <MetricCard
              title="Pending"
              value={data?.stats?.pending ?? 0}
              icon={Hourglass}
              variant="amber"
              onClick={() => navigate('/staff/complaints?status=Pending')}
            />
            <MetricCard
              title="Review"
              value={data?.stats?.review ?? 0}
              icon={Search}
              variant="blue"
              onClick={() => navigate('/staff/complaints?status=Under+Review')}
            />
            <MetricCard
              title="Resolved"
              value={data?.stats?.resolved ?? 0}
              icon={CheckCircle2}
              variant="green"
              onClick={() => navigate('/staff/complaints?status=Resolved')}
            />
            <MetricCard
              title="High Priority"
              value={data?.stats?.high ?? 0}
              icon={AlertTriangle}
              variant="danger"
              onClick={() => navigate('/staff/complaints?priority=High')}
            />
          </div>

          {/* 3 Charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="ss-card p-6">
              <h3 className="font-display text-base font-bold text-ss-ink mb-4">
                Complaint Status
              </h3>
              <div className="h-64">
                <Doughnut data={statusData} options={chartOptions} />
              </div>
            </div>
            <div className="ss-card p-6">
              <h3 className="font-display text-base font-bold text-ss-ink mb-4">Categories</h3>
              <div className="h-64">
                <Bar
                  data={categoryData}
                  options={{
                    ...chartOptions,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                  }}
                />
              </div>
            </div>
            <div className="ss-card p-6">
              <h3 className="font-display text-base font-bold text-ss-ink mb-4">Priority Split</h3>
              <div className="h-64">
                <Doughnut data={priorityData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Latest Complaints */}
          <div className="ss-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-ss-ink">Latest Complaints</h3>
              <Link
                to="/staff/complaints"
                className="text-xs font-bold text-ss-primary hover:underline"
              >
                Manage all
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                    <th className="py-3 pr-3">ID</th>
                    <th className="py-3 pr-3">Student</th>
                    <th className="py-3 pr-3">Title</th>
                    <th className="py-3 pr-3">Assigned</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Priority</th>
                    <th className="py-3 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.latestComplaints || []).map((row) => (
                    <tr key={row._id} className="hover:bg-pink-50/30 transition">
                      <td className="py-3.5 pr-3 font-mono text-xs font-bold text-ss-secondary">
                        {row.complaintId}
                      </td>
                      <td className="py-3.5 pr-3 text-gray-700">
                        {row.isAnonymous ? (
                          <span className="rounded-full bg-purple-50 px-2 py-0.5 text-xs font-semibold text-ss-secondary">
                            Anonymous
                          </span>
                        ) : (
                          row.student?.name || '—'
                        )}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-ss-ink">{row.title}</td>
                      <td className="py-3.5 pr-3 text-xs text-ss-muted">
                        {row.assignedTo?.name || 'Unassigned'}
                      </td>
                      <td className="py-3.5 pr-3"><StatusBadge status={row.status} /></td>
                      <td className="py-3.5 pr-3"><PriorityBadge priority={row.priority} /></td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/staff/complaints/${row._id}`}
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
          </div>
        </div>
      )}
    </AppShell>
  );
}
