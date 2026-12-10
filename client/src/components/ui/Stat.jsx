import { useEffect, useRef } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import clsx from 'clsx';

/** Counts up from 0 to `value` the first time it scrolls into view. */
export function AnimatedNumber({ value = 0, duration = 1.1, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return undefined;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-IN');
      },
    });
    return () => controls.stop();
  }, [inView, value, duration]);

  return <span ref={ref} className={className}>0</span>;
}

const ACCENTS = {
  blue: 'from-brand-500 to-sky-400',
  coral: 'from-coral to-amber-400',
  mint: 'from-emerald-500 to-teal-400',
  grape: 'from-grape to-fuchsia-400',
};

export function StatCard({ label, value, icon: Icon, accent = 'blue', hint, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="card relative overflow-hidden p-5"
    >
      <div className={clsx('absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-10', ACCENTS[accent])} />
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-ink-muted">{label}</span>
        {Icon && (
          <span className={clsx('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-soft', ACCENTS[accent])}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
        {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </motion.div>
  );
}
