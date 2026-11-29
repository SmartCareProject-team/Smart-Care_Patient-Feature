import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getProfile, updateProfile } from '../../api/patientApi';
import { getErrorMessage } from '../../api/authApi';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Field';
import { Alert, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { formatDate } from '../../utils/format';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function Section({ title, hint, children }) {
  return (
    <div className="grid gap-4 border-t border-line px-5 py-6 first:border-t-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-8 sm:px-7">
      <div>
        <h2 className="font-serif text-lg font-semibold text-ink">{title}</h2>
        {hint && <p className="mt-1 text-[13px] leading-snug text-ink-faint">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { setProfile } = useOutletContext() || {};
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile().then(setForm).catch((err) => setError(getErrorMessage(err)));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.firstName.trim() || !form.lastName.trim() || !form.cin.trim()) {
      setError('First name, last name and national ID are required.');
      return;
    }
    if (form.birthDate && new Date(form.birthDate) > new Date()) {
      setError('The date of birth can’t be in the future.');
      return;
    }
    setSaving(true);
    try {
      const saved = await updateProfile(form);
      setForm(saved);
      setProfile?.(saved);
      toast.success('Profile saved');
    } catch (err) {
      setError(err.response?.status === 409 ? 'This national ID is already used by another patient.' : getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) return error ? <Alert>{error}</Alert> : <PageSkeleton />;

  const fullName = `${form.firstName} ${form.lastName}`.trim() || 'Patient';
  const saveButton = (
    <Button type="submit" loading={saving}>
      Save profile
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PageHeader
        title="My profile"
        subtitle="Your doctors rely on this information. Keep it up to date."
        action={<div className="hidden sm:block">{saveButton}</div>}
      />

      {error && <Alert className="mb-6">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <Card>
          <Section title="Identity" hint="Your national ID identifies your record and must be unique.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} />
              <Input label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} />
              <Input label="National ID (CIN)" name="cin" inputMode="numeric" maxLength={8} value={form.cin} onChange={handleChange} />
              <Input
                label="Date of birth"
                name="birthDate"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={form.birthDate}
                onChange={handleChange}
              />
            </div>
          </Section>

          <Section title="Contact" hint="So the clinic can reach you if an appointment changes.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
              <Input label="Address" name="address" autoComplete="street-address" value={form.address} onChange={handleChange} />
            </div>
          </Section>

          <Section title="Health" hint="Only visible to your doctors.">
            <fieldset>
              <legend className="mb-2 text-[13px] font-semibold text-ink-soft">Blood type</legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {BLOOD_GROUPS.map((g) => {
                  const active = form.bloodType === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setForm({ ...form, bloodType: active ? '' : g })}
                      className={`rounded-lg border py-2 text-sm font-semibold tnum transition-colors ${
                        active ? 'border-brick-600 bg-brick-600 text-white' : 'border-line-strong bg-white text-ink hover:border-ink-faint'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="mt-5 grid gap-4">
              <Textarea
                label="Medical history"
                name="medicalHistory"
                placeholder="Chronic conditions, surgeries, long-term treatments"
                value={form.medicalHistory}
                onChange={handleChange}
              />
              <Textarea
                label="Allergies"
                name="allergies"
                hint="Separate them with commas."
                placeholder="Penicillin, peanuts"
                value={form.allergies}
                onChange={handleChange}
              />
            </div>
          </Section>

          <div className="flex justify-end border-t border-line px-5 py-4 sm:px-7">{saveButton}</div>
        </Card>

        <Card as="aside" className="p-6 lg:sticky lg:top-24">
          <Avatar name={fullName} size="lg" />
          <p className="mt-4 font-serif text-xl font-semibold text-ink">{fullName}</p>
          {form.email && <p className="text-sm text-ink-soft">{form.email}</p>}
          <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-faint">National ID</dt>
              <dd className="font-medium text-ink tnum">{form.cin || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-faint">Born</dt>
              <dd className="font-medium text-ink">{form.birthDate ? formatDate(form.birthDate) : '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-faint">Blood type</dt>
              <dd className="font-semibold text-brick-700">{form.bloodType || '—'}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </form>
  );
}
