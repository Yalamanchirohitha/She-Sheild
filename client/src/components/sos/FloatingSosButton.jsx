import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  MapPin,
  Phone,
  ShieldAlert,
  CheckCircle2,
  X,
  Send,
} from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { mapsUrl } from '../../config/brand.js';
import { SosStatusBadge } from '../ui/UIPrimitives.jsx';

const QUICK_MESSAGES = [
  'Feeling unsafe — need immediate help',
  'Being followed near campus',
  'Unsafe area / dark pathway',
  'Medical or transport emergency',
];

export function FloatingSosButton() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(QUICK_MESSAGES[0]);
  const [coords, setCoords] = useState({ latitude: null, longitude: null, accuracy: null });
  const [locStatus, setLocStatus] = useState('idle');
  const [sentAlert, setSentAlert] = useState(null);
  const timerRef = useRef(null);

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('unsupported');
      return;
    }
    setLocStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({
          latitude: Number(c.latitude.toFixed(7)),
          longitude: Number(c.longitude.toFixed(7)),
          accuracy: Math.round(c.accuracy || 0),
        });
        setLocStatus('ready');
      },
      () => {
        setLocStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const stopCountdown = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCountdown(null);
  };

  const openSos = () => {
    setSentAlert(null);
    setOpen(true);
    captureLocation();
  };

  const closeSos = () => {
    stopCountdown();
    setOpen(false);
  };

  const sendSos = async () => {
    stopCountdown();
    setSending(true);
    try {
      const { data } = await api.post('/sos', {
        message,
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      });
      setSentAlert(data.alert);
      showToast('SOS Alert sent to campus safety & trusted contacts!', 'danger', 7000);
    } catch (err) {
      showToast(getApiError(err, 'Failed to send SOS alert.'), 'danger');
    } finally {
      setSending(false);
    }
  };

  const startCountdown = () => {
    if (countdown !== null || sending) return;
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown === null) return undefined;
    if (countdown <= 0) {
      sendSos();
      return undefined;
    }
    timerRef.current = setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  if (!user || user.role !== 'student') return null;

  const mapLink = mapsUrl(coords.latitude, coords.longitude);

  return (
    <>
      <button
        type="button"
        onClick={openSos}
        className="no-print animate-sos-pulse fixed bottom-20 lg:bottom-7 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-br from-rose-600 to-ss-primary px-5 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-2xl transition hover:scale-105"
        aria-label="Trigger Emergency SOS"
      >
        <ShieldAlert className="h-5 w-5" />
        <span>SOS</span>
      </button>

      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm animate-fade-in"
          onClick={closeSos}
        >
          <div
            className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-rose-100 p-2.5 text-rose-600">
                  {sentAlert ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-ss-ink">
                    {sentAlert ? 'SOS Alert Sent' : 'Emergency SOS Alert'}
                  </h3>
                  <p className="text-xs text-ss-muted">
                    {sentAlert
                      ? `Reference: ${sentAlert.alertId}`
                      : 'Alerts campus security, counselors, and your trusted contacts'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeSos}
                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
                aria-label="Close SOS dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {sentAlert ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-rose-700">Live Status</span>
                    <SosStatusBadge status={sentAlert.status} />
                  </div>
                  <p className="mt-2 text-sm text-gray-700">
                    Stay in a safe, well-lit area if possible. Campus responders have been notified
                    with your live alert details.
                  </p>
                </div>

                {(user.trustedContacts?.length > 0) && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-ss-muted mb-2">
                      Quick Call Trusted Contacts
                    </p>
                    <div className="space-y-2">
                      {user.trustedContacts.map((c) => (
                        <a
                          key={c._id}
                          href={`tel:${c.phone}`}
                          className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-3.5 py-2.5 text-sm font-semibold text-ss-ink hover:border-ss-primary"
                        >
                          <span>
                            {c.name}{' '}
                            <span className="text-xs font-normal text-ss-muted">
                              ({c.relationship})
                            </span>
                          </span>
                          <span className="flex items-center gap-1 text-ss-primary">
                            <Phone className="h-4 w-4" /> Call
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href="tel:100"
                    className="flex items-center justify-center gap-2 rounded-full bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                  >
                    <Phone className="h-4 w-4" /> Police 100
                  </a>
                  <a
                    href="tel:1091"
                    className="flex items-center justify-center gap-2 rounded-full bg-ss-gradient px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <Phone className="h-4 w-4" /> Helpline 1091
                  </a>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    locStatus === 'ready'
                      ? 'bg-emerald-50 text-emerald-700'
                      : locStatus === 'denied' || locStatus === 'unsupported'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-pink-50 text-ss-primary'
                  }`}
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="flex-1">
                    {locStatus === 'ready'
                      ? `GPS captured (±${coords.accuracy}m)`
                      : locStatus === 'locating'
                        ? 'Capturing live GPS coordinates...'
                        : locStatus === 'denied'
                          ? 'GPS permission denied — alert will still be sent!'
                          : 'Waiting for location...'}
                  </span>
                  {mapLink && (
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Map
                    </a>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-ss-muted">
                    Quick Message
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_MESSAGES.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMessage(preset)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          message === preset
                            ? 'bg-ss-primary text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-pink-50 hover:text-ss-primary'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="ss-input mt-2.5"
                    placeholder="Optional short detail..."
                  />
                </div>

                {countdown !== null ? (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-center">
                    <p className="text-xs font-semibold uppercase text-rose-700">
                      Sending emergency alert in
                    </p>
                    <p className="font-display text-5xl font-extrabold text-rose-600 my-1">
                      {countdown}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={stopCountdown}
                        className="flex-1 rounded-full border border-gray-300 bg-white py-2.5 text-sm font-bold text-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={sendSos}
                        disabled={sending}
                        className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                      >
                        Send Now
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={startCountdown}
                      disabled={sending}
                      className="flex-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-ss-primary py-3 text-sm font-bold text-white shadow-lg hover:brightness-105"
                    >
                      <AlertTriangle className="h-4 w-4" /> Trigger (3s Timer)
                    </button>
                    <button
                      type="button"
                      onClick={sendSos}
                      disabled={sending}
                      className="flex items-center justify-center gap-2 rounded-full bg-ss-secondary px-5 py-3 text-sm font-bold text-white hover:opacity-95"
                    >
                      <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send Now'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
