import { Link } from 'react-router-dom';
import { ShieldOff, Compass } from 'lucide-react';
import { BRAND } from '../../config/brand.js';

export function NotFound() {
  return (
    <div className="ss-auth-bg min-h-screen flex items-center justify-center p-4">
      <div className="ss-glass p-10 text-center max-w-md w-full">
        <img src={BRAND.logoUrl} alt="SheShield" className="h-16 mx-auto mb-4" />
        <Compass className="h-9 w-9 text-ss-primary mx-auto mb-2" />
        <h1 className="font-display text-3xl font-extrabold text-ss-ink">Page not found</h1>
        <p className="mt-2 text-sm text-ss-muted">The page you requested does not exist or moved.</p>
        <Link to="/" className="btn-ss-gradient mt-6 px-7 py-3 text-sm">
          Return Home
        </Link>
      </div>
    </div>
  );
}

export function AccessDenied() {
  return (
    <div className="ss-auth-bg min-h-screen flex items-center justify-center p-4">
      <div className="ss-glass p-10 text-center max-w-md w-full">
        <img src={BRAND.logoUrl} alt="SheShield" className="h-16 mx-auto mb-4" />
        <ShieldOff className="h-9 w-9 text-rose-600 mx-auto mb-2" />
        <h1 className="font-display text-3xl font-extrabold text-ss-ink">Access denied</h1>
        <p className="mt-2 text-sm text-ss-muted">
          Your account role does not have permission to open this page.
        </p>
        <Link to="/login" className="btn-ss-gradient mt-6 px-7 py-3 text-sm">
          Go to Sign In
        </Link>
      </div>
    </div>
  );
}
