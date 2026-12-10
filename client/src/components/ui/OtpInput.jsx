import { useRef } from 'react';
import clsx from 'clsx';

/**
 * Six single-digit boxes for an emailed code. Typing moves forward, Backspace moves back,
 * and pasting "123456" (or "123 456") anywhere fills every box. `value` is a string of up to 6 digits.
 */
export function OtpInput({ value, onChange, onComplete, error, disabled, autoFocus = true }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const setAt = (i, d) => {
    const next = digits.slice();
    next[i] = d;
    const joined = next.join('').slice(0, 6);
    onChange(joined);
    if (joined.length === 6 && !next.includes('')) onComplete?.(joined);
  };

  const fill = (text, from = 0) => {
    const clean = text.replace(/\D/g, '').slice(0, 6 - from);
    if (!clean) return;
    const next = digits.slice();
    clean.split('').forEach((d, k) => (next[from + k] = d));
    const joined = next.join('');
    onChange(joined);
    refs.current[Math.min(from + clean.length, 5)]?.focus();
    if (joined.length === 6) onComplete?.(joined);
  };

  return (
    <div>
      <div className="flex justify-between gap-2" role="group" aria-label="6-digit code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1}`}
            maxLength={6}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '');
              if (v.length > 1) return fill(v, i); // autofill or fast typing
              setAt(i, v);
              if (v && i < 5) refs.current[i + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
              if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
              if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              fill(e.clipboardData.getData('text'), 0);
            }}
            className={clsx(
              'h-12 w-full min-w-0 rounded-md bg-neutral-50 text-center font-mono text-xl font-semibold text-neutral-900 shadow-input outline-none transition focus:ring-2 focus:ring-neutral-400 disabled:opacity-60 sm:h-14',
              error && 'ring-2 ring-rose-400'
            )}
          />
        ))}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
