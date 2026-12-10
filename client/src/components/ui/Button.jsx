import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  // Solid, Aceternity-style buttons: black primary with an inset highlight, white secondary with a ring shadow.
  primary: 'bg-neutral-900 text-white shadow-button hover:bg-neutral-800 hover:-translate-y-px',
  dark: 'bg-neutral-900 text-white shadow-button hover:bg-neutral-800',
  accent: 'bg-brand-600 text-white shadow-button hover:bg-brand-700',
  secondary: 'bg-white text-ink shadow-input hover:bg-neutral-50',
  ghost: 'text-ink-soft hover:bg-neutral-100 hover:text-ink',
  soft: 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  'danger-soft': 'bg-rose-50 text-rose-700 hover:bg-rose-100',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-lg',
  icon: 'h-9 w-9 rounded-lg',
};

/** One button for the whole app. Pass `to` for a router link or `href` for an external link. */
export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className, children, to, href, disabled, ...props },
  ref
) {
  const classes = clsx(
    'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[.98]',
    VARIANTS[variant],
    SIZES[size],
    className
  );
  const content = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4 shrink-0" />}
      {children}
      {IconRight && !loading && <IconRight className="h-4 w-4 shrink-0" />}
    </>
  );

  if (to) return <Link ref={ref} to={to} className={classes} {...props}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={classes} target="_blank" rel="noreferrer" {...props}>{content}</a>;
  return (
    <button ref={ref} className={classes} disabled={disabled || loading} type={props.type || 'button'} {...props}>
      {content}
    </button>
  );
});
