import slugify from 'slugify';
import { customAlphabet } from 'nanoid';

// No 0/O/1/I so IDs are easy to read out loud at a check-in desk.
const idAlphabet = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

/** e.g. "EVT-7KQ2M9XA" — 32^8 ≈ 1 trillion combinations, unique index guards collisions. */
export function generateRegistrationId() {
  return `EVT-${idAlphabet()}`;
}

export function toSlug(text) {
  return slugify(String(text), { lower: true, strict: true, trim: true }).slice(0, 60) || 'event';
}

/** Escape user input before putting it inside a RegExp (prevents ReDoS / regex injection). */
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SAFE_URL = /^(https?:\/\/|\/uploads\/|mailto:|tel:)/i;
const URL_KEY = /(url|link|logo|photo|image|src|website|banner)$/i;

/**
 * Walks any JSON value and blanks out URL-like fields that are not http(s),
 * /uploads/, mailto: or tel:. This blocks `javascript:` links being stored in the
 * free-form landing-page sections (a stored XSS vector).
 */
export function sanitizeUrls(value, key = '') {
  if (Array.isArray(value)) return value.map((v) => sanitizeUrls(v, key));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = sanitizeUrls(v, k);
    return out;
  }
  if (typeof value === 'string' && URL_KEY.test(key) && value.trim() && !SAFE_URL.test(value.trim())) {
    return '';
  }
  return value;
}

export function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
}
