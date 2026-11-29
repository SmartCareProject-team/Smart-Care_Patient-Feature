import { Clock3 } from 'lucide-react';
import StatusBadge, { TypeBadge } from './StatusBadge';
import DoctorAvatar from './ui/DoctorAvatar';
import { capFirst } from '../utils/format';
import { doctorLabel } from '../utils/medical';

/*
  The "carte de rendez-vous": the paper slip clinics hand out.
  Left stub = the date, right side = who, why, and what to do.
  `notch` must match the background the slip sits on (it fakes the cut-outs).
*/
export default function AppointmentSlip({ appointment: a, actions, notch = 'bg-mist', className = '' }) {
  const date = new Date(a.dateTime);
  const weekday = capFirst(date.toLocaleDateString('en-GB', { weekday: 'long' }));
  const month = capFirst(date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <article className={`relative flex flex-col overflow-hidden rounded-panel bg-white ring-1 ring-line sm:flex-row ${className}`}>
      <div className="flex items-center gap-5 bg-brand-700 px-6 py-5 text-white sm:w-52 sm:flex-col sm:items-start sm:justify-between sm:gap-6 sm:py-6">
        <div>
          <p className="text-sm text-brand-100">{weekday}</p>
          <p className="font-serif text-6xl leading-none font-semibold tnum">{date.getDate()}</p>
          <p className="mt-1.5 text-sm text-brand-100">{month}</p>
        </div>
        <p className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[15px] font-semibold tnum">
          <Clock3 className="size-4 text-brand-200" aria-hidden="true" />
          {time}
        </p>
      </div>

      {/* Perforation between stub and body */}
      <div className="relative hidden w-0 sm:block" aria-hidden="true">
        <span className={`absolute -top-2.5 -left-2.5 size-5 rounded-full ${notch}`} />
        <span className="absolute inset-y-4 left-0 border-l-2 border-dashed border-line-strong" />
        <span className={`absolute -bottom-2.5 -left-2.5 size-5 rounded-full ${notch}`} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={a.status} />
            <TypeBadge type={a.type} />
          </div>
          <div className="mt-4 flex items-center gap-4">
            <DoctorAvatar name={a.doctorName} size="lg" />
            <div className="min-w-0">
              <h3 className="text-xl font-semibold text-ink">{doctorLabel(a.doctorName)}</h3>
              <p className="text-ink-soft">{a.specialtyName}</p>
            </div>
          </div>
          {a.reason && <p className="mt-3 border-l-2 border-line pl-3 text-sm text-ink-soft">{a.reason}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </article>
  );
}
