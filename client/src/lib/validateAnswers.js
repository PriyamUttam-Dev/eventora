/**
 * Validates a participant's answers against the organizer's form definition.
 * CLIENT COPY of server/src/utils/validateAnswers.js — keep both in sync. It gives instant
 * feedback; the server copy is the one that actually protects the data.
 *
 * Returns { values, errors }. Keys that are not part of the form are dropped,
 * so a visitor cannot inject extra fields into the database.
 */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

const DEFAULT_MAX = { text: 200, textarea: 2000 };

export function validateAnswers(fields, input = {}, files = {}) {
  const values = {};
  const errors = {};

  for (const field of fields) {
    const { key, label, type, required } = field;
    const rules = field.validation || {};
    const raw = input[key];

    if (type === 'file') {
      const file = files[key];
      if (!file && required) errors[key] = `${label} is required`;
      if (file) values[key] = { name: file.originalname, url: `/uploads/${file.filename}`, size: file.size };
      continue;
    }

    if (type === 'checkbox') {
      const list = (Array.isArray(raw) ? raw : raw == null || raw === '' ? [] : [raw]).map(String);
      if (required && list.length === 0) errors[key] = `Select at least one option for ${label}`;
      else if (list.some((v) => !field.options.includes(v))) errors[key] = `Invalid option for ${label}`;
      else if (list.length) values[key] = list;
      continue;
    }

    const str = raw == null ? '' : String(raw).trim();
    if (!str) {
      if (required) errors[key] = `${label} is required`;
      continue;
    }

    switch (type) {
      case 'email':
        if (!EMAIL_RE.test(str) || str.length > 254) errors[key] = 'Enter a valid email address';
        else values[key] = str.toLowerCase();
        break;
      case 'phone': {
        const digits = str.replace(/\D/g, '').length;
        if (!PHONE_RE.test(str) || digits < 7 || digits > 15) errors[key] = 'Enter a valid phone number';
        else values[key] = str;
        break;
      }
      case 'number': {
        const n = Number(str);
        if (!Number.isFinite(n)) errors[key] = `${label} must be a number`;
        else if (rules.min != null && n < rules.min) errors[key] = `${label} must be at least ${rules.min}`;
        else if (rules.max != null && n > rules.max) errors[key] = `${label} must be at most ${rules.max}`;
        else values[key] = n;
        break;
      }
      case 'select':
      case 'radio':
        if (!field.options.includes(str)) errors[key] = `Choose a valid option for ${label}`;
        else values[key] = str;
        break;
      case 'date':
        if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(Date.parse(str))) errors[key] = 'Enter a valid date';
        else values[key] = str;
        break;
      default: {
        // text / textarea
        const max = rules.maxLength ?? DEFAULT_MAX[type] ?? 200;
        if (rules.minLength != null && str.length < rules.minLength)
          errors[key] = `${label} must be at least ${rules.minLength} characters`;
        else if (str.length > max) errors[key] = `${label} must be at most ${max} characters`;
        else values[key] = str;
      }
    }
  }

  return { values, errors };
}
