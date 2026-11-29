import { useEffect, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { getMedicalRecord } from '../../api/recordApi';
import { getErrorMessage } from '../../api/authApi';
import Card from '../../components/ui/Card';
import { Alert, EmptyState, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { doctorLabel } from '../../utils/medical';

function age(birthDate) {
  if (!birthDate) return null;
  const b = new Date(birthDate);
  const now = new Date();
  let years = now.getFullYear() - b.getFullYear();
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) years -= 1;
  return years;
}

const toList = (text) => (text ? text.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean) : []);

function Fact({ label, children, className = '' }) {
  return (
    <div className={`px-5 py-5 sm:px-6 ${className}`}>
      <dt className="text-[13px] text-ink-faint">{label}</dt>
      <dd className="mt-1.5 text-ink">{children}</dd>
    </div>
  );
}

function Entry({ label, value }) {
  if (!value) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-ink-faint">{label}</dt>
      <dd className="text-[15px] whitespace-pre-line text-ink">{value}</dd>
    </div>
  );
}

export default function MedicalRecordPage() {
  const [record, setRecord] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getMedicalRecord().then(setRecord).catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) {
    return (
      <>
        <PageHeader title="Medical record" />
        <Alert>{error}</Alert>
      </>
    );
  }
  if (!record) return <PageSkeleton />;

  const { patient, consultations } = record;
  const fullName = `${patient.firstName ?? ''} ${patient.lastName ?? ''}`.trim();
  const allergies = toList(patient.allergies);
  const years = age(patient.birthDate);

  return (
    <>
      <PageHeader
        title="Medical record"
        subtitle="Your health details and consultation reports. Only you and your doctors can see them."
      />

      <Card>
        <dl className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-[1.2fr_0.8fr_1fr_1.4fr] lg:divide-x">
          <Fact label="Patient">
            <span className="font-serif text-xl font-semibold">{fullName || '—'}</span>
            <span className="block text-sm text-ink-soft tnum">
              {years !== null ? `${years} years old, ` : ''}ID {patient.cin || '—'}
            </span>
          </Fact>
          <Fact label="Blood type" className="sm:border-l sm:border-line lg:border-l-0">
            <span className="font-serif text-3xl font-semibold text-brick-700">{patient.bloodType || '—'}</span>
          </Fact>
          <Fact label="Allergies" className="sm:border-t sm:border-line lg:border-t-0">
            {allergies.length === 0 ? (
              <span className="text-ink-soft">None known</span>
            ) : (
              <span className="flex flex-wrap gap-1.5">
                {allergies.map((a) => (
                  <span key={a} className="rounded-md bg-brick-50 px-2 py-0.5 text-sm font-semibold text-brick-700">
                    {a}
                  </span>
                ))}
              </span>
            )}
          </Fact>
          <Fact label="Medical history" className="sm:border-t sm:border-l sm:border-line lg:border-t-0 lg:border-l-0">
            <span className="text-sm whitespace-pre-line">{patient.medicalHistory || 'None provided'}</span>
          </Fact>
        </dl>
      </Card>

      <h2 className="mt-12 mb-6 font-serif text-2xl font-semibold text-ink">Consultations</h2>

      {consultations.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No consultations yet"
          text="After each consultation, the diagnosis, notes and requested tests are added here."
        />
      ) : (
        <ol className="space-y-0">
          {consultations.map((c, i) => {
            const d = new Date(c.date);
            return (
              <li key={`${c.date}-${i}`} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-6">
                <div className="relative flex flex-col items-center">
                  <time dateTime={c.date} className="text-center">
                    <span className="block font-serif text-3xl leading-none font-semibold text-ink tnum">{d.getDate()}</span>
                    <span className="mt-1 block text-[13px] text-ink-faint">
                      {d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }).replace('.', '')}
                    </span>
                  </time>
                  {i < consultations.length - 1 && <span className="mt-3 w-px flex-1 bg-line-strong" aria-hidden="true" />}
                </div>
                <Card as="article" className="mb-5 p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-lg font-semibold text-ink">{c.diagnosis || 'Consultation'}</h3>
                    <p className="text-sm text-ink-soft">{doctorLabel(c.doctorName)}</p>
                  </div>
                  <dl className="mt-4 space-y-3 border-t border-line pt-4">
                    <Entry label="Doctor’s notes" value={c.notes} />
                    <Entry label="Tests requested" value={c.requestedExams} />
                  </dl>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
