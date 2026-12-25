export function MetricCard({ title, value, icon: Icon, variant = 'primary', subtitle, onClick }) {
  const variantClass = {
    primary: 'metric-primary',
    blue: 'metric-blue',
    green: 'metric-green',
    amber: 'metric-amber',
    danger: 'metric-danger',
  }[variant] || 'metric-primary';

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`${variantClass} w-full text-left rounded-[18px] p-5 text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{title}</p>
          <p className="mt-2 font-display text-3xl font-bold leading-none">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs text-white/80">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="rounded-2xl bg-white/20 p-2.5 backdrop-blur-sm">
            <Icon className="w-6 h-6 text-white" />
          </div>
        )}
      </div>
    </Wrapper>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-gray-100 text-gray-700 border-gray-200',
    'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || styles.Pending
      }`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    High: 'bg-rose-100 text-rose-700',
    Medium: 'bg-amber-100 text-amber-800',
    Low: 'bg-emerald-100 text-emerald-700',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        styles[priority] || styles.Low
      }`}
    >
      {priority}
    </span>
  );
}

export function SosStatusBadge({ status }) {
  const styles = {
    Active: 'bg-red-600 text-white animate-pulse',
    Acknowledged: 'bg-amber-100 text-amber-800 border border-amber-300',
    Dispatched: 'bg-blue-100 text-blue-800 border border-blue-200',
    Resolved: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    'False Alarm': 'bg-gray-100 text-gray-600 border border-gray-200',
  };
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${
        styles[status] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {status}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 rounded-2xl bg-pink-50 p-3 text-ss-primary">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-base font-bold text-ss-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ss-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const items = [];
  for (let i = 1; i <= pages; i += 1) {
    items.push(i);
  }
  return (
    <nav className="mt-5 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-gray-600 hover:border-ss-primary hover:text-ss-primary disabled:opacity-40"
      >
        Prev
      </button>
      {items.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onChange(num)}
          className={`h-8 w-8 rounded-full text-xs font-bold transition ${
            num === page
              ? 'bg-ss-gradient text-white shadow'
              : 'border border-gray-200 text-gray-600 hover:border-ss-primary hover:text-ss-primary'
          }`}
        >
          {num}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-semibold text-gray-600 hover:border-ss-primary hover:text-ss-primary disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-ss-muted">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-pink-100 border-t-ss-primary" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}
