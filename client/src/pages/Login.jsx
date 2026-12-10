import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../lib/api';
import { EMAIL_RE } from '../lib/validateAnswers';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const org = await login(form.email, form.password);
      toast.success(`Welcome back, ${org.name}`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      const info = getFieldErrors(err);
      if (info.code === 'EMAIL_NOT_VERIFIED') {
        toast(getErrorMessage(err), { icon: '✉️' });
        navigate(`/verify-email?email=${encodeURIComponent(info.email || form.email)}`);
        return;
      }
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your events and registrations.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Work email" type="email" icon={Mail} autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} placeholder="you@organization.com" />
        <div>
          <Input label="Password" type="password" icon={Lock} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} placeholder="••••••••" />
          <div className="mt-2 text-right">
            <Link to={`/forgot-password${EMAIL_RE.test(form.email) ? `?email=${encodeURIComponent(form.email)}` : ''}`} className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Sign in
        </Button>
      </form>

      <button
        type="button"
        onClick={() => setForm({ email: 'demo@eventora.dev', password: 'Demo@1234' })}
        className="mt-5 flex w-full items-center gap-3 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-3.5 text-left transition hover:bg-neutral-100"
      >
        <Sparkles className="h-5 w-5 shrink-0 text-neutral-700" />
        <span className="text-sm">
          <span className="block font-semibold text-neutral-900">Use the demo organization</span>
          <span className="text-ink-muted">demo@eventora.dev · Demo@1234</span>
        </span>
      </button>

      <p className="mt-8 text-center text-sm text-ink-muted">
        New to Eventora?{' '}
        <Link to="/signup" className="font-bold text-brand-600 hover:underline">
          Create an organization
        </Link>
      </p>
    </AuthLayout>
  );
}
