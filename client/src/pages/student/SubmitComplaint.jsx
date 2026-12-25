import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Upload, X, Shield, Send, CheckCircle2 } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AppShell } from '../../components/layout/AppShell.jsx';
import { CATEGORIES, PRIORITIES, mapsUrl } from '../../config/brand.js';

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    category: '',
    priority: 'Low',
    title: '',
    description: '',
    isAnonymous: false,
    latitude: '',
    longitude: '',
  });
  const [files, setFiles] = useState([]);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFiles = (event) => {
    const incoming = Array.from(event.target.files || []);
    const valid = [];
    for (const file of incoming) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        showToast(`${file.name}: Only JPG, JPEG, and PNG images are allowed.`, 'warning');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name}: Must be 5MB or smaller.`, 'warning');
        continue;
      }
      valid.push({ file, preview: URL.createObjectURL(file) });
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 5));
    event.target.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by this browser.', 'warning');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((prev) => ({
          ...prev,
          latitude: coords.latitude.toFixed(7),
          longitude: coords.longitude.toFixed(7),
        }));
        setLocating(false);
        showToast('Current location attached.', 'success');
      },
      () => {
        setLocating(false);
        showToast('Unable to access location. Please allow permission.', 'warning');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('category', form.category);
      payload.append('priority', form.priority);
      payload.append('title', form.title);
      payload.append('description', form.description);
      payload.append('isAnonymous', String(form.isAnonymous));
      if (form.latitude) payload.append('latitude', form.latitude);
      if (form.longitude) payload.append('longitude', form.longitude);
      files.forEach((f) => payload.append('images', f.file));

      const { data } = await api.post('/complaints', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast(`Complaint ${data.complaint.complaintId} submitted!`, 'success');
      navigate(`/student/complaints/${data.complaint._id}`);
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const mapLink =
    form.latitude && form.longitude
      ? mapsUrl(Number(form.latitude), Number(form.longitude))
      : null;

  return (
    <AppShell
      heading="Submit Complaint"
      subtitle="All reports are encrypted in transit and stored securely."
    >
      <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
        <div className="ss-card p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-bold text-ss-ink border-b border-gray-100 pb-3">
            1. Incident Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="ss-input"
              >
                <option value="">Choose category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
                Priority *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, priority: p }))}
                    className={`rounded-[12px] py-2.5 text-xs font-bold border transition ${
                      form.priority === p
                        ? p === 'High'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : p === 'Medium'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-ss-primary'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Complaint Title *
            </label>
            <input
              required
              minLength={3}
              maxLength={180}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Short summary of the incident"
              className="ss-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Description *
            </label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe what happened, date/time, location landmarks, and any details that help our team respond..."
              className="ss-input"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Evidence upload */}
          <div className="ss-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-ss-ink">
              2. Evidence Images <span className="text-xs font-normal text-ss-muted">(Optional)</span>
            </h2>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/40 px-4 py-7 text-center hover:bg-pink-50 transition">
              <Upload className="h-7 w-7 text-ss-primary mb-2" />
              <span className="text-sm font-bold text-ss-ink">Click to attach images</span>
              <span className="text-xs text-ss-muted mt-0.5">
                JPG, JPEG, PNG · Max 5MB each · Up to 5 files
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                multiple
                onChange={handleFiles}
                className="hidden"
              />
            </label>

            {files.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5">
                {files.map((item, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border">
                    <img src={item.preview} alt="Preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Location + Privacy */}
          <div className="space-y-6">
            <div className="ss-card p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-ss-ink">
                3. Location <span className="text-xs font-normal text-ss-muted">(Optional)</span>
              </h2>
              <button
                type="button"
                onClick={captureLocation}
                disabled={locating}
                className="btn-ss-soft w-full py-3 text-sm"
              >
                <MapPin className="h-4 w-4" />
                {locating
                  ? 'Locating...'
                  : form.latitude
                    ? 'Update Current Location'
                    : 'Share Current Location'}
              </button>
              {form.latitude && form.longitude && (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    {form.latitude}, {form.longitude}
                  </span>
                  {mapLink && (
                    <a href={mapLink} target="_blank" rel="noreferrer" className="underline">
                      Preview
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="ss-card p-6">
              <label className="flex items-start gap-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAnonymous}
                  onChange={(e) => setForm((p) => ({ ...p, isAnonymous: e.target.checked }))}
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-ss-primary"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-ss-ink">
                    <Shield className="h-4 w-4 text-ss-primary" />
                    Submit anonymously to staff
                  </span>
                  <p className="mt-1 text-xs text-ss-muted leading-relaxed">
                    Your name, email, phone, and department are hidden from staff views AND excluded
                    from admin search queries. You can still track the case from your history.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={submitting} className="btn-ss-gradient px-8 py-3.5 text-sm">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
