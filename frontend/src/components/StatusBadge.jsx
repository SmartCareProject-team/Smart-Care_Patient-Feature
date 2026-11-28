import { STATUS_LABELS } from '../constants/labels';

const STYLES = {
  PENDING: { background: '#fefcbf', color: '#744210' },
  CONFIRMED: { background: '#c6f6d5', color: '#22543d' },
  CANCELLED: { background: '#fed7d7', color: '#822727' },
  DONE: { background: '#e2e8f0', color: '#2d3748' },
};

export default function StatusBadge({ status }) {
  const s = STYLES[status] || { background: '#e2e8f0', color: '#2d3748' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: 600,
        background: s.background,
        color: s.color,
      }}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}