import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, MapPin } from 'lucide-react';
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
import { formatDate, mapsUrl } from '../../config/brand.js';

export default function StudentSosHistory() {
  const { showToast } = useToast();
  const { socket } = useSocket();
  const [data, setData] = useState({ rows: [], page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/sos', { params: { page, limit: 10 } });
      setData(res);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setLoading(false);
    }
  }, [page, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    const handler = () => load();
    socket.on('sos:updated', handler);
    return () => socket.off('sos:updated', handler);
  }, [socket, load]);

  return (
    <AppShell heading="My SOS Alerts" subtitle="Live history and responder updates for your emergency alerts.">
      {loading ? (
        <LoadingSpinner />
      ) : !data.rows.length ? (
        <div className="ss-card p-6">
          <EmptyState
            icon={ShieldAlert}
            title="No SOS alerts triggered"
            description="Use the floating SOS button on the bottom-right corner anytime you need immediate help."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {data.rows.map((alert) => {
            const link = mapsUrl(alert.location?.latitude, alert.location?.longitude);
            return (
              <div key={alert._id} className="ss-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-ss-secondary">{alert.alertId}</p>
                    <p className="mt-1 font-bold text-ss-ink">{alert.message}</p>
                    <p className="text-xs text-ss-muted mt-0.5">{formatDate(alert.createdAt, true)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {link && (
                      <a href={link} target="_blank" rel="noreferrer" className="btn-ss-soft px-3 py-1.5 text-xs">
                        <MapPin className="h-3.5 w-3.5" /> Location
                      </a>
                    )}
                    <SosStatusBadge status={alert.status} />
                  </div>
                </div>
                {alert.responderNote && (
                  <p className="mt-3 rounded-xl bg-pink-50/70 px-4 py-2.5 text-sm text-gray-800">
                    <strong>Responder Note:</strong> {alert.responderNote}
                  </p>
                )}
              </div>
            );
          })}
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </div>
      )}
    </AppShell>
  );
}
