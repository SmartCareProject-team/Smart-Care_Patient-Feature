import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const ALERTS = {
  error: { box: 'border-brick-600/25 bg-brick-50 text-brick-700', icon: AlertCircle },
  success: { box: 'border-sage-600/25 bg-sage-50 text-sage-700', icon: CheckCircle2 },
  info: { box: 'border-brand-200 bg-brand-50 text-brand-800', icon: Info },
};

export function Alert({ type = 'error', children, className = '' }) {
  const { box, icon: Icon } = ALERTS[type];
  return (
    <div role="alert" className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${box} ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action, className = '' }) {
  return (
    <div className={`flex flex-col items-start gap-1 rounded-panel border border-dashed border-line-strong bg-white/60 px-6 py-10 sm:items-center sm:text-center ${className}`}>
      {Icon && <Icon className="mb-3 size-6 text-brand-500" strokeWidth={1.75} aria-hidden="true" />}
      <h3 className="font-semibold text-ink">{title}</h3>
      {text && <p className="max-w-md text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-line/70 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="mt-8 h-44 rounded-panel" />
      <Skeleton className="h-44 rounded-panel" />
    </div>
  );
}

// Page title in the serif, with one plain sentence under it
export function PageHeader({ title, subtitle, action, back }) {
  return (
    <header className="mb-7 sm:mb-9">
      {back}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="font-serif text-[30px] leading-tight font-semibold tracking-[-0.01em] text-ink sm:text-[36px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 max-w-2xl text-ink-soft">{subtitle}</p>}
        </div>
        {action && <div className="flex flex-wrap gap-2">{action}</div>}
      </div>
    </header>
  );
}
