import { useEffect, useState } from 'react';
import { CalendarPlus, Video } from 'lucide-react';
import { getJoinableAppointments } from '../../api/consultationApi';
import { getErrorMessage } from '../../api/authApi';
import DoctorAvatar from '../../components/ui/DoctorAvatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Alert, EmptyState, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { formatDate, formatTime } from '../../utils/format';
import { doctorLabel } from '../../utils/medical';

export default function ConsultationListPage() {
  const [appointments, setAppointments] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJoinableAppointments().then(setAppointments).catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <>
      <PageHeader
        title="Video consultation"
        subtitle="Your confirmed online appointments. The video link opens from the consultation room."
      />

      {error && <Alert>{error}</Alert>}
      {!appointments && !error && <PageSkeleton />}

      {appointments?.length === 0 && (
        <EmptyState
          icon={Video}
          title="No video consultations booked"
          text="Request an “Online” appointment. It shows up here once the doctor confirms it."
          action={
            <Button to="/appointments/new" icon={CalendarPlus}>
              Book an appointment
            </Button>
          }
        />
      )}

      {appointments?.length > 0 && (
        <Card>
          <ul>
            {appointments.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-5 last:border-b-0 sm:px-6">
                <DoctorAvatar name={a.doctorName} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{doctorLabel(a.doctorName)}</p>
                  <p className="text-sm text-ink-soft">{a.specialtyName}</p>
                </div>
                <div className="text-sm tnum sm:w-44">
                  <p className="text-ink">{formatDate(a.dateTime)}</p>
                  <p className="text-ink-faint">at {formatTime(a.dateTime)}</p>
                </div>
                <Button to={`/consultation/${a.id}`} icon={Video} className="w-full sm:w-auto">
                  Enter the room
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
