// Adapted from Aceternity UI "Bento Grid" (https://ui.aceternity.com/components/bento-grid).
import { cn } from '../../lib/utils';

export function BentoGrid({ className, children }) {
  return <div className={cn('mx-auto grid max-w-7xl grid-cols-1 gap-4 md:auto-rows-[19rem] md:grid-cols-3', className)}>{children}</div>;
}

export function BentoGridItem({ className, title, description, header, icon }) {
  return (
    <div
      className={cn(
        'group/bento row-span-1 flex flex-col justify-between space-y-4 overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-input transition duration-200 hover:shadow-xl',
        className
      )}
    >
      {header}
      <div className="transition duration-200 group-hover/bento:translate-x-2">
        {icon}
        <div className="mb-1.5 mt-2 font-sans font-bold text-neutral-800">{title}</div>
        <div className="font-sans text-sm font-normal leading-relaxed text-neutral-600">{description}</div>
      </div>
    </div>
  );
}
