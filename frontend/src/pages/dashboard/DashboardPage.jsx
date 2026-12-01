import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { CalendarPlus, Download, Pencil, Pill, Video } from 'lucide-react';
import { getAppointments } from '../../api/appointmentApi';
import { getMedicalRecord, getPrescriptions, downloadPrescriptionPdf } from '../../api/recordApi';
import { getErrorMessage } from '../../api/authApi';
import AppointmentSlip from '../../components/AppointmentSlip';
import StatusBadge from '../../components/StatusBadge';
import DoctorAvatar from '../../components/ui/DoctorAvatar';
import Button from '../../components/ui/Button';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import { Alert, EmptyState, Skeleton } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { capFirst, formatDate, formatTime } from '../../utils/format';
import { canJoin, doctorLabel, isUpcoming } from '../../utils/medical';

function greeting() {
  const h = new Date().getHours();
  return h >= 18 || h < 5 ? 'Good evening' : 'Good morning';
}

function daysUntil(dateTime) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const day = new Date(dateTime);
  day.setHours(0, 0, 0, 0);
  return Math.round((day - start) / 86400000);
}

function nextVisitSentence(a) {
  if (!a) return 'No upcoming visits.';
  const d = daysUntil(a.dateTime);
  if (d <= 0) return `Your next visit is today at ${formatTime(a.dateTime)}.`;
  if (d === 1) return `Your next visit is tomorrow at ${formatTime(a.dateTime)}.`;
  return `Your next visit is in ${d} days.`;
}

function SlipActions({ a }) {
  return (
    <>
      {canJoin(a) && (
        <Button to={`/consultation/${a.id}`} icon={Video}>
          Join the consultation
        </Button>
      )}
      {a.status === 'PENDING' && (
        <Button to={`/appointments/${a.id}/edit`} variant="outline" icon={Pencil}>
          Edit
        </Button>
      )}
      <Button to="/appointments" variant="ghost">
        All appointments
      </Button>
    </>
  );
}

function SummaryRow({ label, children }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 border-t border-line py-3.5 first:border-t-0 first:pt-0">
      <dt className="text-sm text-ink-faint">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  );
}

