import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const COLS = [
  { title: 'Product', links: [['Features', '/#features'], ['Page builder', '/#builder'], ['Explore events', '/#events']] },
  { title: 'Organizers', links: [['Create an account', '/signup'], ['Sign in', '/login'], ['Dashboard', '/dashboard']] },
  { title: 'Platform', links: [['Admin console', '/admin/login'], ['Status', '/api/health']] },
];

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
            Everything you need to launch an event: a stunning page, a smart registration form and a live dashboard.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-bold text-ink">{c.title}</h4>
            <ul className="mt-3 space-y-2">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  {href.startsWith('/api') || href.includes('#') ? (
                    <a href={href} className="text-sm text-ink-muted transition hover:text-brand-600">{label}</a>
                  ) : (
                    <Link to={href} className="text-sm text-ink-muted transition hover:text-brand-600">{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-neutral-100">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-faint sm:flex-row">
          <span>© {new Date().getFullYear()} Eventora. Built with the MERN stack.</span>
          <span>Made for organizers who care about the details.</span>
        </div>
      </div>
    </footer>
  );
}
