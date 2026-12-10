import { useEffect, useRef } from 'react';
import { animate, motion, useInView } from 'motion/react';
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

// Monochrome tiles; `accent` only tints the small icon so cards stay calm.
const ACCENTS = {
  blue: 'text-brand-600',
  coral: 'text-orange-600',
  mint: 'text-emerald-600',
  grape: 'text-violet-600',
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
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-muted">{label}</span>
        {Icon && (
          <span className={clsx('flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50', ACCENTS[accent])}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-bold tracking-tight text-ink">
        {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </motion.div>
  );
}
