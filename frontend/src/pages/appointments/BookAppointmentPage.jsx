import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createAppointment } from '../../api/appointmentApi';
import { getErrorMessage } from '../../api/authApi';
import Button from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import AppointmentForm from './AppointmentForm';

export default function BookAppointmentPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await createAppointment(payload);
      toast.success('Appointment request sent');
      navigate('/appointments');
    } catch (err) {
      setError(
        err.response?.status === 409
          ? 'This time was just taken. Choose another one.'
          : getErrorMessage(err)
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        back={
          <Button variant="ghost" size="sm" icon={ArrowLeft} to="/appointments" className="-ml-3 mb-3">
            Appointments
          </Button>
        }
        title="Book an appointment"
        subtitle="Choose a specialty, a doctor and a time. The doctor will confirm your request."
      />
      <AppointmentForm submitLabel="Send request" onSubmit={handleSubmit} saving={saving} error={error} />
    </>
  );
}