export default function DashboardPage() {
  const { profile } = useOutletContext() || {};
  const toast = useToast();
  const [appointments, setAppointments] = useState(null);
  const [record, setRecord] = useState(null);
  const [prescriptions, setPrescriptions] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    getAppointments().then(setAppointments).catch((err) => setError(getErrorMessage(err)));
    getMedicalRecord().then(setRecord).catch(() => setRecord({ patient: {}, consultations: [] }));
    getPrescriptions().then(setPrescriptions).catch(() => setPrescriptions([]));
  }, []);

  const { next, later } = useMemo(() => {
    // Count from the start of today, so a visit later today stays "next" even once its hour has passed
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const active = (appointments || [])
      .filter((a) => isUpcoming(a) && new Date(a.dateTime) >= startOfToday)
      .sort((a, b) => a.dateTime.localeCompare(b.dateTime));
    return { next: active[0], later: active.slice(1, 5) };
  }, [appointments]);

  const latestPrescription = prescriptions?.[0];
  const lastConsultation = record?.consultations?.[0];
  const allergies = record?.patient?.allergies;
  const today = capFirst(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));

  const download = async () => {
    setDownloading(true);
    try {
      await downloadPrescriptionPdf(latestPrescription.id);
      toast.success('Prescription downloaded');
    } catch {
      toast.error('The download failed. Try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <h1 className="font-serif text-[32px] leading-tight font-semibold tracking-[-0.01em] text-ink sm:text-[40px]">
            {greeting()}
            {profile?.firstName ? `, ${profile.firstName}` : ''}
          </h1>
          <p className="mt-1.5 text-ink-soft">
            {today}.{' '}
            {appointments && (
              <Link to="/appointments" className="font-medium text-brand-700 underline-offset-4 hover:underline">
                {nextVisitSentence(next)}
              </Link>
            )}
          </p>
        </div>
        <Button to="/appointments/new" icon={CalendarPlus}>
          Book an appointment
        </Button>
      </header>

      {error && <Alert className="mb-6">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="next-visit">
            <h2 id="next-visit" className="mb-3 text-[15px] font-semibold text-ink">
              Next visit
            </h2>
            {!appointments ? (
              <Skeleton className="h-60 rounded-panel" />
            ) : next ? (
              <AppointmentSlip appointment={next} actions={<SlipActions a={next} />} />
            ) : (
              <EmptyState
                icon={CalendarPlus}
                title="No visit booked"
                text="Pick a doctor and a time. Your appointment shows up here as soon as you request it."
                action={<Button to="/appointments/new">Book an appointment</Button>}
              />
            )}
          </section>

          <Card>
            <CardHeader
              title="Coming up"
              description="Your other upcoming appointments"
              action={
                <Link to="/appointments" className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
                  View all
                </Link>
              }
            />
            {!appointments ? (
              <CardBody>
                <Skeleton className="h-16" />
              </CardBody>
            ) : later.length === 0 ? (
              <CardBody>
                <p className="text-sm text-ink-soft">Nothing else booked after your next visit.</p>
              </CardBody>
            ) : (
              <ul className="border-t border-line">
                {later.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 last:border-b-0 sm:px-6">
                    <DoctorAvatar name={a.doctorName} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{doctorLabel(a.doctorName)}</p>
                      <p className="text-sm text-ink-soft">{a.specialtyName}</p>
                    </div>
                    <div className="order-last w-full pl-15 text-sm tnum sm:order-none sm:w-36 sm:pl-0">
                      <p className="text-ink">
                        {formatDate(a.dateTime)}
                        <span className="text-ink-faint sm:block"> at {formatTime(a.dateTime)}</span>
                      </p>
                    </div>
                    <div className="sm:w-28">
                      <StatusBadge status={a.status} />
                    </div>
                    {canJoin(a) ? (
                      <Button size="sm" to={`/consultation/${a.id}`} icon={Video}>
                        Join
                      </Button>
                    ) : a.status === 'PENDING' ? (
                      <Button size="sm" variant="outline" to={`/appointments/${a.id}/edit`}>
                        Edit
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:pt-9">
          <Card>
            <CardHeader
              title="Record summary"
              action={
                <Link to="/medical-record" className="text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
                  Open
                </Link>
              }
            />
            <CardBody>
              {!record ? (
                <Skeleton className="h-32" />
              ) : (
                <dl>
                  <SummaryRow label="Blood type">
                    <span className="font-semibold">{record.patient.bloodType || 'Not provided'}</span>
                  </SummaryRow>
                  <SummaryRow label="Allergies">
                    {allergies ? <span className="font-semibold text-brick-700">{allergies}</span> : 'None known'}
                  </SummaryRow>
                  <SummaryRow label="Last visit">
                    {lastConsultation ? (
                      <>
                        <span className="block font-semibold">{lastConsultation.diagnosis || 'Consultation'}</span>
                        <span className="text-ink-faint">
                          {formatDate(lastConsultation.date)}, {doctorLabel(lastConsultation.doctorName)}
                        </span>
                      </>
                    ) : (
                      'None'
                    )}
                  </SummaryRow>
                </dl>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Current treatment"
              description={latestPrescription ? `Prescription from ${formatDate(latestPrescription.issuedAt)}` : undefined}
            />
            <CardBody>
              {!prescriptions ? (
                <Skeleton className="h-28" />
              ) : !latestPrescription ? (
                <p className="text-sm text-ink-soft">No prescriptions yet.</p>
              ) : (
                <>
                  <ul className="space-y-3">
                    {latestPrescription.items.map((item, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                          <Pill className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">{item.medication}</p>
                          <p className="text-[13px] text-ink-soft">
                            {[item.dosage, item.frequency].filter(Boolean).join(', ')}
                            {item.duration ? `, for ${item.duration}` : ''}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" icon={Download} loading={downloading} onClick={download}>
                      Download PDF
                    </Button>
                    <Button size="sm" variant="ghost" to="/prescriptions">
                      All prescriptions
                    </Button>
                  </div>
                </>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
