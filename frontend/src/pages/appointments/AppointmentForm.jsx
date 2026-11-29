import { useEffect, useMemo, useState } from 'react';
import { Building2, Check, Video } from 'lucide-react';
import { getDoctors, getSpecialties } from '../../api/appointmentApi';
import { DoctorPortrait } from '../../components/ui/DoctorAvatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Textarea } from '../../components/ui/Field';
import { Alert, Skeleton } from '../../components/ui/Feedback';
import { TYPE_LABELS } from '../../constants/labels';
import { capFirst, toDateKey } from '../../utils/format';
import { doctorLabel, specialtyIcon } from '../../utils/medical';

const DAYS_AHEAD = 21;
const slots = (from, to) =>
  Array.from({ length: (to - from) * 2 }, (_, i) => {
    const h = from + Math.floor(i / 2);
    return `${String(h).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
  });
const PERIODS = [
  { label: 'Morning', times: slots(8, 12) },
  { label: 'Afternoon', times: slots(14, 17) },
];

function nextDays() {
  const days = [];
  const d = new Date();
  while (days.length < DAYS_AHEAD) {
    if (d.getDay() !== 0) days.push(new Date(d)); // closed on Sundays
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function Step({ number, title, hint, children }) {
  return (
    <div className="grid gap-4 border-t border-line px-5 py-6 first:border-t-0 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8 sm:px-7">
      <div>
        <p className="font-serif text-lg font-semibold text-ink">
          <span className="mr-2 text-brand-500 tnum">{number}.</span>
          {title}
        </p>
        {hint && <p className="mt-1 text-[13px] text-ink-faint">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const choice = (active) =>
  active
    ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600'
    : 'border-line-strong bg-white text-ink hover:border-ink-faint';

export default function AppointmentForm({ initial, submitLabel, onSubmit, saving, error }) {
  const [specialties, setSpecialties] = useState(null);
  const [doctors, setDoctors] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState(() => ({
    specialtyId: initial?.specialtyId ? String(initial.specialtyId) : '',
    doctorId: initial?.doctorId ? String(initial.doctorId) : '',
    date: initial?.dateTime ? initial.dateTime.slice(0, 10) : '',
    time: initial?.dateTime ? initial.dateTime.slice(11, 16) : '',
    type: initial?.type ?? 'IN_PERSON',
    reason: initial?.reason ?? '',
  }));

  const set = (changes) => setForm((f) => ({ ...f, ...changes }));

  useEffect(() => {
    getSpecialties()
      .then((list) => {
        setSpecialties(list);
        // The backend sends specialtyName only: find the id from the name
        if (!initial?.specialtyId && initial?.specialtyName) {
          const match = list.find((s) => s.name === initial.specialtyName);
          if (match) set({ specialtyId: String(match.id) });
        }
      })
      .catch(() => setSpecialties([]));
  }, [initial]);

  useEffect(() => {
    if (!form.specialtyId) return undefined;
    let cancelled = false;
    setDoctors(null);
    getDoctors(form.specialtyId)
      .then((list) => !cancelled && setDoctors(list))
      .catch(() => !cancelled && setDoctors([]));
    return () => {
      cancelled = true;
    };
  }, [form.specialtyId]);

  const days = useMemo(() => {
    const list = nextDays();
    if (form.date && !list.some((d) => toDateKey(d) === form.date)) list.unshift(new Date(`${form.date}T00:00:00`));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const todayKey = toDateKey(new Date());
  const nowTime = new Date().toTimeString().slice(0, 5);
  const isPast = (t) => form.date === todayKey && t <= nowTime;

  const doctor = doctors?.find((d) => String(d.id) === form.doctorId);
  const specialty = specialties?.find((s) => String(s.id) === form.specialtyId);
  const dateLabel = form.date
    ? capFirst(new Date(`${form.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.specialtyId || !form.doctorId) return setFormError('Choose a specialty, then a doctor.');
    if (!form.date || !form.time) return setFormError('Choose a day, then a time.');
    if (!form.reason.trim()) return setFormError('Tell the doctor briefly why you’re coming.');
    if (new Date(`${form.date}T${form.time}:00`) <= new Date()) return setFormError('This time has already passed. Choose another one.');
    onSubmit({
      doctorId: Number(form.doctorId),
      dateTime: `${form.date}T${form.time}:00`,
      type: form.type,
      reason: form.reason.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start" noValidate>
      <Card>
        <Step number="1" title="Specialty">
          {!specialties ? (
            <Skeleton className="h-11" />
          ) : (
            <div className="flex flex-wrap gap-2">
              {specialties.map((s) => {
                const Icon = specialtyIcon(s.name);
                const active = String(s.id) === form.specialtyId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set({ specialtyId: String(s.id), doctorId: '' })}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${choice(active)}`}
                  >
                    <Icon className={`size-4 ${active ? 'text-brand-600' : 'text-ink-faint'}`} aria-hidden="true" />
                    {s.name}
                  </button>
                );
              })}
            </div>
          )}
        </Step>

        <Step number="2" title="Doctor" hint="Doctors in the chosen specialty.">
          {!form.specialtyId ? (
            <p className="text-sm text-ink-faint">Choose a specialty first.</p>
          ) : !doctors ? (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
              <Skeleton className="aspect-[4/3.6] rounded-2xl" />
              <Skeleton className="aspect-[4/3.6] rounded-2xl" />
            </div>
          ) : doctors.length === 0 ? (
            <p className="text-sm text-ink-soft">No doctor is available in this specialty.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
              {doctors.map((d) => {
                const name = `${d.firstName} ${d.lastName}`;
                const active = String(d.id) === form.doctorId;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set({ doctorId: String(d.id) })}
                    className={`group relative overflow-hidden rounded-2xl border text-left transition-colors ${choice(active)}`}
                  >
                    <DoctorPortrait name={name} className="aspect-[4/3]" />
                    <span className="block px-3.5 py-3">
                      <span className="block truncate font-semibold">{doctorLabel(name)}</span>
                      <span className="block truncate text-[13px] text-ink-faint">{d.specialtyName || specialty?.name}</span>
                    </span>
                    <span
                      className={`absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-full border-2 ${
                        active ? 'border-white bg-brand-600 text-white' : 'border-white/80 bg-white/70'
                      }`}
                      aria-hidden="true"
                    >
                      {active && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Step>

        <Step number="3" title="Day and time" hint="Monday to Saturday.">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {days.map((d) => {
              const key = toDateKey(d);
              const active = key === form.date;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  aria-label={capFirst(d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))}
                  onClick={() => set({ date: key, time: '' })}
                  className={`flex w-[58px] shrink-0 flex-col items-center rounded-xl border py-2.5 transition-colors ${
                    active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line-strong bg-white text-ink hover:border-ink-faint'
                  }`}
                >
                  <span className={`text-xs ${active ? 'text-brand-100' : 'text-ink-faint'}`}>
                    {capFirst(d.toLocaleDateString('en-GB', { weekday: 'short' }).replace('.', ''))}
                  </span>
                  <span className="font-serif text-xl leading-tight font-semibold tnum">{d.getDate()}</span>
                  <span className={`text-[11px] ${active ? 'text-brand-100' : 'text-ink-faint'}`}>
                    {d.toLocaleDateString('en-GB', { month: 'short' }).replace('.', '')}
                  </span>
                </button>
              );
            })}
          </div>

          {!form.date ? (
            <p className="mt-4 text-sm text-ink-faint">Choose a day to see the available times.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {PERIODS.map((period) => (
                <div key={period.label}>
                  <p className="mb-2 text-[13px] font-medium text-ink-soft">{period.label}</p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {period.times.map((t) => {
                      const active = t === form.time;
                      return (
                        <button
                          key={t}
                          type="button"
                          disabled={isPast(t)}
                          aria-pressed={active}
                          onClick={() => set({ time: t })}
                          className={`rounded-lg border py-2 text-sm font-medium tnum transition-colors disabled:border-line disabled:bg-mist disabled:text-ink-faint/60 disabled:line-through ${
                            active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line-strong bg-white text-ink hover:border-ink-faint'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Step>

        <Step number="4" title="Visit" hint="Online: a video link becomes available once the doctor confirms.">
          <div className="mb-4 grid grid-cols-2 gap-2">
            {[
              ['IN_PERSON', Building2],
              ['ONLINE', Video],
            ].map(([value, Icon]) => {
              const active = form.type === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set({ type: value })}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-colors ${choice(active)}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {TYPE_LABELS[value]}
                </button>
              );
            })}
          </div>
          <Textarea
            label="Reason"
            name="reason"
            placeholder="For example: fever for three days, yearly check-up"
            value={form.reason}
            onChange={(e) => set({ reason: e.target.value })}
            maxLength={255}
          />
        </Step>
      </Card>

      <Card as="aside" className="p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-xl font-semibold text-ink">Your request</h2>
        <dl className="mt-5 space-y-4 text-sm">
          {[
            ['Doctor', doctor ? doctorLabel(`${doctor.firstName} ${doctor.lastName}`) : null],
            ['Specialty', specialty?.name],
            ['Day', dateLabel],
            ['Time', form.time],
            ['Type', TYPE_LABELS[form.type]],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 border-b border-line pb-3 last:border-b-0">
              <dt className="text-ink-faint">{term}</dt>
              <dd className={`text-right font-medium ${value ? 'text-ink' : 'text-ink-faint'}`}>{value || 'Not chosen'}</dd>
            </div>
          ))}
        </dl>

        {(formError || error) && <Alert className="mt-4">{formError || error}</Alert>}

        <Button type="submit" size="lg" loading={saving} className="mt-6 w-full">
          {submitLabel}
        </Button>
        <p className="mt-3 text-[13px] leading-snug text-ink-faint">
          Your request stays “pending” until the doctor confirms it.
        </p>
      </Card>
    </form>
  );
}
