// Adapted from Aceternity UI "Timeline" (https://ui.aceternity.com/components/timeline).
// Changes: JSX, optional heading, solid progress line in a configurable colour (no gradient),
// re-measures on resize, compact mode for embedding inside event pages.
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { cn } from '../../lib/utils';

export function Timeline({ data, title, description, compact = false, lineColor = '#171717', className, titleClassName }) {
  const ref = useRef(null);
  const containerRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return undefined;
    const measure = () => setHeight(ref.current.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start 10%', 'end 50%'] });
  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div className={cn('w-full font-sans', className)} ref={containerRef}>
      {(title || description) && (
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-4 md:px-8 lg:px-10">
          {title && <h2 className="mb-4 max-w-4xl text-2xl font-bold tracking-tight text-neutral-900 md:text-4xl">{title}</h2>}
          {description && <p className="max-w-md text-sm text-neutral-600 md:text-base">{description}</p>}
        </div>
      )}

      <div ref={ref} className="relative mx-auto max-w-7xl pb-10">
        {data.map((item, index) => (
          <div key={index} className={cn('flex justify-start md:gap-10', compact ? 'pt-8 md:pt-14' : 'pt-10 md:pt-32')}>
            <div className="sticky top-32 z-40 flex max-w-xs flex-col items-center self-start md:w-full md:flex-row lg:max-w-sm">
              <div className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--tl-bg,white)]">
                <div className="h-4 w-4 rounded-full border border-neutral-300 bg-neutral-200 p-2" />
              </div>
              <h3
                className={cn(
                  'hidden font-bold text-neutral-500 md:block md:pl-20',
                  compact ? 'text-xl md:text-3xl' : 'text-xl md:text-5xl',
                  titleClassName
                )}
              >
                {item.title}
              </h3>
            </div>

            <div className="relative w-full pl-20 pr-4 md:pl-4">
              <h3 className={cn('mb-4 block text-left text-2xl font-bold text-neutral-500 md:hidden', titleClassName)}>{item.title}</h3>
              {item.content}
            </div>
          </div>
        ))}
        <div
          style={{ height: `${height}px` }}
          className="absolute left-8 top-0 w-[2px] overflow-hidden bg-neutral-200 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
        >
          <motion.div style={{ height: heightTransform, opacity: opacityTransform, backgroundColor: lineColor }} className="absolute inset-x-0 top-0 w-[2px] rounded-full" />
        </div>
      </div>
    </div>
  );
}
