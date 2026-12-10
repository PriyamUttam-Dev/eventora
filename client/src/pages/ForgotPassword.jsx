import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button, Input, OtpInput } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCountdown } from '../hooks/useCountdown';
import { api, getErrorMessage, getFieldErrors } from '../lib/api';
import { EMAIL_RE } from '../lib/validateAnswers';

/** Forgot password: email → 6-digit code + new password. A successful reset logs you in. */
export default function ForgotPassword() {
  const [params] = useSearchParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState(params.get('email') || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useCountdown(0);

  async function sendCode(e) {
    e?.preventDefault();
    if (!EMAIL_RE.test(email)) return setErrors({ email: 'Enter a valid email address' });
    setLoading(true);
    setErrors({});
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      setStep('code');
      setCooldown(60);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function reset(e) {
    e.preventDefault();
    const errs = {};
    if (code.length !== 6) errs.code = 'Enter the 6-digit code';
    if (password.length < 8) errs.password = 'At least 8 characters';
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) errs.password = 'Use letters and at least one number';
    if (confirm !== password) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const org = await resetPassword(email, code, password);
      toast.success(`Password updated. Welcome back, ${org.name}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title={step === 'email' ? 'Reset your password' : 'Enter your code'}
      subtitle={step === 'email' ? "We'll email you a 6-digit code to set a new password." : `If ${email} has an account, a code is on its way. It expires in 10 minutes.`}
    >
      {step === 'email' ? (
        <form onSubmit={sendCode} noValidate className="space-y-5">
          <Input label="Email" type="email" icon={Mail} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@organization.com" autoFocus />
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Send code
          </Button>
        </form>
      ) : (
        <form onSubmit={reset} noValidate className="space-y-5">
          <div>
            <span className="label mb-2 block">6-digit code</span>
            <OtpInput value={code} onChange={(v) => { setCode(v); setErrors((x) => ({ ...x, code: undefined })); }} error={errors.code} disabled={loading} />
          </div>
          <Input label="New password" type="password" icon={Lock} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <Input label="Confirm new password" type="password" icon={Lock} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Update password
          </Button>
          <div className="flex items-center justify-between text-sm">
            <button type="button" onClick={() => sendCode()} disabled={cooldown > 0 || loading} className="font-medium text-neutral-900 hover:underline disabled:cursor-not-allowed disabled:text-neutral-400 disabled:no-underline">
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
            </button>
            <button type="button" onClick={() => { setStep('email'); setCode(''); }} className="text-neutral-600 hover:text-neutral-900 hover:underline">
              Change email
            </button>
          </div>
        </form>
      )}
      <Link to="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
    </AuthLayout>
  );
}
