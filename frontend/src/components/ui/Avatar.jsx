// Initials avatar. Muted tones that sit with the petrol palette; color stays stable per name.
const TONES = [
  'bg-brand-100 text-brand-800',
  'bg-sage-50 text-sage-700',
  'bg-ochre-50 text-ochre-700',
  'bg-[#e8ecf7] text-[#34437a]',
  'bg-[#f1ebf3] text-[#6a3f73]',
];

const SIZES = {
  xs: 'size-7 text-[11px]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-24 text-3xl',
};

export function initials(name = '') {
  const parts = name.replace(/^Dr\.?\s+/i, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ${SIZES[size]} ${TONES[hash % TONES.length]} ${className}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
