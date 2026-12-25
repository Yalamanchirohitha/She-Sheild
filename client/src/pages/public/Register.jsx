import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getApiError } from '../../api/axios.js';
import { AuthShell } from './Login.jsx';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    password: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const strength =
    form.password.length >= 12
      ? { label: 'Strong', width: 'w-full', color: 'bg-emerald-500' }
      : form.password.length >= 8
        ? { label: 'Good', width: 'w-2/3', color: 'bg-amber-500' }
        : form.password.length > 0
          ? { label: 'Too short', width: 'w-1/3', color: 'bg-rose-500' }
          : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      showToast('Password must be at least 8 characters.', 'danger');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      showToast('Account created! Welcome to SheShield.', 'success');
      navigate('/student/dashboard');
    } catch (err) {
      showToast(getApiError(err, 'Unable to register.'), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join SheShield for confidential campus safety & live SOS support."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-bold text-ss-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Full Name *
            </label>
            <input
              required
              value={form.name}
              onChange={update('name')}
              placeholder="Aarohi Sharma"
              className="ss-input"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Email *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={update('email')}
              placeholder="you@campus.edu"
              className="ss-input"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Phone
            </label>
            <input
              value={form.phone}
              onChange={update('phone')}
              placeholder="+91-9000000000"
              className="ss-input"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
              Department
            </label>
            <input
              value={form.department}
              onChange={update('department')}
              placeholder="Computer Science"
              className="ss-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
            Password * (min 8 characters)
          </label>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              required
              minLength={8}
              value={form.password}
              onChange={update('password')}
              placeholder="Create a strong password"
              className="ss-input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-ss-primary"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {strength && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-gray-100 overflow-hidden">
                <div className={`h-full transition-all ${strength.width} ${strength.color}`} />
              </div>
              <span className="text-[11px] font-semibold text-ss-muted">{strength.label}</span>
            </div>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-ss-gradient w-full py-3.5 text-sm">
          <UserPlus className="h-4 w-4" />
          {submitting ? 'Creating account...' : 'Create Student Account'}
        </button>
      </form>
    </AuthShell>
  );
}
