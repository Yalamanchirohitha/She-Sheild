import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { LoadingSpinner } from '../../components/ui/UIPrimitives.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';

const EMPTY = { department: '', name: '', phone: '', email: '' };

export default function ManageContacts() {
  const { showToast } = useToast();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/contacts');
      setContacts(data.contacts);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/contacts/${editingId}`, form);
        showToast('Contact updated.', 'success');
      } else {
        await api.post('/contacts', form);
        showToast('Contact added.', 'success');
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/contacts/${deleteTarget._id}`);
      showToast('Contact deleted.', 'success');
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <AppShell
      heading="Emergency Contact Management"
      subtitle="Add, edit, or remove verified campus & helpline contacts."
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 ss-card p-6 space-y-3.5 h-fit">
          <h2 className="font-display text-lg font-bold text-ss-ink">
            {editingId ? 'Edit Contact' : 'Add Contact'}
          </h2>
          <input
            required
            placeholder="Department (e.g., Police)"
            value={form.department}
            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            className="ss-input"
          />
          <input
            required
            placeholder="Display Name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="ss-input"
          />
          <input
            required
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            className="ss-input"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="ss-input"
          />
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving} className="btn-ss-gradient flex-1 py-2.5 text-sm">
              <Plus className="h-4 w-4" />
              {saving ? 'Saving...' : editingId ? 'Update Contact' : 'Save Contact'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); setForm(EMPTY); }}
                className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 ss-card p-6">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-bold uppercase tracking-wider text-ss-muted">
                    <th className="py-3 pr-3">Department</th>
                    <th className="py-3 pr-3">Name</th>
                    <th className="py-3 pr-3">Phone</th>
                    <th className="py-3 pr-3">Email</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {contacts.map((c) => (
                    <tr key={c._id} className="hover:bg-pink-50/30">
                      <td className="py-3.5 pr-3 font-semibold text-ss-secondary">{c.department}</td>
                      <td className="py-3.5 pr-3 font-medium text-ss-ink">{c.name}</td>
                      <td className="py-3.5 pr-3 text-gray-600">{c.phone}</td>
                      <td className="py-3.5 pr-3 text-gray-500 text-xs">{c.email || '—'}</td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c._id);
                            setForm({
                              department: c.department,
                              name: c.name,
                              phone: c.phone,
                              email: c.email || '',
                            });
                          }}
                          className="inline-flex rounded-full bg-gray-100 p-2 text-gray-600 hover:text-ss-primary mr-1.5"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="inline-flex rounded-full bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Emergency Contact"
        message={`Permanently delete ${deleteTarget?.name || ''}?`}
        confirmLabel="Delete"
      />
    </AppShell>
  );
}
