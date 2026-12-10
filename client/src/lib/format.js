import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const fmtDate = (d) => (d ? dayjs(d).format('ddd, D MMM YYYY') : '—');
export const fmtShortDate = (d) => (d ? dayjs(d).format('D MMM') : '—');
export const fmtTime = (d) => (d ? dayjs(d).format('h:mm A') : '');
export const fmtDateTime = (d) => (d ? dayjs(d).format('D MMM YYYY, h:mm A') : '—');
export const fromNow = (d) => (d ? dayjs(d).fromNow() : '');

export function fmtRange(start, end) {
  if (!start) return '';
  const s = dayjs(start);
  const e = dayjs(end);
  if (s.isSame(e, 'day')) return `${s.format('ddd, D MMM YYYY')} · ${s.format('h:mm A')} – ${e.format('h:mm A')}`;
  return `${s.format('D MMM, h:mm A')} – ${e.format('D MMM YYYY, h:mm A')}`;
}

/** "2027-01-14" + "09:30" → ISO string in the organizer's local timezone. */
export function combineDateTime(date, time) {
  if (!date) return '';
  return dayjs(`${date}T${time || '00:00'}`).toISOString();
}

/** ISO string → { date: "2027-01-14", time: "09:30" } for <input type=date/time>. */
export function splitDateTime(iso) {
  if (!iso) return { date: '', time: '' };
  const d = dayjs(iso);
  return { date: d.format('YYYY-MM-DD'), time: d.format('HH:mm') };
}

export const toDateTimeLocal = (iso) => (iso ? dayjs(iso).format('YYYY-MM-DDTHH:mm') : '');
export const fromDateTimeLocal = (v) => (v ? dayjs(v).toISOString() : null);

export const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact' }).format(n || 0);
