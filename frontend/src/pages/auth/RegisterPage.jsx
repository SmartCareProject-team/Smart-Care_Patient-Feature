import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { registerRequest, getErrorMessage } from '../../api/authApi';
import { Input } from '../../components/ui/Field';
import { Alert } from '../../components/ui/Feedback';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import AuthShell, { PasswordToggle } from './AuthShell';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    cin: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const required = ['firstName', 'lastName', 'cin', 'email', 'password'];
    if (required.some((key) => !form[key].trim())) {
      setError('Fill in all the fields.');
      return;
    }
    if (!/^\d{8}$/.test(form.cin.trim())) {
      setError('The national ID (CIN) must be 8 digits.');
      return;
    }
    if (form.password.length < 8) {
      setError('The password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('The passwords don’t match.');
      return;
    }

    setLoading(true);
    try {
      await registerRequest({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        cin: form.cin.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const passwordToggle = (
    <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="This opens your patient record. You can add more details later."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} />
          <Input label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} />
        </div>
        <Input label="National ID (CIN)" name="cin" inputMode="numeric" maxLength={8} placeholder="8 digits" value={form.cin} onChange={handleChange} />
        <Input label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />
        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          hint="At least 8 characters"
          value={form.password}
          onChange={handleChange}
          trailing={passwordToggle}
        />
        <Input
          label="Confirm password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
        />
        <Button type="submit" size="lg" loading={loading} className="mt-2 w-full">
          Create account
        </Button>
      </form>

      <Modal open={success} labelledBy="register-done">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-sage-50 text-sage-600">
            <Check className="size-7" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <h2 id="register-done" className="mt-5 font-serif text-2xl font-semibold text-ink">Account created</h2>
          <p className="mt-2 text-ink-soft">Log in with your email and password to open your patient portal.</p>
          <Button size="lg" className="mt-6 w-full" onClick={() => navigate('/login')}>
            Log in
          </Button>
        </div>
      </Modal>
    </AuthShell>
  );
}
