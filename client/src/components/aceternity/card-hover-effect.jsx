// Adapted from Aceternity UI "Card Hover Effect" (https://ui.aceternity.com/components/card-hover-effect).
// Changes: light theme, optional icon/step label, items can be links or plain cards.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../lib/utils';

export function HoverEffect({ items, className }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((item, idx) => {
        const Wrapper = item.link ? Link : 'div';
        return (
          <Wrapper
            to={item.link}
            key={item.title}
            className="group relative block h-full w-full p-2"
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <AnimatePresence>
              {hoveredIndex === idx && (
                <motion.span
                  className="absolute inset-0 block h-full w-full rounded-3xl bg-neutral-100"
                  layoutId="hoverBackground"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.15 } }}
                  exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
                />
              )}
            </AnimatePresence>
            <Card>
              {item.icon && (
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-800">
                  <item.icon className="h-5 w-5" />
                </div>
              )}
              {item.eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">{item.eyebrow}</p>}
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </Card>
          </Wrapper>
        );
      })}
    </div>
  );
}

export function Card({ className, children }) {
  return (
    <div
      className={cn(
        'relative z-20 h-full w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 shadow-input transition-colors group-hover:border-neutral-300',
        className
      )}
    >
      <div className="relative z-50">{children}</div>
    </div>
  );
}

export function CardTitle({ className, children }) {
  return <h4 className={cn('mt-2 font-bold tracking-wide text-neutral-900', className)}>{children}</h4>;
}

export function CardDescription({ className, children }) {
  return <p className={cn('mt-3 text-sm leading-relaxed tracking-wide text-neutral-600', className)}>{children}</p>;
}
