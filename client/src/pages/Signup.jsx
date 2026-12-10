import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Building2, ImagePlus, Lock, Mail, Phone } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button, Input, Textarea } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../lib/api';
import { EMAIL_RE, PHONE_RE } from '../lib/validateAnswers';

/** Mirrors the server's signupSchema so most mistakes are caught before a request is sent. */
function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Organization name is required';
  if (!EMAIL_RE.test(f.email)) e.email = 'Enter a valid email address';
  if (!PHONE_RE.test(f.phone)) e.phone = 'Enter a valid phone number';
  if (f.password.length < 8) e.password = 'At least 8 characters';
  else if (!/[A-Za-z]/.test(f.password) || !/[0-9]/.test(f.password)) e.password = 'Use letters and at least one number';
  if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
  return e;
}

function strength(p) {
  let s = 0;
  if (p.length >= 8) s += 1;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 1;
  if (/[0-9]/.test(p)) s += 1;
  if (/[^A-Za-z0-9]/.test(p)) s += 1;
  return s;
}

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', description: '' });
  const [logo, setLogo] = useState(null);
  // One object URL per chosen file, revoked when it changes (avoids leaking blobs on every render).
  const logoPreview = useMemo(() => (logo ? URL.createObjectURL(logo) : ''), [logo]);
  useEffect(() => () => logoPreview && URL.revokeObjectURL(logoPreview), [logoPreview]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const s = strength(form.password);

  async function submit(e) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    ['name', 'email', 'phone', 'password', 'description'].forEach((k) => fd.append(k, form[k]));
    if (logo) fd.append('logo', logo);

    setLoading(true);
    try {
      const { email } = await signup(fd);
      toast.success('Check your inbox for a 6-digit code');
      navigate(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your organization" subtitle="Free forever. Your dashboard is ready in seconds.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="flex items-center gap-4">
          <label className="group relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 transition hover:border-brand-300">
            {logo ? <img src={logoPreview} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5 text-brand-500" />}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && f.size > 5 * 1024 * 1024) return toast.error('Logo must be under 5 MB');
                setLogo(f || null);
              }}
            />
          </label>
          <div className="text-sm">
            <p className="font-semibold text-ink">Organization logo</p>
            <p className="text-ink-muted">Optional · PNG, JPG or WEBP</p>
          </div>
        </div>
        <Input label="Organization name" required icon={Building2} value={form.name} onChange={set('name')} error={errors.name} placeholder="Nimbus Tech Community" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" required type="email" icon={Mail} autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="team@org.com" />
          <Input label="Phone" required type="tel" icon={Phone} value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+91 98765 43210" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Input label="Password" required type="password" icon={Lock} autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
            {form.password && (
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full transition ${i < s ? ['bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-emerald-500'][s - 1] : 'bg-neutral-200'}`} />
                ))}
              </div>
            )}
          </div>
          <Input label="Confirm password" required type="password" icon={Lock} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        </div>
        <Textarea label="About your organization" rows={3} value={form.description} onChange={set('description')} error={errors.description} placeholder="What kind of events do you run?" maxLength={1000} />
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Create organization
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-brand-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
