import { useEffect, useState } from 'react';
import { PhoneCall, Mail } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { LoadingSpinner, EmptyState } from '../../components/ui/UIPrimitives.jsx';

export default function ContactsDirectory() {
  const { showToast } = useToast();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/contacts')
      .then(({ data }) => setContacts(data.contacts))
      .catch((err) => showToast(getApiError(err), 'danger'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <AppShell heading="Emergency Contacts" subtitle="Verified campus & national helplines available 24/7.">
      {loading ? (
        <LoadingSpinner />
      ) : !contacts.length ? (
        <EmptyState icon={PhoneCall} title="No emergency contacts configured" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {contacts.map((c) => (
            <div key={c._id} className="ss-card p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex rounded-2xl bg-pink-50 p-3 text-ss-primary mb-4">
                  <PhoneCall className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-ss-secondary">
                  {c.department}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-ss-ink">{c.name}</h3>
                <p className="mt-1 text-sm font-semibold text-gray-600">{c.phone}</p>
              </div>
              <div className="mt-5 flex gap-2">
                <a href={`tel:${c.phone}`} className="btn-ss-gradient flex-1 py-2.5 text-sm">
                  <PhoneCall className="h-4 w-4" /> Call Now
                </a>
                {c.email && (
                  <a
                    href={`mailto:${c.email}`}
                    className="btn-ss-soft h-10 w-10 p-0 shrink-0"
                    aria-label={`Email ${c.name}`}
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
