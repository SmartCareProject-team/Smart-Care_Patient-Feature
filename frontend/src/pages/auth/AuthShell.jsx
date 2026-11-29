import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../components/layout/Logo';

const FACTS = [
  ['Appointments', 'in person or online, confirmed by your doctor'],
  ['Video visits', 'video and chat right in your browser'],
  ['Prescriptions', 'downloadable as a PDF after each visit'],
];

// Photo side: /public/images/welcome.jpg. If the file is missing, the petrol panel stays on its own.
function PhotoPanel() {
  const [hasPhoto, setHasPhoto] = useState(true);
  return (
    <aside className="relative m-3 hidden overflow-hidden rounded-[28px] bg-brand-800 lg:block">
      {hasPhoto && (
        <img
          src="/images/welcome.jpg"
          alt=""
          onError={() => setHasPhoto(false)}
          className="absolute inset-0 size-full object-cover object-center"
        />
      )}
      {/* Darkens the bottom so the text stays readable on any photo */}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/30 to-transparent" aria-hidden="true" />

      <div className="relative flex h-full flex-col justify-end p-12 text-white xl:p-14">
        <h2 className="max-w-xl font-serif text-[44px] leading-[1.1] font-medium tracking-[-0.015em] xl:text-[52px]">
          Your care, all in one place.
        </h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">
          Book appointments, see your doctor by video and get your prescriptions without leaving home.
        </p>
        <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/20 pt-6">
          {FACTS.map(([term, text]) => (
            <div key={term}>
              <dt className="text-sm font-semibold">{term}</dt>
              <dd className="mt-1 text-[13px] leading-snug text-white/70">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-svh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Link to="/login" className="w-fit">
          <Logo size="lg" />
        </Link>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12 animate-enter">
          <h1 className="font-serif text-[34px] leading-tight font-semibold tracking-[-0.01em] text-ink">{title}</h1>
          <p className="mt-2 text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-sm text-ink-soft">{footer}</p>}
        </div>
        <p className="text-[13px] text-ink-faint">SmartCare secure patient portal</p>
      </div>
      <PhotoPanel />
    </div>
  );
}

export function PasswordToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-brand-700 hover:bg-brand-50"
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? 'Hide' : 'Show'}
    </button>
  );
}
