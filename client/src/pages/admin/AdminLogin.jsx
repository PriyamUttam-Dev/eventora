import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import { Logo } from '../../components/layout/Logo';
import { api, getErrorMessage } from '../../lib/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/login', form);
      navigate('/admin');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4">
      <div
        className="absolute inset-0 opacity-70"
        style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)' }}
      />
      <div className="pointer-events-none absolute inset-0 bg-neutral-950 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-input">
        <Logo />
        <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500"><ShieldCheck className="h-4 w-4" /> Platform admin</div>
        <h1 className="mt-2 text-2xl font-bold text-ink">Admin console</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Input label="Email" type="email" icon={Mail} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" icon={Lock} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Button type="submit" variant="dark" size="lg" className="w-full" loading={loading}>Sign in</Button>
        </form>
        <button type="button" onClick={() => setForm({ email: 'admin@eventora.dev', password: 'Admin@1234' })} className="mt-4 w-full text-center text-xs font-semibold text-neutral-600 hover:underline">
          Fill demo admin credentials
        </button>
      </motion.div>
    </div>
  );
}
