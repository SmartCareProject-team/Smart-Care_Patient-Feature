import { useEffect, useState } from 'react';
import { getSpecialties, getDoctors } from '../../api/appointmentApi';
import { getErrorMessage } from '../../api/authApi';
import { TYPE_LABELS } from '../../constants/labels';
import './appointments.css';

export default function AppointmentForm({ initial, submitLabel, onSubmit, saving, error }) {
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [localError, setLocalError] = useState('');
  const [form, setForm] = useState({
    specialtyId: initial?.specialtyId ?? '',
    doctorId: initial?.doctorId ?? '',
    dateTime: initial?.dateTime ? initial.dateTime.slice(0, 16) : '',
    type: initial?.type ?? 'IN_PERSON',
    reason: initial?.reason ?? '',
  });

  useEffect(() => {
    getSpecialties()
      .then(setSpecialties)
      .catch((err) => setLocalError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!form.specialtyId) return;
    getDoctors(form.specialtyId)
      .then(setDoctors)
      .catch((err) => setLocalError(getErrorMessage(err)));
  }, [form.specialtyId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'specialtyId') {
      setDoctors([]);
      setForm({ ...form, specialtyId: value, doctorId: '' });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Local date-time in the format of the datetime-local input
  const minDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!form.specialtyId || !form.doctorId || !form.dateTime || !form.reason.trim()) {
      setLocalError('Please fill in all the fields.');
      return;
    }
    if (new Date(form.dateTime) <= new Date()) {
      setLocalError('Please choose a date and time in the future.');
      return;
    }

    onSubmit({
      doctorId: Number(form.doctorId),
      dateTime: form.dateTime.length === 16 ? `${form.dateTime}:00` : form.dateTime,
      type: form.type,
      reason: form.reason.trim(),
    });
  };

  const shownError = localError || error;

  return (
    <form className="appointment-form" onSubmit={handleSubmit}>
      <label>
        Specialty
        <select name="specialtyId" value={form.specialtyId} onChange={handleChange}>
          <option value="">-- Select --</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Doctor
        <select
          name="doctorId"
          value={form.doctorId}
          onChange={handleChange}
          disabled={!form.specialtyId}
        >
          <option value="">-- Select --</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              Dr. {d.firstName} {d.lastName}
            </option>
          ))}
        </select>
      </label>

      <label>
        Date and time
        <input
          type="datetime-local"
          name="dateTime"
          value={form.dateTime}
          min={minDate}
          onChange={handleChange}
        />
      </label>

      <label>
        Type
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="IN_PERSON">{TYPE_LABELS.IN_PERSON}</option>
          <option value="ONLINE">{TYPE_LABELS.ONLINE}</option>
        </select>
      </label>

      <label>
        Reason
        <textarea name="reason" value={form.reason} onChange={handleChange} />
      </label>

      {shownError && <p className="appointments-error">{shownError}</p>}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}