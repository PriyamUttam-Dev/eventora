// Adapted from Aceternity UI "Infinite Moving Cards" (https://ui.aceternity.com/components/infinite-moving-cards).
// Changes: JSX, solid card background (no gradient fill), optional avatar, duplicates rendered
// by React instead of cloneNode so it stays correct across re-renders.
import { cn } from '../../lib/utils';

const SPEEDS = { fast: '20s', normal: '40s', slow: '80s' };

export function InfiniteMovingCards({ items, direction = 'left', speed = 'fast', pauseOnHover = true, className }) {
  const loop = [...items, ...items];
  return (
    <div
      style={{
        '--animation-duration': SPEEDS[speed],
        '--animation-direction': direction === 'left' ? 'forwards' : 'reverse',
      }}
      className={cn(
        'scroller relative z-20 max-w-7xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]',
        className
      )}
    >
      <ul className={cn('flex w-max min-w-full shrink-0 animate-scroll flex-nowrap gap-4 py-4', pauseOnHover && 'hover:[animation-play-state:paused]')}>
        {loop.map((item, idx) => (
          <li
            className="relative w-[350px] max-w-full shrink-0 rounded-2xl border border-neutral-200 bg-neutral-50 px-8 py-6 md:w-[420px]"
            key={`${item.name}-${idx}`}
            aria-hidden={idx >= items.length}
          >
            <blockquote>
              <span className="relative z-20 text-sm font-normal leading-[1.6] text-neutral-800">{item.quote}</span>
              <div className="relative z-20 mt-6 flex flex-row items-center gap-3">
                {item.avatar && <img src={item.avatar} alt="" className="h-9 w-9 rounded-full object-cover" loading="lazy" />}
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold leading-[1.6] text-neutral-900">{item.name}</span>
                  <span className="text-sm font-normal leading-[1.6] text-neutral-500">{item.title}</span>
                </span>
              </div>
            </blockquote>
          </li>
        ))}
      </ul>
    </div>
  );
}
