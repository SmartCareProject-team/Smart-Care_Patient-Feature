import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getAppointments, updateAppointment } from '../../api/appointmentApi';
import { getErrorMessage } from '../../api/authApi';
import Button from '../../components/ui/Button';
import { Alert, PageHeader, PageSkeleton } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import AppointmentForm from './AppointmentForm';

export default function EditAppointmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [appointment, setAppointment] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAppointments()
      .then((list) => {
        const found = list.find((a) => String(a.id) === id);
        if (found) setAppointment(found);
        else setLoadError('Appointment not found.');
      })
      .catch((err) => setLoadError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await updateAppointment(id, payload);
      toast.success('Appointment updated');
      navigate('/appointments');
    } catch (err) {
      setError(
        err.response?.status === 409
          ? 'This appointment is no longer pending, or the time is already taken.'
          : getErrorMessage(err)
      );
    } finally {
      setSaving(false);
    }
  };

  const back = (
    <Button variant="ghost" size="sm" icon={ArrowLeft} to="/appointments" className="-ml-3 mb-3">
      Appointments
    </Button>
  );

  if (loadError) {
    return (
      <>
        {back}
        <Alert>{loadError}</Alert>
      </>
    );
  }

  if (!appointment) return <PageSkeleton />;

  if (appointment.status !== 'PENDING') {
    return (
      <>
        {back}
        <Alert type="info">Only pending appointments can be edited.</Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        back={back}
        title="Edit appointment"
        subtitle="You can change the doctor, the time or the reason while the request is pending."
      />
      <AppointmentForm
        initial={appointment}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        saving={saving}
        error={error}
      />
    </>
  );
}
