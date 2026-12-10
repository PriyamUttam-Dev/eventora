// Adapted from Aceternity UI "Resizable Navbar" (https://ui.aceternity.com/components/resizable-navbar).
// Changes: JSX, lucide icons, router links, no gradient button variant, fixed positioning.
import { Children, cloneElement, isValidElement, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const FLOATING_SHADOW =
  '0 0 24px rgba(34,42,53,0.06), 0 1px 1px rgba(0,0,0,0.05), 0 0 0 1px rgba(34,42,53,0.04), 0 0 4px rgba(34,42,53,0.08), 0 16px 68px rgba(47,48,55,0.05), 0 1px 0 rgba(255,255,255,0.1) inset';

export function Navbar({ children, className }) {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, 'change', (latest) => setVisible(latest > 80));

  return (
    <motion.div ref={ref} className={cn('fixed inset-x-0 top-0 z-40 w-full pt-3', className)}>
      {Children.map(children, (child) => (isValidElement(child) ? cloneElement(child, { visible }) : child))}
    </motion.div>
  );
}

export function NavBody({ children, className, visible }) {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? 'blur(10px)' : 'none',
        boxShadow: visible ? FLOATING_SHADOW : 'none',
        width: visible ? '72%' : '100%',
        y: visible ? 12 : 0,
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 50 }}
      style={{ minWidth: '820px' }}
      className={cn(
        'relative z-[60] mx-auto hidden w-full max-w-7xl flex-row items-center justify-between self-start rounded-full bg-transparent px-4 py-2 lg:flex',
        visible && 'bg-white/80',
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function NavItems({ items, className, onItemClick }) {
  const [hovered, setHovered] = useState(null);
  return (
    <motion.div
      onMouseLeave={() => setHovered(null)}
      className={cn(
        'absolute inset-0 hidden flex-1 flex-row items-center justify-center space-x-1 text-sm font-medium text-neutral-600 lg:flex',
        className
      )}
    >
      {items.map((item, idx) => (
        <a
          onMouseEnter={() => setHovered(idx)}
          onClick={onItemClick}
          className="relative px-4 py-2 text-neutral-600 hover:text-neutral-900"
          key={item.link}
          href={item.link}
        >
          {hovered === idx && <motion.div layoutId="nav-hovered" className="absolute inset-0 h-full w-full rounded-full bg-neutral-100" />}
          <span className="relative z-20">{item.name}</span>
        </a>
      ))}
    </motion.div>
  );
}

export function MobileNav({ children, className, visible }) {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? 'blur(10px)' : 'none',
        boxShadow: visible ? FLOATING_SHADOW : 'none',
        width: visible ? '92%' : '100%',
        paddingRight: visible ? '12px' : '0px',
        paddingLeft: visible ? '12px' : '0px',
        borderRadius: visible ? '12px' : '2rem',
        y: visible ? 8 : 0,
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 50 }}
      className={cn(
        'relative z-50 mx-auto flex w-full max-w-[calc(100vw-2rem)] flex-col items-center justify-between bg-transparent px-0 py-2 lg:hidden',
        visible && 'bg-white/80',
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function MobileNavHeader({ children, className }) {
  return <div className={cn('flex w-full flex-row items-center justify-between', className)}>{children}</div>;
}

export function MobileNavMenu({ children, className, isOpen }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          style={{ boxShadow: FLOATING_SHADOW }}
          className={cn('absolute inset-x-0 top-16 z-50 flex w-full flex-col items-start justify-start gap-4 rounded-xl bg-white px-4 py-6', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MobileNavToggle({ isOpen, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={isOpen ? 'Close menu' : 'Open menu'} className="rounded-md p-1.5 text-neutral-900 hover:bg-neutral-100">
      {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
    </button>
  );
}

const BUTTON_BASE =
  'relative inline-block cursor-pointer rounded-md px-4 py-2 text-center text-sm font-semibold transition duration-200 hover:-translate-y-0.5';
const BUTTON_VARIANTS = {
  primary: 'bg-white text-neutral-900 [box-shadow:var(--nav-btn-shadow)]',
  secondary: 'bg-transparent text-neutral-700 shadow-none hover:text-neutral-900',
  dark: 'bg-neutral-900 text-white [box-shadow:var(--nav-btn-shadow)]',
};

export function NavbarButton({ to, children, className, variant = 'primary', ...props }) {
  const style = { '--nav-btn-shadow': FLOATING_SHADOW };
  const classes = cn(BUTTON_BASE, BUTTON_VARIANTS[variant], className);
  if (to) return <Link to={to} className={classes} style={style} {...props}>{children}</Link>;
  return <button type="button" className={classes} style={style} {...props}>{children}</button>;
}
