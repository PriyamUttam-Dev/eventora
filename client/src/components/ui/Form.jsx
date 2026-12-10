import { forwardRef, useId } from 'react';
import clsx from 'clsx';
import { AlertCircle } from 'lucide-react';
import { InputGlow } from '../aceternity/input';

/** Label + control + hint/error, with ids wired for screen readers. */
export function Field({ label, hint, error, required, children, className, htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600" role="alert">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
}

export const Input = forwardRef(function Input({ label, hint, error, required, className, wrapperClassName, icon: Icon, ...props }, ref) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} className={wrapperClassName} htmlFor={id}>
      <InputGlow error={Boolean(error)}>
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink-faint" />}
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          className={clsx('input', Icon && 'pl-10', error && 'input-error', className)}
          {...props}
        />
      </InputGlow>
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea({ label, hint, error, required, className, wrapperClassName, rows = 4, ...props }, ref) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} className={wrapperClassName} htmlFor={id}>
      <InputGlow error={Boolean(error)}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={clsx('input block h-auto resize-y leading-relaxed', error && 'input-error', className)}
        {...props}
      />
      </InputGlow>
    </Field>
  );
});

export const Select = forwardRef(function Select({ label, hint, error, required, className, wrapperClassName, options = [], placeholder, ...props }, ref) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} className={wrapperClassName} htmlFor={id}>
      <InputGlow error={Boolean(error)}>
      <select ref={ref} id={id} aria-invalid={Boolean(error)} className={clsx('input pr-9', error && 'input-error', className)} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const value = typeof o === 'string' ? o : o.value;
          const text = typeof o === 'string' ? o : o.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
      </InputGlow>
    </Field>
  );
});

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={clsx('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-60')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-neutral-900' : 'bg-neutral-300'
        )}
      >
        <span className={clsx('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
      </button>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-semibold text-ink">{label}</span>}
          {description && <span className="block text-xs text-ink-muted">{description}</span>}
        </span>
      )}
    </label>
  );
}
