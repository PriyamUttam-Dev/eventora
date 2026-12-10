// Adapted from Aceternity UI "Multi Step Loader" (https://ui.aceternity.com/components/multi-step-loader).
// Changes: JSX, light theme, solid white veil instead of a gradient mask, no looping by default.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../lib/utils';

const CheckIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={cn('h-6 w-6', className)}>
    <path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const CheckFilled = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={cn('h-6 w-6', className)}>
    <path
      fillRule="evenodd"
      d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
      clipRule="evenodd"
    />
  </svg>
);

function LoaderCore({ loadingStates, value = 0 }) {
  return (
    <div className="relative mx-auto mt-40 flex max-w-xl flex-col justify-start">
      {loadingStates.map((state, index) => {
        const distance = Math.abs(index - value);
        const opacity = Math.max(1 - distance * 0.2, 0);
        return (
          <motion.div
            key={state.text}
            className="mb-4 flex gap-2 text-left"
            initial={{ opacity: 0, y: -(value * 40) }}
            animate={{ opacity, y: -(value * 40) }}
            transition={{ duration: 0.5 }}
          >
            <div>{index > value ? <CheckIcon className="text-neutral-400" /> : <CheckFilled className={cn('text-neutral-900', value === index && 'text-emerald-600')} />}</div>
            <span className={cn('text-neutral-700', value === index && 'font-semibold text-neutral-900')}>{state.text}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

export function MultiStepLoader({ loadingStates, loading, duration = 900, loop = false }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!loading) {
      setCurrent(0);
      return undefined;
    }
    const t = setTimeout(() => {
      setCurrent((prev) => (loop ? (prev === loadingStates.length - 1 ? 0 : prev + 1) : Math.min(prev + 1, loadingStates.length - 1)));
    }, duration);
    return () => clearTimeout(t);
  }, [current, loading, loop, loadingStates.length, duration]);

  return (
    <AnimatePresence mode="wait">
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex h-full w-full items-center justify-center bg-white/80 backdrop-blur-2xl"
          role="status"
          aria-live="polite"
        >
          <div className="relative h-96">
            <LoaderCore value={current} loadingStates={loadingStates} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
