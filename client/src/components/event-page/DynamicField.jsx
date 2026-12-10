import { AlertCircle, Paperclip } from 'lucide-react';

const inputStyle = {
  background: 'var(--ev-surface)',
  border: '1px solid var(--ev-border)',
  borderRadius: 'var(--ev-radius-sm)',
  color: 'var(--ev-text)',
};

const base = 'w-full px-4 py-3 text-[15px] outline-none transition focus:ring-4 placeholder:opacity-50';

/** Renders ONE organizer-defined form field, whatever its type. */
export function DynamicField({ field, value, onChange, error, disabled }) {
  const id = `f-${field.key}`;
  const styled = { ...inputStyle, ...(error && { borderColor: '#F43F5E' }), '--tw-ring-color': 'var(--ev-primary-soft)' };
  const common = { id, name: field.key, disabled, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-err` : undefined };

  let control;
  switch (field.type) {
    case 'textarea':
      control = <textarea {...common} rows={4} className={base} style={styled} placeholder={field.placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'select':
      control = (
        <select {...common} className={base} style={styled} value={value || ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select an option</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case 'radio':
      control = (
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
          {field.options.map((o) => (
            <label key={o} className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium transition" style={{ ...inputStyle, ...(value === o && { borderColor: 'var(--ev-primary)', background: 'var(--ev-primary-soft)' }) }}>
              <input type="radio" name={field.key} value={o} checked={value === o} disabled={disabled} onChange={() => onChange(o)} style={{ accentColor: 'var(--ev-primary)' }} className="h-4 w-4" />
              {o}
            </label>
          ))}
        </div>
      );
      break;
    case 'checkbox': {
      const list = Array.isArray(value) ? value : [];
      control = (
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options.map((o) => {
            const on = list.includes(o);
            return (
              <label key={o} className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium transition" style={{ ...inputStyle, ...(on && { borderColor: 'var(--ev-primary)', background: 'var(--ev-primary-soft)' }) }}>
                <input type="checkbox" checked={on} disabled={disabled} onChange={() => onChange(on ? list.filter((x) => x !== o) : [...list, o])} style={{ accentColor: 'var(--ev-primary)' }} className="h-4 w-4 rounded" />
                {o}
              </label>
            );
          })}
        </div>
      );
      break;
    }
    case 'file':
      control = (
        <label className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm" style={{ ...styled, borderStyle: 'dashed' }}>
          <Paperclip className="h-4 w-4" style={{ color: 'var(--ev-primary)' }} />
          <span className="truncate" style={{ color: value ? 'var(--ev-text)' : 'var(--ev-muted)' }}>{value?.name || 'Choose a file (PDF, DOC, image · max 5 MB)'}</span>
          <input {...common} type="file" hidden accept=".pdf,.doc,.docx,image/*" onChange={(e) => onChange(e.target.files?.[0] || null)} />
        </label>
      );
      break;
    default: {
      const type = { email: 'email', phone: 'tel', number: 'number', date: 'date' }[field.type] || 'text';
      control = (
        <input
          {...common}
          type={type}
          inputMode={field.type === 'phone' ? 'tel' : undefined}
          autoComplete={{ fullName: 'name', email: 'email', phone: 'tel' }[field.key]}
          className={base}
          style={styled}
          placeholder={field.placeholder}
          value={value ?? ''}
          min={field.validation?.min ?? undefined}
          max={field.validation?.max ?? undefined}
          maxLength={field.validation?.maxLength ?? undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {field.label}
        {field.required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {control}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-rose-500" role="alert">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      ) : (
        field.helpText && <p className="mt-1.5 text-xs" style={{ color: 'var(--ev-muted)' }}>{field.helpText}</p>
      )}
    </div>
  );
}
