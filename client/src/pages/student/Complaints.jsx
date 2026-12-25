import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Eye, PlusCircle, ShieldCheck, ArrowUpDown } from 'lucide-react';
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
import { STATUSES, PRIORITIES, formatDate } from '../../config/brand.js';

export default function StudentComplaints() {
  const [params, setParams] = useSearchParams();
  const { showToast } = useToast();

  const [q, setQ] = useState(params.get('q') || '');
  const [status, setStatus] = useState(params.get('status') || '');
  const [priority, setPriority] = useState(params.get('priority') || '');
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [data, setData] = useState({ rows: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ key: 'createdAt', dir: 'desc' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/complaints', {
        params: { q, status, priority, page, limit: 10 },
      });
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [q, status, priority, page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilter = (e) => {
    e.preventDefault();
    setPage(1);
    setParams({
      ...(q ? { q } : {}),
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
    });
  };

  const toggleSort = (key) => {
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }));
  };

  const sortedRows = [...data.rows].sort((a, b) => {
    const av = String(a[sort.key] || '').toLowerCase();
    const bv = String(b[sort.key] || '').toLowerCase();
    return sort.dir === 'asc'
      ? av.localeCompare(bv, undefined, { numeric: true })
      : bv.localeCompare(av, undefined, { numeric: true });
  });

  return (
    <AppShell heading="Complaint History" subtitle="Search, filter, and track all your submitted reports.">
      <div className="ss-card p-5 sm:p-6 space-y-5">
        <form onSubmit={applyFilter} className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search ID, title, or category..."
              className="ss-input pl-10"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="ss-input"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="ss-input"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-ss-gradient w-full py-2.5 text-sm">
              Search
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingSpinner />
        ) : !sortedRows.length ? (
          <EmptyState
            icon={ShieldCheck}
            title="No complaints found"
            description="Try adjusting your filters or submit a new safety report."
            action={
              <Link to="/student/submit-complaint" className="btn-ss-gradient px-5 py-2.5 text-sm">
                <PlusCircle className="h-4 w-4" /> New Complaint
              </Link>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                    {[
                      { key: 'complaintId', label: 'Complaint ID' },
                      { key: 'category', label: 'Category' },
                      { key: 'title', label: 'Title' },
                      { key: 'status', label: 'Status' },
                      { key: 'priority', label: 'Priority' },
                      { key: 'createdAt', label: 'Date' },
                    ].map((col) => (
                      <th key={col.key} className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-ss-primary"
                        >
                          {col.label} <ArrowUpDown className="h-3 w-3 opacity-60" />
                        </button>
                      </th>
                    ))}
                    <th className="py-3 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sortedRows.map((row) => (
                    <tr key={row._id} className="hover:bg-pink-50/30 transition">
                      <td className="py-3.5 pr-3 font-mono text-xs font-bold text-ss-secondary">
                        {row.complaintId}
                      </td>
                      <td className="py-3.5 pr-3 text-gray-600">{row.category}</td>
                      <td className="py-3.5 pr-3 font-medium text-ss-ink">
                        {row.title}
                        {row.isAnonymous && (
                          <span className="ml-2 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-ss-secondary">
                            Anonymous
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-3"><StatusBadge status={row.status} /></td>
                      <td className="py-3.5 pr-3"><PriorityBadge priority={row.priority} /></td>
                      <td className="py-3.5 pr-3 text-xs text-ss-muted whitespace-nowrap">
                        {formatDate(row.createdAt)}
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
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </div>
    </AppShell>
  );
}
