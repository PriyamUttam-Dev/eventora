import { motion } from 'framer-motion';
import { CheckCircle2, Quote } from 'lucide-react';
import { Logo } from '../components/layout/Logo';

const img = 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=80';

/** Split screen used by login and sign-up: form on the left, brand visual on the right. */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
            {subtitle && <p className="mt-2 text-ink-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.6 }} src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-700/90 via-brand-600/70 to-grape/80" />
        <div className="absolute -right-24 top-20 h-80 w-80 animate-float-slow rounded-full bg-coral/40 blur-3xl" />
        <div className="relative flex h-full flex-col justify-end p-14 text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7 }} className="max-w-lg rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-md">
            <Quote className="h-8 w-8 text-amber" />
            <p className="mt-4 text-xl font-semibold leading-relaxed">
              We moved our college fest from Google Forms to Eventora. Registrations doubled, and the QR check-in line moved in minutes.
            </p>
            <p className="mt-5 text-sm text-white/75">Fest organizing committee</p>
          </motion.div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-white/85">
            {['Unlimited events', 'Custom landing pages', 'QR tickets'].map((t) => (
              <span key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> {t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
