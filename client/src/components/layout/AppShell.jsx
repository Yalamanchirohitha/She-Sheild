import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Clock,
  PhoneCall,
  BookOpen,
  UserCog,
  ShieldAlert,
  Users,
  LogOut,
  Menu,
  X,
  FileWarning,
  Wifi,
  WifiOff,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { BRAND, isStaffRole, roleLabel } from '../../config/brand.js';
import { FloatingSosButton } from '../sos/FloatingSosButton.jsx';
import { LiveSosBanner } from '../sos/LiveSosBanner.jsx';

export function AppShell({ heading, subtitle, children }) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const staff = isStaffRole(user?.role);

  const navItems = staff
    ? [
        { label: 'Dashboard', to: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'SOS Alerts', to: '/staff/sos', icon: ShieldAlert },
        { label: 'Complaints', to: '/staff/complaints', icon: FileWarning },
        ...(user?.role === 'admin'
          ? [
              { label: 'Users & Staff', to: '/staff/users', icon: Users },
              { label: 'Contacts', to: '/staff/contacts', icon: PhoneCall },
              { label: 'Resources', to: '/staff/resources', icon: BookOpen },
            ]
          : [
              { label: 'Contacts', to: '/student/contacts', icon: PhoneCall },
              { label: 'Resources', to: '/student/resources', icon: BookOpen },
            ]),
        { label: 'My Profile', to: '/student/profile', icon: UserCog },
      ]
    : [
        { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
        { label: 'Submit Complaint', to: '/student/submit-complaint', icon: PlusCircle },
        { label: 'Complaint History', to: '/student/complaints', icon: Clock },
        { label: 'My SOS Alerts', to: '/student/sos', icon: ShieldAlert },
        { label: 'Emergency Contacts', to: '/student/contacts', icon: PhoneCall },
        { label: 'Safety Resources', to: '/student/resources', icon: BookOpen },
        { label: 'Profile & Trusted', to: '/student/profile', icon: UserCog },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-ss-bg">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-gray-200/70 bg-white p-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <img src={BRAND.logoUrl} alt="SheShield" className="h-11 w-auto object-contain" />
            <div>
              <p className="font-display text-lg font-extrabold leading-tight text-ss-gradient">
                {BRAND.name}
              </p>
              <p className="text-[11px] font-medium text-ss-muted">{BRAND.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-ss-gradient text-white shadow-md'
                    : 'text-gray-600 hover:bg-pink-50/70 hover:text-ss-primary'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
          <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-xs">
            <span className="font-semibold text-gray-600">{roleLabel(user?.role)}</span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                connected ? 'text-emerald-600' : 'text-gray-400'
              }`}
            >
              {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {connected ? 'Live' : 'Offline'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 border-b border-gray-200/60 bg-white/85 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-full bg-pink-50 p-2 text-ss-primary lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg sm:text-xl font-bold text-ss-ink">
                  {heading || 'Dashboard'}
                </h1>
                <p className="hidden sm:block text-xs text-ss-muted">
                  {subtitle || BRAND.tagline}
                </p>
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-ss-ink shadow-sm hover:border-ss-primary/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ss-gradient text-xs font-bold text-white">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[140px] truncate">{user?.name}</span>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl">
                    <div className="border-b border-gray-100 px-3 py-2 mb-1">
                      <p className="text-xs font-bold text-ss-ink truncate">{user?.name}</p>
                      <p className="text-[11px] text-ss-muted truncate">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('/student/profile');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-pink-50 hover:text-ss-primary"
                    >
                      <UserCog className="h-4 w-4" /> Profile & Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="print-full flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-10 animate-fade-in">
          {staff && <LiveSosBanner />}
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav for Students */}
      {!staff && (
        <nav className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-gray-200 bg-white/95 py-2 backdrop-blur-md lg:hidden">
          {[
            { label: 'Home', to: '/student/dashboard', icon: LayoutDashboard },
            { label: 'Report', to: '/student/submit-complaint', icon: PlusCircle },
            { label: 'History', to: '/student/complaints', icon: Clock },
            { label: 'Contacts', to: '/student/contacts', icon: PhoneCall },
          ].map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-bold ${
                  isActive ? 'text-ss-primary' : 'text-gray-500'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      )}

      <FloatingSosButton />
    </div>
  );
}
