import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Activity,
  BarChart3,
  MapPin,
  Images,
  PhoneCall,
  Siren,
  Lock,
  ArrowRight,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { BRAND } from '../../config/brand.js';
import { api } from '../../api/axios.js';

export default function Landing() {
  const [stats, setStats] = useState({ helplines: 5, resolvedCases: 0, responseMode: '24/7 Live SOS' });

  useEffect(() => {
    api
      .get('/dashboard/public')
      .then(({ data }) => setStats(data))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-ss-bg text-ss-ink">
      {/* Top Navbar */}
      <header className="fixed top-0 inset-x-0 z-30 border-b border-white/20 bg-white/90 backdrop-blur-lg shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={BRAND.logoUrl} alt="SheShield" className="h-10 w-auto object-contain" />
            <div>
              <span className="font-display text-lg font-extrabold text-ss-gradient block leading-none">
                {BRAND.name}
              </span>
              <span className="text-[10px] font-semibold text-ss-muted tracking-wide">
                {BRAND.subtitle}
              </span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-gray-600">
            <a href="#features" className="hover:text-ss-primary transition">Features</a>
            <a href="#how-it-works" className="hover:text-ss-primary transition">How It Works</a>
            <a href="#helplines" className="hover:text-ss-primary transition">Helplines</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn-ss-soft px-4 py-2 text-sm">
              Sign In
            </Link>
            <Link to="/register" className="btn-ss-gradient px-5 py-2 text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="ss-hero-bg pt-28 pb-20 lg:pt-36 lg:pb-28 text-white relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                <Siren className="h-3.5 w-3.5 text-pink-300" />
                Campus Safety Platform · Live SOS Enabled
              </span>
              <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.98] tracking-tight">
                {BRAND.name}
              </h1>
              <p className="mt-4 text-xl sm:text-2xl font-semibold text-pink-100">
                {BRAND.subtitle}
              </p>
              <p className="mt-3 max-w-xl text-base sm:text-lg text-white/85 leading-relaxed">
                &ldquo;{BRAND.tagline}&rdquo; Report incidents confidentially, trigger real-time
                SOS alerts with live GPS, notify trusted contacts instantly, and track every step
                until resolution.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link to="/register" className="btn-ss-gradient px-7 py-3.5 text-base">
                  Report Safely <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-bold text-ss-secondary shadow-lg transition hover:-translate-y-0.5 hover:bg-pink-50"
                >
                  Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[26px] border border-white/20 bg-white/10 p-6 backdrop-blur-xl shadow-2xl space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-white/15">
                  <img
                    src={BRAND.logoUrl}
                    alt="SheShield"
                    className="h-14 w-auto rounded-xl bg-white/95 p-1.5"
                  />
                  <div>
                    <p className="font-display font-bold text-lg">Instant Campus Protection</p>
                    <p className="text-xs text-pink-100">Trusted by students & safety teams</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/15 p-4">
                    <Siren className="h-6 w-6 text-pink-200 mb-2" />
                    <p className="font-display text-lg font-bold">{stats.responseMode}</p>
                    <p className="text-[11px] text-white/80">Real-time Socket Alerts</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 p-4">
                    <Lock className="h-6 w-6 text-pink-200 mb-2" />
                    <p className="font-display text-lg font-bold">Anonymous</p>
                    <p className="text-[11px] text-white/80">Protected Identity Option</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 p-4">
                    <PhoneCall className="h-6 w-6 text-pink-200 mb-2" />
                    <p className="font-display text-lg font-bold">{stats.helplines}+ Lines</p>
                    <p className="text-[11px] text-white/80">Verified Emergency Desks</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 p-4">
                    <CheckCircle2 className="h-6 w-6 text-pink-200 mb-2" />
                    <p className="font-display text-lg font-bold">{stats.resolvedCases}</p>
                    <p className="text-[11px] text-white/80">Resolved Cases</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Quick Strip */}
      <section id="helplines" className="bg-white border-b border-gray-100 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-ss-primary">
            Emergency Quick Dial
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Police', number: '100' },
              { label: "Women's Helpline", number: '1091' },
              { label: 'Ambulance', number: '108' },
            ].map((item) => (
              <a
                key={item.number}
                href={`tel:${item.number}`}
                className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-1.5 text-sm font-bold text-ss-primary hover:bg-ss-primary hover:text-white transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {item.label}: {item.number}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-ss-primary">
              Complete Safety Ecosystem
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-ss-ink">
              Designed for rapid response & total privacy
            </h2>
            <p className="mt-3 text-ss-muted">
              Everything students, security staff, counselors, and administrators need inside one
              modern MERN safety platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Confidential Reporting',
                desc: 'Submit reports with evidence images, priority, live GPS coordinates, and strict anonymous identity protection.',
                tint: 'bg-pink-50 text-ss-primary',
              },
              {
                icon: Siren,
                title: 'One-Tap Live SOS Alerts',
                desc: 'Trigger an emergency alert with a 3-second safety timer or instant send. Campus responders receive live Socket.io alerts.',
                tint: 'bg-rose-50 text-rose-600',
              },
              {
                icon: Users,
                title: 'Trusted Personal Contacts',
                desc: 'Save up to 5 family or friend contacts who are automatically notified by email with your live GPS map link during SOS.',
                tint: 'bg-purple-50 text-ss-secondary',
              },
              {
                icon: Activity,
                title: 'Real-Time Case Tracking',
                desc: 'Follow complete status timelines from Pending to Resolved with priority escalations, staff assignments, and remarks.',
                tint: 'bg-blue-50 text-blue-600',
              },
              {
                icon: BarChart3,
                title: 'Command Center Analytics',
                desc: 'Visual dashboards break down statuses, categories, and priorities so campus leadership can strengthen safe zones.',
                tint: 'bg-emerald-50 text-emerald-600',
              },
              {
                icon: Lock,
                title: 'Protected Evidence Storage',
                desc: 'Uploaded evidence files are served exclusively through authenticated role-checked endpoints—never exposed publicly.',
                tint: 'bg-amber-50 text-amber-600',
              },
            ].map(({ icon: Icon, title, desc, tint }) => (
              <div
                key={title}
                className="ss-card p-6 transition duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className={`inline-flex rounded-2xl p-3 ${tint}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ss-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ss-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white py-20 border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-ss-secondary">
                How SheShield Works
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-ss-ink">
                Built for campus safety teams
              </h2>
              <p className="mt-3 text-ss-muted leading-relaxed">
                Whether you&apos;re returning from the legacy portal or joining for the first time,
                SheShield streamlines every safety report and emergency escalation.
              </p>
              <div className="mt-8 space-y-5">
                {[
                  {
                    step: '01',
                    title: 'Report or Trigger SOS',
                    desc: 'File a detailed incident report (named or anonymous) or tap the floating SOS button for urgent help.',
                  },
                  {
                    step: '02',
                    title: 'Instant Team Notification',
                    desc: 'Security staff, counselors, and admins receive real-time alerts and email updates immediately.',
                  },
                  {
                    step: '03',
                    title: 'Transparent Resolution',
                    desc: 'Track status timelines, assigned responders, printable dossiers, and official remarks in real time.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ss-gradient font-display text-sm font-bold text-white shadow">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-bold text-ss-ink">{item.title}</h3>
                      <p className="text-sm text-ss-muted mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="metric-primary rounded-[22px] p-7 text-white shadow-xl">
                <MapPin className="h-8 w-8 mb-4 opacity-90" />
                <h4 className="font-display text-xl font-bold">Live Location</h4>
                <p className="mt-1 text-xs text-white/85">One-tap GPS tagging with Google Maps links</p>
              </div>
              <div className="metric-blue rounded-[22px] p-7 text-white shadow-xl mt-6">
                <Images className="h-8 w-8 mb-4 opacity-90" />
                <h4 className="font-display text-xl font-bold">Evidence</h4>
                <p className="mt-1 text-xs text-white/85">Private multi-image uploads & lightbox viewer</p>
              </div>
              <div className="metric-green rounded-[22px] p-7 text-white shadow-xl">
                <ShieldCheck className="h-8 w-8 mb-4 opacity-90" />
                <h4 className="font-display text-xl font-bold">Role Access</h4>
                <p className="mt-1 text-xs text-white/85">Student, Security, Counselor & Admin portals</p>
              </div>
              <div className="metric-amber rounded-[22px] p-7 text-white shadow-xl mt-6">
                <PhoneCall className="h-8 w-8 mb-4 opacity-90" />
                <h4 className="font-display text-xl font-bold">Helplines</h4>
                <p className="mt-1 text-xs text-white/85">Verified campus & national emergency contacts</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ss-ink text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND.logoUrl}
              alt="SheShield"
              className="h-9 w-auto rounded-lg bg-white p-1"
            />
            <div>
              <p className="font-display font-bold leading-none">{BRAND.name}</p>
              <p className="text-[11px] text-white/60 mt-0.5">{BRAND.tagline}</p>
            </div>
          </div>
          <p className="text-xs text-white/60">
            © {new Date().getFullYear()} {BRAND.name} · Built with MongoDB, Express, React & Node.js
          </p>
        </div>
      </footer>
    </div>
  );
}
