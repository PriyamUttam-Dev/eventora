import clsx from 'clsx';
import { motion } from 'motion/react';
import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function Spinner({ className }) {
  return <Loader2 className={clsx('h-5 w-5 animate-spin text-neutral-500', className)} />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-ink-muted">
      <Loader2 className="h-6 w-6 animate-spin text-neutral-900" />
      {label}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={clsx('skeleton rounded-xl', className)} />;
}

/** Friendly placeholder for lists with no data yet. */
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx('flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-12 dot-grid text-center', className)}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-input">
          <Icon className="h-5 w-5 text-neutral-800" />
        </div>
      )}
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-rose-100 bg-rose-50/60 px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-rose-500" />
      <p className="text-sm font-semibold text-rose-700">{message || 'Something went wrong'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" icon={RotateCcw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
