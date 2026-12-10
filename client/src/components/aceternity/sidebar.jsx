// Adapted from Aceternity UI "Sidebar" (https://ui.aceternity.com/components/sidebar).
// Changes: JSX, lucide icons, react-router NavLink with an active state, Eventora colours.
import { createContext, useContext, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const SidebarContext = createContext(undefined);

export const useSidebar = () => {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error('useSidebar must be used within a Sidebar');
  return ctx;
};

export function Sidebar({ children, open: openProp, setOpen: setOpenProp, animate = true }) {
  const [openState, setOpenState] = useState(false);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;
  return <SidebarContext.Provider value={{ open, setOpen, animate }}>{children}</SidebarContext.Provider>;
}

export function SidebarBody({ mobileHeader, ...props }) {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar header={mobileHeader} {...props} />
    </>
  );
}

export function DesktopSidebar({ className, children, ...props }) {
  const { open, setOpen, animate } = useSidebar();
  return (
    <motion.div
      className={cn(
        'hidden h-full w-[260px] shrink-0 flex-col border-r border-neutral-200 bg-neutral-50 px-3 py-4 md:flex',
        className
      )}
      animate={{ width: animate ? (open ? '260px' : '68px') : '260px' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MobileSidebar({ className, children, header }) {
  const { open, setOpen } = useSidebar();
  return (
    <div className="flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
      {header}
      <button type="button" aria-label="Open menu" onClick={() => setOpen(!open)} className="rounded-md p-1.5 text-neutral-700 hover:bg-neutral-100">
        <Menu className="h-5 w-5" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className={cn('fixed inset-0 z-[100] flex h-full w-full flex-col justify-between bg-white p-6', className)}
          >
            <button
              type="button"
              aria-label="Close menu"
              className="absolute right-5 top-5 z-50 rounded-md p-1.5 text-neutral-700 hover:bg-neutral-100"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SidebarLink({ link, className, end, onClick }) {
  const { open, animate } = useSidebar();
  const Icon = link.icon;
  return (
    <NavLink
      to={link.href}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'group/sidebar flex items-center justify-start gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors',
          isActive ? 'bg-white text-neutral-900 shadow-input' : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
          className
        )
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      <motion.span
        animate={{
          display: animate ? (open ? 'inline-block' : 'none') : 'inline-block',
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="inline-block whitespace-pre font-medium transition duration-150 group-hover/sidebar:translate-x-1"
      >
        {link.label}
      </motion.span>
    </NavLink>
  );
}
