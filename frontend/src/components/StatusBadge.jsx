import { Building2, Video } from 'lucide-react';
import { STATUS_LABELS, TYPE_LABELS } from '../constants/labels';

const STYLES = {
  PENDING: 'bg-ochre-50 text-ochre-700',
  CONFIRMED: 'bg-sage-50 text-sage-700',
  CANCELLED: 'bg-brick-50 text-brick-700',
  DONE: 'bg-mist text-ink-soft',
};

const DOTS = {
  PENDING: 'bg-ochre-600',
  CONFIRMED: 'bg-sage-600',
  CANCELLED: 'bg-brick-600',
  DONE: 'bg-ink-faint',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium ${STYLES[status] || STYLES.DONE}`}>
      <span className={`size-1.5 rounded-full ${DOTS[status] || DOTS.DONE}`} aria-hidden="true" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function TypeBadge({ type, plain = false }) {
  const Icon = type === 'ONLINE' ? Video : Building2;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] ${plain ? 'text-ink-soft' : 'rounded-full border border-line px-2.5 py-0.5 text-ink-soft'}`}>
      <Icon className="size-3.5 text-ink-faint" aria-hidden="true" />
      {TYPE_LABELS[type] || type}
    </span>
  );
}
