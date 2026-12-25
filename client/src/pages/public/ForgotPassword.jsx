import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2 } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AuthShell } from './Login.jsx';

export default function ForgotPassword() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      showToast('Check your email for the reset link.', 'success');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Password recovery"
      subtitle="Enter your registered email and we will send a single-use reset link."
      footer={
        <Link to="/login" className="font-bold text-ss-primary hover:underline">
          Back to Sign In
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
          <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
          <p className="font-bold text-emerald-900">Reset link sent</p>
          <p className="text-sm text-emerald-800">
            If an account exists for <strong>{email}</strong>, a password reset link (valid for 30
            minutes) has been dispatched.
          </p>
          <p className="text-[11px] text-emerald-700">
            In local development without SMTP, check the server terminal for the reset link.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Registered Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
              className="ss-input"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-ss-gradient w-full py-3.5 text-sm">
            <Mail className="h-4 w-4" />
            {submitting ? 'Sending link...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
