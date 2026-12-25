import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { LoadingSpinner, EmptyState } from '../../components/ui/UIPrimitives.jsx';

export default function ResourcesDirectory() {
  const { showToast } = useToast();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/resources')
      .then(({ data }) => setResources(data.resources))
      .catch((err) => showToast(getApiError(err), 'danger'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <AppShell heading="Safety Resources" subtitle="Guidelines, legal support, and campus safety procedures.">
      {loading ? (
        <LoadingSpinner />
      ) : !resources.length ? (
        <EmptyState icon={BookOpen} title="No safety resources published yet" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((r) => (
            <div key={r._id} className="ss-card p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex rounded-2xl bg-purple-50 p-3 text-ss-secondary mb-4">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-ss-ink">{r.title}</h3>
                <p className="mt-2 text-sm text-ss-muted leading-relaxed">{r.description}</p>
              </div>
              {r.link && (
                <a
                  href={r.link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ss-soft mt-5 self-start px-4 py-2 text-sm"
                >
                  Open Resource <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
