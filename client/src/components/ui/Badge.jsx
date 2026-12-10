import clsx from 'clsx';
import { STATUS_META } from '../../lib/constants';

const TONES = {
  slate: 'bg-neutral-100 text-neutral-700 ring-neutral-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  blue: 'bg-brand-50 text-brand-700 ring-brand-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
};

export function Badge({ tone = 'slate', dot, children, className }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', TONES[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, takenDown }) {
  if (takenDown) return <Badge tone="rose" dot>Taken down</Badge>;
  const meta = STATUS_META[status] || STATUS_META.draft;
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}
