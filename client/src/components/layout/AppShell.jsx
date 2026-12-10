import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { CalendarDays, ExternalLink, LayoutDashboard, LogOut, Plus, Settings } from 'lucide-react';
import { Logo, LogoMark } from './Logo';
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from '../aceternity/sidebar';
import { useAuth } from '../../context/AuthContext';
import { assetUrl } from '../../lib/api';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { href: '/dashboard/events', label: 'Events', icon: CalendarDays },
  { href: '/dashboard/events/new', label: 'Create event', icon: Plus, end: true },
  { href: '/dashboard/profile', label: 'Organization', icon: Settings },
];

export function OrgAvatar({ org, className = 'h-9 w-9' }) {
  if (org?.logo) return <img src={assetUrl(org.logo)} alt="" className={clsx(className, 'shrink-0 rounded-lg object-cover ring-1 ring-neutral-200')} />;
  const initials = (org?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span className={clsx(className, 'flex shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-xs font-bold text-white')}>
      {initials}
    </span>
  );
}

/** Logo that shows the full wordmark when the sidebar is open and just the mark when collapsed. */
function SidebarLogo() {
  const { open } = useSidebar();
  return (
    <Link to="/dashboard" className="flex h-9 items-center gap-2.5 px-1.5">
      <LogoMark className="h-7 w-7 shrink-0" />
      <motion.span animate={{ opacity: open ? 1 : 0 }} className={clsx('whitespace-pre text-[17px] font-bold tracking-tight text-ink', !open && 'md:hidden')}>
        Eventora
      </motion.span>
    </Link>
  );
}

function SidebarFooter({ onNavigate }) {
  const { org, logout } = useAuth();
  const { open, animate } = useSidebar();
  const navigate = useNavigate();
  const expanded = !animate || open;

  return (
    <div className="space-y-1 border-t border-neutral-200 pt-3">
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="group/sidebar flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
      >
        <ExternalLink className="h-[18px] w-[18px] shrink-0" />
        <motion.span animate={{ opacity: expanded ? 1 : 0, display: expanded ? 'inline-block' : 'none' }} className="whitespace-pre font-medium">
          Public site
        </motion.span>
      </a>
      <div className="flex items-center gap-3 rounded-lg px-1.5 py-1.5">
        <OrgAvatar org={org} className="h-8 w-8" />
        <motion.div
          initial={false}
          animate={{ opacity: expanded ? 1 : 0 }}
          className={clsx('min-w-0 flex-1 items-center gap-2', expanded ? 'flex' : 'hidden')}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{org?.name}</p>
            <p className="truncate text-xs text-ink-muted">{org?.email}</p>
          </div>
          <button
            onClick={async () => {
              onNavigate?.();
              await logout();
              navigate('/login');
            }}
            className="rounded-md p-1.5 text-ink-muted transition hover:bg-white hover:text-rose-600"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

/** Sidebar layout for every logged-in organizer screen (Aceternity sidebar: collapsed rail, expands on hover). */
export function AppShell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const close = () => setOpen(false);

  // Close the mobile menu after navigating.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas md:flex-row">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-6 md:sticky md:top-0 md:h-screen" mobileHeader={<Logo to="/dashboard" />}>
          <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
            <SidebarLogo />
            <nav className="mt-8 flex flex-col gap-1">
              {NAV.map((link) => (
                <SidebarLink key={link.href} link={link} end={link.end} onClick={close} />
              ))}
            </nav>
          </div>
          <SidebarFooter onNavigate={close} />
        </SidebarBody>
      </Sidebar>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </motion.div>
  );
}
