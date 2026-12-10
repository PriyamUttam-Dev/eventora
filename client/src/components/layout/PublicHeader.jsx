import { useState } from 'react';
import { Logo } from './Logo';
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton,
} from '../aceternity/resizable-navbar';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { link: '/#features', name: 'Features' },
  { link: '/#builder', name: 'Page builder' },
  { link: '/#how', name: 'How it works' },
  { link: '/#events', name: 'Explore events' },
];

/** Aceternity resizable navbar: full width at the top, shrinks into a floating pill on scroll. Fixed, so pages add top padding. */
export function PublicHeader() {
  const { org } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <Navbar>
      <NavBody>
        <Logo className="relative z-20" />
        <NavItems items={LINKS} />
        <div className="relative z-20 flex items-center gap-2">
          {org ? (
            <NavbarButton to="/dashboard" variant="dark">Dashboard</NavbarButton>
          ) : (
            <>
              <NavbarButton to="/login" variant="secondary">Sign in</NavbarButton>
              <NavbarButton to="/signup" variant="dark">Start for free</NavbarButton>
            </>
          )}
        </div>
      </NavBody>

      <MobileNav>
        <MobileNavHeader>
          <Logo />
          <MobileNavToggle isOpen={open} onClick={() => setOpen((o) => !o)} />
        </MobileNavHeader>
        <MobileNavMenu isOpen={open} onClose={() => setOpen(false)}>
          {LINKS.map((item) => (
            <a key={item.link} href={item.link} onClick={() => setOpen(false)} className="w-full px-1 py-1 text-sm font-medium text-neutral-700">
              {item.name}
            </a>
          ))}
          <div className="flex w-full flex-col gap-2 pt-2">
            {org ? (
              <NavbarButton to="/dashboard" variant="dark" className="w-full" onClick={() => setOpen(false)}>Dashboard</NavbarButton>
            ) : (
              <>
                <NavbarButton to="/login" variant="primary" className="w-full" onClick={() => setOpen(false)}>Sign in</NavbarButton>
                <NavbarButton to="/signup" variant="dark" className="w-full" onClick={() => setOpen(false)}>Start for free</NavbarButton>
              </>
            )}
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
