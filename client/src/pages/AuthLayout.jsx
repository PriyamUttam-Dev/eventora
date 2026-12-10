import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { InfiniteMovingCards } from '../components/aceternity/infinite-moving-cards';
import { AnimatedTooltip } from '../components/aceternity/animated-tooltip';
import { TESTIMONIALS, ORGANIZER_FACES } from '../lib/marketing';

const darkGrid = {
  backgroundSize: '40px 40px',
  backgroundImage: 'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)',
};

/** Split screen used by login and sign-up: Aceternity-style form on the left, dark grid panel on the right. */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-input sm:p-8"
          >
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">{title}</h1>
            {subtitle && <p className="mt-2 max-w-sm text-sm text-neutral-600">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-neutral-950 lg:flex lg:flex-col lg:justify-center">
        <div className="absolute inset-0 opacity-70" style={darkGrid} />
        {/* Fade the grid out towards the edges */}
        <div className="pointer-events-none absolute inset-0 bg-neutral-950 [mask-image:radial-gradient(ellipse_at_center,transparent_25%,black)]" />

        <div className="relative px-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Trusted by organizers</p>
          <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-tight text-white">
            Launch an event page, a registration form and QR tickets in one afternoon.
          </h2>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300">
            {['Unlimited events', 'Custom landing pages', 'QR tickets & CSV export'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {t}
              </span>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-5">
            <AnimatedTooltip items={ORGANIZER_FACES} size="h-10 w-10" />
            <span className="pl-2 text-sm text-neutral-400">Colleges, communities &amp; studios</span>
          </div>
        </div>

        <div className="relative mt-14 [&_li]:border-neutral-800 [&_li]:bg-neutral-900 [&_li_span]:text-neutral-300">
          <InfiniteMovingCards items={TESTIMONIALS} speed="slow" />
        </div>
      </div>
    </div>
  );
}
