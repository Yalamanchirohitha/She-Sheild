import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, ExternalLink } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { LoadingSpinner } from '../../components/ui/UIPrimitives.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';

const EMPTY = { title: '', description: '', link: '' };

export default function ManageResources() {
  const { showToast } = useToast();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/resources');
      setResources(data.resources);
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
        await api.put(`/resources/${editingId}`, form);
        showToast('Resource updated.', 'success');
      } else {
        await api.post('/resources', form);
        showToast('Resource added.', 'success');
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
      await api.delete(`/resources/${deleteTarget._id}`);
      showToast('Resource deleted.', 'success');
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <AppShell
      heading="Safety Resource Management"
      subtitle="Publish verified guidelines and external safety links (https:// only)."
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 ss-card p-6 space-y-3.5 h-fit">
          <h2 className="font-display text-lg font-bold text-ss-ink">
            {editingId ? 'Edit Resource' : 'Add Resource'}
          </h2>
          <input
            required
            placeholder="Resource Title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            className="ss-input"
          />
          <textarea
            required
            rows={5}
            placeholder="Helpful description..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="ss-input"
          />
          <input
            type="url"
            placeholder="https://example.org (optional)"
            value={form.link}
            onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))}
            className="ss-input"
          />
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving} className="btn-ss-gradient flex-1 py-2.5 text-sm">
              <Plus className="h-4 w-4" />
              {saving ? 'Saving...' : editingId ? 'Update Resource' : 'Save Resource'}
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
                    <th className="py-3 pr-3">Title</th>
                    <th className="py-3 pr-3">Description</th>
                    <th className="py-3 pr-3">Link</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {resources.map((r) => (
                    <tr key={r._id} className="hover:bg-pink-50/30">
                      <td className="py-3.5 pr-3 font-semibold text-ss-ink">{r.title}</td>
                      <td className="py-3.5 pr-3 text-gray-600 max-w-md">{r.description}</td>
                      <td className="py-3.5 pr-3">
                        {r.link ? (
                          <a
                            href={r.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-ss-primary hover:underline"
                          >
                            Open <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(r._id);
                            setForm({
                              title: r.title,
                              description: r.description,
                              link: r.link || '',
                            });
                          }}
                          className="inline-flex rounded-full bg-gray-100 p-2 text-gray-600 hover:text-ss-primary mr-1.5"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(r)}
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
        title="Delete Safety Resource"
        message={`Permanently delete "${deleteTarget?.title || ''}"?`}
        confirmLabel="Delete"
      />
    </AppShell>
  );
}
