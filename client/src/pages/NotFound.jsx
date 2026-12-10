import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Button } from '../components/ui';
import { Logo } from '../components/layout/Logo';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-6 text-center">
      <div className="absolute left-6 top-6"><Logo /></div>
      <div className="absolute -top-40 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-200/60 to-violet-200/60 blur-3xl" />
      <motion.div initial={{ rotate: -20, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ type: 'spring', damping: 10 }} className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-lift">
        <Compass className="h-10 w-10 animate-spin-slow text-brand-500" />
      </motion.div>
      <h1 className="relative mt-8 text-6xl font-extrabold tracking-tight text-ink">404</h1>
      <p className="relative mt-3 max-w-sm text-ink-muted">This page wandered off. Let's get you back to something useful.</p>
      <div className="relative mt-8 flex gap-3">
        <Button to="/">Go home</Button>
        <Button to="/dashboard" variant="secondary">Dashboard</Button>
      </div>
    </div>
  );
}
