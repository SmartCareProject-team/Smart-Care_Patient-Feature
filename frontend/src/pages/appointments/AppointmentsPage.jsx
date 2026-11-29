import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, CalendarX2, History, Pencil, Video, X } from 'lucide-react';
import { cancelAppointment, getAppointments } from '../../api/appointmentApi';
import { getErrorMessage } from '../../api/authApi';
import StatusBadge, { TypeBadge } from '../../components/StatusBadge';
import DoctorAvatar from '../../components/ui/DoctorAvatar';
import Button, { IconButton } from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { Alert, EmptyState, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { capFirst, formatDate, formatTime } from '../../utils/format';
import { canJoin, doctorLabel, isUpcoming } from '../../utils/medical';

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'history', label: 'Past' },
];

function weekday(value) {
  return capFirst(new Date(value).toLocaleDateString('en-GB', { weekday: 'long' }));
}

function Actions({ a, onCancel }) {
  return (
    <div className="flex items-center justify-end gap-1">
      {canJoin(a) && (
        <Button size="sm" to={`/consultation/${a.id}`} icon={Video} className="mr-1">
          Join
        </Button>
      )}
      {a.status === 'PENDING' && (
        <>
          <IconButton icon={Pencil} label="Edit appointment" to={`/appointments/${a.id}/edit`} />
          <IconButton icon={X} label="Cancel appointment" tone="danger" onClick={() => onCancel(a)} />
        </>
      )}
    </div>
  );
}

export default function AppointmentsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = () => getAppointments().then(setAppointments).catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    load();
  }, []);

  const { upcoming, history } = useMemo(() => {
    const list = appointments || [];
    return {
      upcoming: list.filter(isUpcoming).sort((a, b) => a.dateTime.localeCompare(b.dateTime)),
      history: list.filter((a) => !isUpcoming(a)).sort((a, b) => b.dateTime.localeCompare(a.dateTime)),
    };
  }, [appointments]);

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await cancelAppointment(toCancel.id);
      toast.success('Appointment cancelled');
    } catch (err) {
      toast.error(
        err.response?.status === 409
          ? 'The doctor has already handled this appointment, so it can no longer be cancelled here.'
          : getErrorMessage(err)
      );
    } finally {
      setToCancel(null);
      setCancelling(false);
      load();
    }
  };

  const list = tab === 'upcoming' ? upcoming : history;

  return (
    <>
      <PageHeader
        title="Appointments"
        subtitle="You can edit or cancel an appointment until the doctor confirms it."
        action={
          <Button to="/appointments/new" icon={CalendarPlus}>
            Book an appointment
          </Button>
        }
      />

      <div className="mb-5 flex gap-6 border-b border-line" role="tablist">
        {TABS.map((t) => {
          const count = t.key === 'upcoming' ? upcoming.length : history.length;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-[15px] font-semibold transition-colors ${
                active ? 'border-brand-600 text-ink' : 'border-transparent text-ink-faint hover:text-ink-soft'
              }`}
            >
              {t.label}
              {appointments && (
                <span className={`rounded-md px-1.5 text-xs tnum ${active ? 'bg-brand-50 text-brand-700' : 'bg-line/60 text-ink-soft'}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && <Alert className="mb-4">{error}</Alert>}
      {!appointments && !error && <PageSkeleton />}

      {appointments && list.length === 0 && (
        <EmptyState
          icon={tab === 'upcoming' ? CalendarX2 : History}
          title={tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
          text={
            tab === 'upcoming'
              ? 'Choose a specialty, a doctor and a time to request an appointment.'
              : 'Completed and cancelled appointments are listed here.'
          }
          action={tab === 'upcoming' && <Button to="/appointments/new">Book an appointment</Button>}
        />
      )}

      {list.length > 0 && (
        <Card className="overflow-hidden">
          {/* Desktop table */}
          <table className="hidden w-full text-left md:table">
            <thead>
              <tr className="border-b border-line bg-mist/60 text-[13px] text-ink-faint">
                <th className="py-3 pr-3 pl-6 font-medium">Doctor</th>
                <th className="px-3 py-3 font-medium">Date</th>
                <th className="px-3 py-3 font-medium">Type</th>
                <th className="hidden px-3 py-3 font-medium xl:table-cell">Reason</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="py-3 pr-6 pl-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-b border-line last:border-b-0 hover:bg-mist/40">
                  <td className="py-4 pr-3 pl-6">
                    <div className="flex items-center gap-3">
                      <DoctorAvatar name={a.doctorName} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{doctorLabel(a.doctorName)}</p>
                        <p className="text-[13px] text-ink-faint">{a.specialtyName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-sm tnum">
                    <p className="text-ink">{formatDate(a.dateTime)}</p>
                    <p className="text-ink-faint">
                      {weekday(a.dateTime)}, {formatTime(a.dateTime)}
                    </p>
                  </td>
                  <td className="px-3 py-4">
                    <TypeBadge type={a.type} plain />
                  </td>
                  <td className="hidden max-w-56 px-3 py-4 text-sm text-ink-soft xl:table-cell">
                    <p className="truncate" title={a.reason}>{a.reason || '—'}</p>
                  </td>
                  <td className="px-3 py-4">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="py-4 pr-6 pl-3">
                    <Actions a={a} onCancel={setToCancel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Phone list */}
          <ul className="md:hidden">
            {list.map((a) => (
              <li key={a.id} className="border-b border-line p-4 last:border-b-0">
                <div className="flex items-start gap-3">
                  <DoctorAvatar name={a.doctorName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{doctorLabel(a.doctorName)}</p>
                    <p className="text-[13px] text-ink-faint">{a.specialtyName}</p>
                    <p className="mt-2 text-sm text-ink tnum">
                      {formatDate(a.dateTime)}, {formatTime(a.dateTime)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={a.status} />
                      <TypeBadge type={a.type} />
                    </div>
                  </div>
                  <Actions a={a} onCancel={setToCancel} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={!!toCancel} onClose={() => !cancelling && setToCancel(null)} labelledBy="cancel-title">
        <h2 id="cancel-title" className="font-serif text-2xl font-semibold text-ink">
          Cancel this appointment?
        </h2>
        {toCancel && (
          <p className="mt-2 text-ink-soft">
            {doctorLabel(toCancel.doctorName)}, {formatDate(toCancel.dateTime)} at {formatTime(toCancel.dateTime)}.
            The time slot will be released for other patients.
          </p>
        )}
        <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setToCancel(null)} disabled={cancelling}>
            Keep appointment
          </Button>
          <Button variant="danger-solid" onClick={confirmCancel} loading={cancelling}>
            Cancel appointment
          </Button>
        </div>
      </Modal>
    </>
  );
}
