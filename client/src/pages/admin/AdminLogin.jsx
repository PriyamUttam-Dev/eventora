import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4">
      <div className="absolute -left-20 top-10 h-96 w-96 animate-float-slow rounded-full bg-brand-500/30 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-96 w-96 animate-float rounded-full bg-grape/30 blur-3xl" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-lift">
        <Logo />
        <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-grape"><ShieldCheck className="h-4 w-4" /> Platform admin</div>
        <h1 className="mt-2 text-2xl font-extrabold text-ink">Admin console</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Input label="Email" type="email" icon={Mail} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" icon={Lock} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Button type="submit" variant="dark" size="lg" className="w-full" loading={loading}>Sign in</Button>
        </form>
        <button type="button" onClick={() => setForm({ email: 'admin@eventora.dev', password: 'Admin@1234' })} className="mt-4 w-full text-center text-xs font-semibold text-brand-600 hover:underline">
          Fill demo admin credentials
        </button>
      </motion.div>
    </div>
  );
}
