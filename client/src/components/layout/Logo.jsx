import { Link } from 'react-router-dom';
import clsx from 'clsx';

export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="eventora-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2F6BFF" />
          <stop offset="1" stopColor="#7C5CFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#eventora-g)" />
      <path d="M20 22h24M20 32h18M20 42h24" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="47" cy="32" r="4" fill="#FFB020" />
    </svg>
  );
}

export function Logo({ to = '/', light = false, className }) {
  return (
    <Link to={to} className={clsx('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className={clsx('text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-ink')}>
        Eventora
      </span>
    </Link>
  );
}
