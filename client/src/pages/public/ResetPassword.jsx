import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { api, getApiError } from '../../api/axios.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AuthShell } from './Login.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const token = params.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      showToast('Passwords do not match.', 'danger');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      showToast('Password reset successful! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      showToast(getApiError(err), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password of at least 8 characters."
      footer={
        <Link to="/login" className="font-bold text-ss-primary hover:underline">
          Back to Sign In
        </Link>
      }
    >
      {!token ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          This reset link is missing a token. Please request a new password reset link.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="ss-input"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat new password"
              className="ss-input"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-ss-gradient w-full py-3.5 text-sm">
            <KeyRound className="h-4 w-4" />
            {submitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
