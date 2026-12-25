import { useNavigate } from 'react-router-dom';
import { AlertOctagon, MapPin, Phone, X } from 'lucide-react';
import { useSocket } from '../../context/SocketContext.jsx';
import { mapsUrl, formatDate } from '../../config/brand.js';

export function LiveSosBanner() {
  const { liveSosBanner, dismissSosBanner } = useSocket();
  const navigate = useNavigate();

  if (!liveSosBanner) return null;
  const student = liveSosBanner.studentId;
  const link = mapsUrl(liveSosBanner.location?.latitude, liveSosBanner.location?.longitude);

  return (
    <div className="no-print mb-5 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-ss-primary p-4 text-white shadow-xl animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white/20 p-2 animate-pulse">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                Live SOS · {liveSosBanner.alertId}
              </span>
              <span className="text-xs text-white/85">
                {formatDate(liveSosBanner.createdAt, true)}
              </span>
            </div>
            <p className="mt-1 text-base font-bold">
              {student?.name || 'Student'} needs immediate help
              {student?.department ? ` · ${student.department}` : ''}
            </p>
            {liveSosBanner.message && (
              <p className="text-sm text-white/90">{liveSosBanner.message}</p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {student?.phone && (
            <a
              href={`tel:${student.phone}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/30"
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          )}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/30"
            >
              <MapPin className="h-3.5 w-3.5" /> Map
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              dismissSosBanner();
              navigate('/staff/sos');
            }}
            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            Open SOS Console
          </button>
          <button
            type="button"
            onClick={dismissSosBanner}
            className="rounded-full p-1.5 hover:bg-white/20"
            aria-label="Dismiss alert"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
