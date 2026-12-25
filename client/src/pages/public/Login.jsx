import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, LogIn, Siren, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getApiError } from '../../api/axios.js';
import { BRAND, isStaffRole } from '../../config/brand.js';

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="ss-auth-bg min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 overflow-hidden rounded-[26px] shadow-2xl">
        {/* Left showcase panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-ss-primary/95 via-ss-secondary/95 to-ss-ink p-9 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src={BRAND.logoUrl}
              alt="SheShield"
              className="h-11 w-auto rounded-xl bg-white p-1"
            />
            <div>
              <p className="font-display text-xl font-extrabold leading-none">{BRAND.name}</p>
              <p className="text-[11px] text-pink-100">{BRAND.subtitle}</p>
            </div>
          </Link>

          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Your safety, privacy, and voice matter.
            </h2>
            <p className="text-sm text-pink-100/90 leading-relaxed">
              &ldquo;{BRAND.tagline}&rdquo; Access confidential reporting, real-time SOS support,
              and verified campus resources anytime.
            </p>
            <div className="space-y-2.5 pt-2">
              {[
                { icon: ShieldCheck, text: 'Anonymous reporting protection' },
                { icon: Siren, text: 'Live SOS alerts with GPS sharing' },
                { icon: Lock, text: 'Authenticated & encrypted sessions' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-white/90">
                  <Icon className="h-4 w-4 text-pink-200 shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-white/60">
            Emergency? Call Police 100 · Women&apos;s Helpline 1091 · Ambulance 108
          </p>
        </div>

        {/* Right glass form panel */}
        <div className="lg:col-span-7 bg-white/95 backdrop-blur-xl p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex lg:hidden items-center justify-center mb-5">
            <Link to="/">
              <img src={BRAND.logoUrl} alt="SheShield" className="h-16 w-auto object-contain" />
            </Link>
          </div>
          <div className="mb-6 text-center lg:text-left">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ss-ink">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-ss-muted">{subtitle}</p>}
          </div>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-ss-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [portal, setPortal] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login({ email, password, portal });
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(isStaffRole(user.role) ? '/staff/dashboard' : '/student/dashboard');
    } catch (err) {
      showToast(getApiError(err, 'Invalid credentials.'), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your SheShield safety portal."
      footer={
        <>
          New to SheShield?{' '}
          <Link to="/register" className="font-bold text-ss-primary hover:underline">
            Create student account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-pink-50 p-1">
          {[
            { value: 'student', label: 'Student' },
            { value: 'staff', label: 'Admin / Staff' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setPortal(tab.value)}
              className={`rounded-full py-2 text-sm font-bold transition ${
                portal === tab.value
                  ? 'bg-ss-gradient text-white shadow'
                  : 'text-ss-secondary hover:text-ss-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ss-muted mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={portal === 'student' ? 'student@sheshield.test' : 'admin@sheshield.test'}
            className="ss-input"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-ss-muted">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-ss-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="ss-input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-ss-primary"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-ss-gradient w-full py-3.5 text-sm">
          <LogIn className="h-4 w-4" />
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        <div className="rounded-2xl bg-gray-50 border border-gray-100 px-4 py-3 text-[11px] text-ss-muted leading-relaxed">
          <strong className="text-ss-ink">Demo Accounts (password: </strong>
          <code className="text-ss-primary font-semibold">password</code>
          <strong className="text-ss-ink">):</strong> Student:{' '}
          <code>student@sheshield.test</code> · Admin: <code>admin@sheshield.test</code> · Security:{' '}
          <code>security@sheshield.test</code> · Counselor: <code>counselor@sheshield.test</code>
        </div>
      </form>
    </AuthShell>
  );
}
