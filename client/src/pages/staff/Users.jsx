import { useCallback, useEffect, useState } from 'react';
import { Search, UserPlus, Power } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { Pagination, LoadingSpinner } from '../../components/ui/UIPrimitives.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { formatDate, roleLabel } from '../../config/brand.js';

export default function UsersManagement() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [group, setGroup] = useState('students');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rows: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Campus Safety',
    role: 'security',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/users', {
        params: { group, q, page, limit: 12 },
      });
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [group, q, page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleActive = async (target) => {
    try {
      await api.patch(`/users/${target._id}`, { isActive: !target.isActive });
      showToast(`${target.name} ${target.isActive ? 'deactivated' : 'activated'}.`, 'success');
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    }
  };

  const createStaff = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users/staff', staffForm);
      showToast('Staff account created.', 'success');
      setModalOpen(false);
      setStaffForm({
        name: '',
        email: '',
        phone: '',
        department: 'Campus Safety',
        role: 'security',
        password: '',
      });
      setGroup('staff');
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      heading="Users & Staff Management"
      subtitle="Manage registered students, security staff, counselors, and administrators."
    >
      <div className="ss-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-pink-50 p-1">
            {[
              { value: 'students', label: 'Students' },
              { value: 'staff', label: 'Safety Team & Admins' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setGroup(tab.value);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  group === tab.value ? 'bg-ss-gradient text-white shadow' : 'text-ss-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-ss-gradient px-4 py-2 text-sm"
          >
            <UserPlus className="h-4 w-4" /> Add Staff Member
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          className="flex gap-2.5 max-w-md"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, department..."
              className="ss-input pl-10"
            />
          </div>
          <button type="submit" className="btn-ss-soft px-5 text-sm">
            Search
          </button>
        </form>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                    <th className="py-3 pr-3">Name</th>
                    <th className="py-3 pr-3">Email</th>
                    <th className="py-3 pr-3">Phone</th>
                    <th className="py-3 pr-3">Department</th>
                    <th className="py-3 pr-3">Role</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Joined</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.rows.map((u) => (
                    <tr key={u._id} className="hover:bg-pink-50/30 transition">
                      <td className="py-3.5 pr-3 font-semibold text-ss-ink">{u.name}</td>
                      <td className="py-3.5 pr-3 text-gray-600">{u.email}</td>
                      <td className="py-3.5 pr-3 text-gray-600">{u.phone || '—'}</td>
                      <td className="py-3.5 pr-3 text-gray-600">{u.department || '—'}</td>
                      <td className="py-3.5 pr-3">
                        <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-ss-secondary">
                          {roleLabel(u.role)}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-ss-muted whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 text-right">
                        {String(u._id) !== String(currentUser?._id) && (
                          <button
                            type="button"
                            onClick={() => toggleActive(u)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                              u.isActive
                                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            <Power className="h-3 w-3" />
                            {u.isActive ? 'Disable' : 'Enable'}
                          </button>
                        )}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Safety Staff Account">
        <form onSubmit={createStaff} className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Name *</label>
              <input
                required
                value={staffForm.name}
                onChange={(e) => setStaffForm((p) => ({ ...p, name: e.target.value }))}
                className="ss-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Role *</label>
              <select
                value={staffForm.role}
                onChange={(e) => setStaffForm((p) => ({ ...p, role: e.target.value }))}
                className="ss-input"
              >
                <option value="security">Security Staff</option>
                <option value="counselor">Counselor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Email *</label>
            <input
              type="email"
              required
              value={staffForm.email}
              onChange={(e) => setStaffForm((p) => ({ ...p, email: e.target.value }))}
              className="ss-input"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Phone</label>
              <input
                value={staffForm.phone}
                onChange={(e) => setStaffForm((p) => ({ ...p, phone: e.target.value }))}
                className="ss-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Department</label>
              <input
                value={staffForm.department}
                onChange={(e) => setStaffForm((p) => ({ ...p, department: e.target.value }))}
                className="ss-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
              Temporary Password (min 8 chars) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={staffForm.password}
              onChange={(e) => setStaffForm((p) => ({ ...p, password: e.target.value }))}
              className="ss-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-ss-gradient px-6 py-2 text-sm">
              {saving ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
