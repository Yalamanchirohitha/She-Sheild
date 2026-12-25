import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Eye, FileWarning } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  StatusBadge,
  PriorityBadge,
  Pagination,
  LoadingSpinner,
  EmptyState,
} from '../../components/ui/UIPrimitives.jsx';
import { STATUSES, PRIORITIES, CATEGORIES, formatDate } from '../../config/brand.js';

export default function StaffComplaints() {
  const [params] = useSearchParams();
  const { showToast } = useToast();

  const [q, setQ] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || '');
  const [priority, setPriority] = useState(params.get('priority') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [assigned, setAssigned] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rows: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/complaints', {
        params: { q, status, priority, category, assigned, page, limit: 10 },
      });
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [q, status, priority, category, assigned, page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  return (
    <AppShell
      heading="Complaint Management"
      subtitle="Review, filter, assign, and escalate campus safety reports. Anonymous identities remain strictly protected."
    >
      <div className="ss-card p-5 sm:p-6 space-y-5">
        <form onSubmit={onSearch} className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search ID, title, category, non-anon student"
              className="ss-input pl-10"
            />
          </div>
          <div className="lg:col-span-2">
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="ss-input"
            >
              <option value="">All Status</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(1); }}
              className="ss-input"
            >
              <option value="">All Priority</option>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="ss-input"
            >
              <option value="">All Category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <select
              value={assigned}
              onChange={(e) => { setAssigned(e.target.value); setPage(1); }}
              className="ss-input"
            >
              <option value="">Any Assignee</option>
              <option value="me">Assigned to Me</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </div>
        </form>

        {loading ? (
          <LoadingSpinner />
        ) : !data.rows.length ? (
          <EmptyState
            icon={FileWarning}
            title="No matching complaints"
            description="Adjust your filters to see more cases."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                    <th className="py-3 pr-3">ID</th>
                    <th className="py-3 pr-3">Reporter</th>
                    <th className="py-3 pr-3">Category</th>
                    <th className="py-3 pr-3">Title</th>
                    <th className="py-3 pr-3">Assigned</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Priority</th>
                    <th className="py-3 pr-3">Date</th>
                    <th className="py-3 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.rows.map((row) => (
                    <tr key={row._id} className="hover:bg-pink-50/30 transition">
                      <td className="py-3.5 pr-3 font-mono text-xs font-bold text-ss-secondary">
                        {row.complaintId}
                      </td>
                      <td className="py-3.5 pr-3">
                        {row.isAnonymous ? (
                          <span className="rounded-full bg-purple-50 px-2 py-0.5 text-xs font-semibold text-ss-secondary">
                            Anonymous
                          </span>
                        ) : (
                          row.student?.name || '—'
                        )}
                      </td>
                      <td className="py-3.5 pr-3 text-gray-600">{row.category}</td>
                      <td className="py-3.5 pr-3 font-medium text-ss-ink">{row.title}</td>
                      <td className="py-3.5 pr-3 text-xs text-ss-muted">
                        {row.assignedTo?.name || 'Unassigned'}
                      </td>
                      <td className="py-3.5 pr-3"><StatusBadge status={row.status} /></td>
                      <td className="py-3.5 pr-3"><PriorityBadge priority={row.priority} /></td>
                      <td className="py-3.5 pr-3 text-xs text-ss-muted whitespace-nowrap">
                        {formatDate(row.createdAt)}
                      </td>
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
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>
    </AppShell>
  );
}
