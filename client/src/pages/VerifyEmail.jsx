import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MailCheck } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button, OtpInput } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCountdown } from '../hooks/useCountdown';
import { api, getErrorMessage, getFieldErrors } from '../lib/api';

/** Step 2 of sign-up: enter the 6-digit code we emailed. A correct code logs the organization in. */
export default function VerifyEmail() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useCountdown(60); // a code was just sent by sign-up or login

  if (!email) return <Navigate to="/signup" replace />;

  async function submit(value = code) {
    if (value.length !== 6) return setError('Enter the 6-digit code');
    setLoading(true);
    setError('');
    try {
      const org = await verifyEmail(email, value);
      toast.success(`Email verified. Welcome, ${org.name}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getFieldErrors(err).code || getErrorMessage(err));
      setCode('');
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setResending(true);
    try {
      await api.post('/auth/resend-code', { email, purpose: 'verify-email' });
      toast.success('A new code is on its way');
      setCooldown(60);
    } catch (err) {
      const wait = getFieldErrors(err).retryAfter;
      if (wait) setCooldown(wait);
      toast.error(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout title="Check your email" subtitle="Enter the 6-digit code to verify your email and open your dashboard.">
      <div className="mb-6 flex items-center gap-3 rounded-lg bg-neutral-50 p-3.5 shadow-input">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white shadow-input">
          <MailCheck className="h-4 w-4 text-neutral-700" />
        </span>
        <p className="min-w-0 text-sm text-neutral-600">
          We sent a code to <span className="break-all font-semibold text-neutral-900">{email}</span>. It expires in 10 minutes.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-5"
      >
        <OtpInput value={code} onChange={(v) => { setCode(v); setError(''); }} onComplete={submit} error={error} disabled={loading} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Verify email
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm">
        <button type="button" onClick={resend} disabled={cooldown > 0 || resending} className="font-medium text-neutral-900 hover:underline disabled:cursor-not-allowed disabled:text-neutral-400 disabled:no-underline">
          {cooldown > 0 ? `Resend code in ${cooldown}s` : resending ? 'Sending…' : 'Resend code'}
        </button>
        <Link to="/signup" className="text-neutral-600 hover:text-neutral-900 hover:underline">
          Use a different email
        </Link>
      </div>
      <p className="mt-6 text-xs text-neutral-500">Can't find it? Check your spam or promotions folder.</p>
    </AuthLayout>
  );
}
