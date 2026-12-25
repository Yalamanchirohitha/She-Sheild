import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Printer, Shield, MessageSquareText } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import {
  StatusBadge,
  PriorityBadge,
  LoadingSpinner,
} from '../../components/ui/UIPrimitives.jsx';
import {
  ComplaintTimeline,
  EvidenceGallery,
} from '../../components/complaints/ComplaintWidgets.jsx';
import { formatDate, mapsUrl } from '../../config/brand.js';

export default function StudentComplaintView() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/complaints/${id}`)
      .then(({ data }) => setComplaint(data.complaint))
      .catch((err) => showToast(getApiError(err), 'danger'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const mapLink = mapsUrl(complaint?.location?.latitude, complaint?.location?.longitude);

  return (
    <AppShell heading="Complaint Details" subtitle="Full report dossier and live status timeline.">
      {loading ? (
        <LoadingSpinner />
      ) : !complaint ? (
        <div className="ss-card p-8 text-center">
          <p className="font-bold text-ss-ink">Complaint not found.</p>
          <Link to="/student/complaints" className="btn-ss-soft mt-4 px-5 py-2 text-sm">
            Back to History
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/student/complaints"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ss-muted hover:text-ss-primary"
            >
              <ArrowLeft className="h-4 w-4" /> Back to History
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-ss-soft px-4 py-2 text-sm"
            >
              <Printer className="h-4 w-4" /> Print Dossier
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="ss-card p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-ss-secondary">
                      {complaint.complaintId} · {complaint.category}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-ss-ink">
                      {complaint.title}
                    </h2>
                    <p className="mt-1 text-xs text-ss-muted">
                      Submitted {formatDate(complaint.createdAt, true)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                </div>

                {complaint.isAnonymous && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-purple-50 px-3.5 py-1 text-xs font-semibold text-ss-secondary">
                    <Shield className="h-3.5 w-3.5" /> Submitted anonymously — identity hidden from staff
                  </div>
                )}

                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {complaint.description}
                </p>

                {mapLink && (
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noreferrer"
                    className="no-print btn-ss-soft mt-5 px-4 py-2 text-sm"
                  >
                    <MapPin className="h-4 w-4" /> Open Location in Google Maps
                  </a>
                )}

                <hr className="my-6 border-gray-100" />
                <h3 className="font-display text-base font-bold text-ss-ink mb-3">Evidence</h3>
                <EvidenceGallery images={complaint.images} />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              {complaint.adminRemark && (
                <div className="ss-card border-l-4 border-ss-primary p-5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ss-primary">
                    <MessageSquareText className="h-4 w-4" /> Latest Safety Team Remark
                  </p>
                  <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                    {complaint.adminRemark}
                  </p>
                </div>
              )}

              <div className="ss-card p-6">
                <h3 className="font-display text-base font-bold text-ss-ink mb-4">
                  Status Timeline
                </h3>
                <ComplaintTimeline history={complaint.statusHistory} />
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
