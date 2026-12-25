import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  SosStatusBadge,
  LoadingSpinner,
  EmptyState,
  Pagination,
} from '../../components/ui/UIPrimitives.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { SOS_STATUSES, formatDate, mapsUrl } from '../../config/brand.js';

export default function StaffSosAlerts() {
  const { showToast } = useToast();
  const { socket } = useSocket();

  const [statusFilter, setStatusFilter] = useState('open');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rows: [], activeCount: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState('Acknowledged');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/sos', {
        params: { status: statusFilter, page, limit: 12 },
      });
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => load();
    socket.on('sos:new', refresh);
    socket.on('sos:updated', refresh);
    return () => {
      socket.off('sos:new', refresh);
      socket.off('sos:updated', refresh);
    };
  }, [socket, load]);

  const openUpdate = (alert, presetStatus) => {
    setSelected(alert);
    setNextStatus(presetStatus || alert.status);
    setNote(alert.responderNote || '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const { data: res } = await api.patch(`/sos/${selected._id}`, {
        status: nextStatus,
        responderNote: note,
      });
      showToast(res.message, 'success');
      setSelected(null);
      load();
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      heading="SOS Alerts Console"
      subtitle="Real-time emergency alerts from students with live GPS and responder lifecycle tracking."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: 'open', label: `Active / Open (${data.activeCount})` },
            { value: '', label: 'All Alerts' },
            { value: 'Resolved', label: 'Resolved' },
            { value: 'False Alarm', label: 'False Alarm' },
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                statusFilter === tab.value
                  ? 'bg-ss-gradient text-white shadow'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-ss-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : !data.rows.length ? (
          <div className="ss-card p-8">
            <EmptyState
              icon={CheckCircle2}
              title="All clear"
              description="No SOS alerts match the selected filter."
            />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {data.rows.map((alert) => {
              const link = mapsUrl(alert.location?.latitude, alert.location?.longitude);
              const isOpen = ['Active', 'Acknowledged', 'Dispatched'].includes(alert.status);
              return (
                <div
                  key={alert._id}
                  className={`ss-card p-6 border-l-4 ${
                    alert.status === 'Active'
                      ? 'border-rose-600 bg-rose-50/40'
                      : isOpen
                        ? 'border-amber-500'
                        : 'border-emerald-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-ss-secondary">
                        {alert.alertId} · {formatDate(alert.createdAt, true)}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-ss-ink">
                        {alert.studentId?.name || 'Student'}
                      </h3>
                      <p className="text-xs text-ss-muted">
                        {alert.studentId?.department || '—'} · {alert.studentId?.email}
                      </p>
                    </div>
                    <SosStatusBadge status={alert.status} />
                  </div>

                  <p className="mt-3 text-sm text-gray-800">{alert.message}</p>

                  {alert.responderNote && (
                    <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs text-gray-700 border border-gray-100">
                      <strong>Responder Note:</strong> {alert.responderNote}
                    </p>
                  )}

                  {alert.notifiedContacts?.length > 0 && (
                    <div className="mt-3 text-[11px] text-ss-muted">
                      Trusted contacts logged: {alert.notifiedContacts.length} (
                      {alert.notifiedContacts.filter((c) => c.emailSent).length} emailed)
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {alert.studentId?.phone && (
                      <a href={`tel:${alert.studentId.phone}`} className="btn-ss-soft px-3.5 py-1.5 text-xs">
                        <Phone className="h-3.5 w-3.5" /> {alert.studentId.phone}
                      </a>
                    )}
                    {alert.studentId?.email && (
                      <a href={`mailto:${alert.studentId.email}`} className="btn-ss-soft px-3 py-1.5 text-xs">
                        <Mail className="h-3.5 w-3.5" /> Email
                      </a>
                    )}
                    {link && (
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-200"
                      >
                        <MapPin className="h-3.5 w-3.5" /> Open GPS
                      </a>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200/70 flex flex-wrap gap-2">
                    {alert.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => openUpdate(alert, 'Acknowledged')}
                        className="rounded-full bg-amber-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
                      >
                        Acknowledge
                      </button>
                    )}
                    {(alert.status === 'Active' || alert.status === 'Acknowledged') && (
                      <button
                        type="button"
                        onClick={() => openUpdate(alert, 'Dispatched')}
                        className="rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Dispatch Team
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openUpdate(alert, isOpen ? 'Resolved' : alert.status)}
                      className="btn-ss-gradient px-4 py-1.5 text-xs"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Update Status
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Update SOS ${selected?.alertId || ''}`}
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">Status</label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="ss-input"
            >
              {SOS_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-ss-muted mb-1">
              Responder Note (visible live to student)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Security patrol dispatched to Library Gate."
              className="ss-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-full border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-ss-gradient px-6 py-2 text-sm">
              {saving ? 'Updating...' : 'Save Update'}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
