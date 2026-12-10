// Adapted from Aceternity UI "Stateful Button" (https://ui.aceternity.com/components/stateful-button).
// Changes: JSX; neutral colour; the check mark only shows when onClick resolves — if it throws,
// the spinner just disappears (the caller shows the error). No shared layoutId, so several
// buttons can live on one page.
import { motion, useAnimate } from 'motion/react';
import { cn } from '../../lib/utils';

export function StatefulButton({ className, children, onClick, disabled, ...props }) {
  const [scope, animate] = useAnimate();

  const show = (sel) => animate(sel, { width: '18px', scale: 1, display: 'block' }, { duration: 0.2 });
  const hide = (sel, delay = 0) => animate(sel, { width: '0px', scale: 0, display: 'none' }, { duration: 0.2, delay });

  const handleClick = async (event) => {
    await show('.sb-loader');
    let ok = true;
    try {
      const result = await onClick?.(event);
      if (result === false) ok = false;
    } catch {
      ok = false;
    }
    await hide('.sb-loader');
    if (ok) {
      await show('.sb-check');
      await hide('.sb-check', 1.5);
    }
  };

  return (
    <motion.button
      layout
      ref={scope}
      type="button"
      disabled={disabled}
      className={cn(
        'inline-flex h-10 min-w-[110px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white ring-offset-2 transition duration-200 hover:ring-2 hover:ring-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:ring-0',
        className
      )}
      {...props}
      onClick={handleClick}
    >
      <motion.div layout className="flex items-center gap-2">
        <motion.svg
          animate={{ rotate: [0, 360] }}
          initial={{ scale: 0, width: 0, display: 'none' }}
          style={{ scale: 0.5, display: 'none' }}
          transition={{ duration: 0.3, repeat: Infinity, ease: 'linear' }}
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sb-loader text-white"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M12 3a9 9 0 1 0 9 9" />
        </motion.svg>
        <motion.svg
          initial={{ scale: 0, width: 0, display: 'none' }}
          style={{ scale: 0.5, display: 'none' }}
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sb-check text-emerald-400"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
          <path d="M9 12l2 2l4 -4" />
        </motion.svg>
        <motion.span layout>{children}</motion.span>
      </motion.div>
    </motion.button>
  );
}
