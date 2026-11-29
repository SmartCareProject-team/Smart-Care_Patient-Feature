import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300',
  outline: 'bg-white text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-50 hover:ring-brand-300 disabled:text-ink-faint',
  secondary: 'bg-white text-ink ring-1 ring-inset ring-line-strong hover:bg-mist disabled:text-ink-faint',
  danger: 'bg-white text-brick-700 ring-1 ring-inset ring-brick-600/30 hover:bg-brick-50 disabled:text-ink-faint',
  'danger-solid': 'bg-brick-600 text-white hover:bg-brick-700 disabled:opacity-60',
  ghost: 'text-ink-soft hover:bg-ink/5 hover:text-ink',
  inverse: 'bg-white text-brand-800 hover:bg-brand-50',
};

const SIZES = {
  sm: 'h-8 px-3.5 text-[13px] gap-1.5',
  md: 'h-10 px-4.5 text-sm gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2',
};

// One button for the whole app. Pass `to` to render a router link instead.
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  to,
  className = '',
  children,
  disabled,
  ...props
}) {
  const classes = [
    'inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-150',
    VARIANTS[variant],
    SIZES[size],
    className,
  ].join(' ');

  const content = (
    <>
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
      )}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
}

// Square icon-only button with an accessible label (table actions)
export function IconButton({ icon: Icon, label, tone = 'default', to, ...props }) {
  const tones = {
    default: 'text-ink-soft hover:bg-mist hover:text-ink',
    danger: 'text-ink-soft hover:bg-brick-50 hover:text-brick-700',
  };
  const classes = `grid size-8 place-items-center rounded-lg transition-colors ${tones[tone]}`;
  if (to) {
    return (
      <Link to={to} className={classes} aria-label={label} title={label} {...props}>
        <Icon className="size-4" aria-hidden="true" />
      </Link>
    );
  }
  return (
    <button type="button" className={classes} aria-label={label} title={label} {...props}>
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
