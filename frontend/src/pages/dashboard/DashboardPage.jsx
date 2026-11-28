import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAppointments } from '../../api/appointmentApi';
import { getProfile } from '../../api/patientApi';
import { STATUS_LABELS } from '../../constants/labels';
import './dashboard.css';

const STATUS_CLASSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  DONE: 'completed',
  CANCELLED: 'cancelled',
};

const dateOf = (a) => new Date(a.dateTime);
const formatDate = (d) =>
  `${d.toLocaleDateString('en-GB')} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;

export default function DashboardPage() {
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getAppointments(), getProfile().catch(() => null)])
      .then(([list, p]) => {
        setAppointments(list);
        setProfile(p);
      })
      .catch(() => setError('Could not load your appointments.'))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const c = { PENDING: 0, CONFIRMED: 0, DONE: 0, CANCELLED: 0 };
    appointments.forEach((a) => {
      if (c[a.status] !== undefined) c[a.status] += 1;
    });
    return c;
  }, [appointments]);

  const next = useMemo(() => {
    const now = new Date();
    return appointments
      .filter((a) => (a.status === 'PENDING' || a.status === 'CONFIRMED') && dateOf(a) >= now)
      .sort((a, b) => dateOf(a) - dateOf(b))[0];
  }, [appointments]);

  const name = profile?.firstName || '';

  return (
    <div className="dashboard">
      <h1>Welcome{name ? `, ${name}` : ''}</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="dashboard-error">{error}</p>}

      {!loading && !error && (
        <>
          <section className="dashboard-card">
            <h2>Next appointment</h2>
            {next ? (
              <>
                <p className="dashboard-next-date">{formatDate(dateOf(next))}</p>
                <p>{next.doctorName}</p>
                <p>{next.reason}</p>
                <span className={`badge ${STATUS_CLASSES[next.status]}`}>
                  {STATUS_LABELS[next.status]}
                </span>
              </>
            ) : (
              <p>No upcoming appointment.</p>
            )}
          </section>

          <section className="dashboard-stats">
            {Object.keys(STATUS_CLASSES).map((key) => (
              <div key={key} className="dashboard-card stat">
                <span className="stat-number">{counts[key]}</span>
                <span className={`badge ${STATUS_CLASSES[key]}`}>{STATUS_LABELS[key]}</span>
              </div>
            ))}
          </section>

          <section className="dashboard-links">
            <Link to="/appointments/new">Book an appointment</Link>
            <Link to="/appointments">My appointments</Link>
            <Link to="/profile">Profile</Link>
          </section>
        </>
      )}
    </div>
  );
}