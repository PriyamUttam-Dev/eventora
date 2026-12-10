import clsx from 'clsx';
import { motion } from 'motion/react';
import { Globe, MapPin, MonitorSmartphone, Plus, Trash2 } from 'lucide-react';
import { Button, ImageUpload, Input, Select, Textarea, Toggle } from './ui';
import { EVENT_CATEGORIES, EVENT_MODES } from '../lib/constants';
import { combineDateTime, fromDateTimeLocal, splitDateTime, toDateTimeLocal } from '../lib/format';
import { EMAIL_RE, PHONE_RE } from '../lib/validateAnswers';

/* ------------------------------------------------------------------ */
/*  Form state helpers (shared by Create wizard, Details and Tickets)  */
/* ------------------------------------------------------------------ */

export const emptyEventForm = (org) => ({
  name: '', tagline: '', description: '', category: 'Conference',
  date: '', startTime: '10:00', endDate: '', endTime: '17:00',
  mode: 'offline', venue: { name: '', address: '', city: '', mapLink: '' }, onlineUrl: '',
  organizer: { name: org?.name || '', email: org?.email || '', phone: org?.phone || '' },
  contact: { email: org?.email || '', phone: org?.phone || '', website: org?.website || '' },
  banner: '', logo: org?.logo || '', gallery: [], promoVideoUrl: '',
  tickets: [{ name: 'General', description: '', quantity: 100, isActive: true }],
  maxRegistrations: 100, registrationOpensAt: '', registrationClosesAt: '',
});

export function eventToForm(e) {
  const s = splitDateTime(e.startsAt);
  const end = splitDateTime(e.endsAt);
  return {
    name: e.name, tagline: e.tagline || '', description: e.description, category: e.category,
    date: s.date, startTime: s.time, endDate: end.date, endTime: end.time,
    mode: e.mode, venue: { name: '', address: '', city: '', mapLink: '', ...e.venue }, onlineUrl: e.onlineUrl || '',
    organizer: { name: '', email: '', phone: '', ...e.organizer }, contact: { email: '', phone: '', website: '', ...e.contact },
    banner: e.banner || '', logo: e.logo || '', gallery: e.gallery || [], promoVideoUrl: e.promoVideoUrl || '',
    tickets: e.tickets.map((t) => ({ _id: t._id, name: t.name, description: t.description || '', quantity: t.quantity, isActive: t.isActive, sold: t.sold })),
    maxRegistrations: e.maxRegistrations,
    registrationOpensAt: toDateTimeLocal(e.registrationOpensAt), registrationClosesAt: toDateTimeLocal(e.registrationClosesAt),
  };
}

export function detailsPayload(f) {
  return {
    name: f.name, tagline: f.tagline, description: f.description, category: f.category,
    startsAt: combineDateTime(f.date, f.startTime), endsAt: combineDateTime(f.endDate || f.date, f.endTime),
    mode: f.mode, venue: f.venue, onlineUrl: f.onlineUrl, organizer: f.organizer, contact: f.contact,
    banner: f.banner, logo: f.logo, gallery: f.gallery, promoVideoUrl: f.promoVideoUrl,
  };
}

export function ticketsPayload(f) {
  return {
    tickets: f.tickets.map(({ sold, ...t }) => ({ ...t, quantity: Number(t.quantity) })),
    maxRegistrations: Number(f.maxRegistrations),
    registrationOpensAt: fromDateTimeLocal(f.registrationOpensAt),
    registrationClosesAt: fromDateTimeLocal(f.registrationClosesAt),
  };
}

const isUrl = (v) => !v || /^https?:\/\//i.test(v);

/** Client-side validation per wizard step. Returns { 'path.to.field': message }. */
export function validateStep(step, f) {
  const e = {};
  if (step === 'basics') {
    if (f.name.trim().length < 3) e.name = 'Give your event a name (3+ characters)';
    if (f.description.trim().length < 10) e.description = 'Describe the event in at least 10 characters';
  }
  if (step === 'schedule') {
    if (!f.date) e.date = 'Pick a date';
    if (!f.startTime) e.startTime = 'Pick a start time';
    if (!f.endTime) e.endTime = 'Pick an end time';
    const s = combineDateTime(f.date, f.startTime);
    const en = combineDateTime(f.endDate || f.date, f.endTime);
    if (f.date && f.endTime && new Date(en) <= new Date(s)) e.endTime = 'End must be after the start';
    if (f.mode !== 'online' && !f.venue.name.trim() && !f.venue.address.trim()) e['venue.name'] = 'Add the venue name or address';
    if (!isUrl(f.onlineUrl)) e.onlineUrl = 'Must start with https://';
    if (!isUrl(f.venue.mapLink)) e['venue.mapLink'] = 'Must start with https://';
  }
  if (step === 'organizer') {
    if (!f.organizer.name.trim()) e['organizer.name'] = 'Organizer name is required';
    if (!EMAIL_RE.test(f.organizer.email)) e['organizer.email'] = 'Enter a valid email';
    if (f.organizer.phone && !PHONE_RE.test(f.organizer.phone)) e['organizer.phone'] = 'Enter a valid phone number';
    if (f.contact.email && !EMAIL_RE.test(f.contact.email)) e['contact.email'] = 'Enter a valid email';
    if (f.contact.phone && !PHONE_RE.test(f.contact.phone)) e['contact.phone'] = 'Enter a valid phone number';
    if (!isUrl(f.contact.website)) e['contact.website'] = 'Must start with https://';
  }
  if (step === 'media') {
    if (!isUrl(f.promoVideoUrl)) e.promoVideoUrl = 'Must start with https://';
  }
  if (step === 'tickets') {
    if (!f.tickets.length) e.tickets = 'Add at least one ticket category';
    const names = new Set();
    f.tickets.forEach((t, i) => {
      if (!t.name.trim()) e[`tickets.${i}.name`] = 'Name required';
      if (names.has(t.name.trim().toLowerCase())) e[`tickets.${i}.name`] = 'Duplicate name';
      names.add(t.name.trim().toLowerCase());
      if (!(Number(t.quantity) >= 1)) e[`tickets.${i}.quantity`] = 'At least 1';
      if (t.sold && Number(t.quantity) < t.sold) e[`tickets.${i}.quantity`] = `${t.sold} already registered`;
    });
    if (!(Number(f.maxRegistrations) >= 1)) e.maxRegistrations = 'Capacity must be at least 1';
    if (f.registrationOpensAt && f.registrationClosesAt && new Date(f.registrationClosesAt) <= new Date(f.registrationOpensAt))
      e.registrationClosesAt = 'Must be after the opening time';
  }
  return e;
}

/* ------------------------------------------------------------------ */
/*                              Steps                                  */
/* ------------------------------------------------------------------ */

export function BasicsStep({ form, set, errors }) {
  return (
    <div className="space-y-5">
      <Input label="Event name" required value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="TechFest 2027" maxLength={120} />
      <Input label="Tagline" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} hint="One line shown under the title on your page" placeholder="Two days of AI, cloud and product engineering" maxLength={160} />
      <Select label="Category" required value={form.category} onChange={(e) => set('category', e.target.value)} options={EVENT_CATEGORIES} />
      <Textarea label="Description" required rows={6} value={form.description} onChange={(e) => set('description', e.target.value)} error={errors.description} hint={`${form.description.length}/5000`} maxLength={5000} placeholder="What is the event about? Who should attend? What will they get out of it?" />
    </div>
  );
}

const MODE_ICONS = { offline: MapPin, online: Globe, hybrid: MonitorSmartphone };

export function ScheduleStep({ form, set, errors }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Date" required type="date" value={form.date} onChange={(e) => { set('date', e.target.value); if (!form.endDate || form.endDate < e.target.value) set('endDate', e.target.value); }} error={errors.date} />
        <Input label="Ends on" type="date" value={form.endDate} min={form.date} onChange={(e) => set('endDate', e.target.value)} hint="Same day for single-day events" />
        <Input label="Start time" required type="time" value={form.startTime} onChange={(e) => set('startTime', e.target.value)} error={errors.startTime} />
        <Input label="End time" required type="time" value={form.endTime} onChange={(e) => set('endTime', e.target.value)} error={errors.endTime} />
      </div>

      <div>
        <span className="label">Format</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {EVENT_MODES.map((m) => {
            const Icon = MODE_ICONS[m.value];
            const active = form.mode === m.value;
            return (
              <motion.button key={m.value} type="button" whileTap={{ scale: 0.98 }} onClick={() => set('mode', m.value)} className={clsx('rounded-xl border-2 p-4 text-left transition', active ? 'border-brand-500 bg-brand-50/60' : 'border-neutral-200 hover:border-neutral-300')}>
                <Icon className={clsx('h-5 w-5', active ? 'text-brand-600' : 'text-ink-muted')} />
                <p className="mt-2 text-sm font-bold text-ink">{m.label}</p>
                <p className="text-xs text-ink-muted">{m.hint}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {form.mode !== 'online' && (
        <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 sm:grid-cols-2">
          <Input label="Venue name" required value={form.venue.name} onChange={(e) => set('venue.name', e.target.value)} error={errors['venue.name']} placeholder="Bangalore International Exhibition Centre" />
          <Input label="City" value={form.venue.city} onChange={(e) => set('venue.city', e.target.value)} placeholder="Bengaluru" />
          <Input wrapperClassName="sm:col-span-2" label="Address" value={form.venue.address} onChange={(e) => set('venue.address', e.target.value)} placeholder="Street, area, PIN" />
          <Input wrapperClassName="sm:col-span-2" label="Google Maps link" value={form.venue.mapLink} onChange={(e) => set('venue.mapLink', e.target.value)} error={errors['venue.mapLink']} placeholder="https://maps.google.com/…" />
        </div>
      )}
      {form.mode !== 'offline' && (
        <Input label="Online meeting link" value={form.onlineUrl} onChange={(e) => set('onlineUrl', e.target.value)} error={errors.onlineUrl} placeholder="https://meet.google.com/…" hint="Private: not shown on the public page" />
      )}
    </div>
  );
}

export function OrganizerStep({ form, set, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">Organizer</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input wrapperClassName="sm:col-span-2" label="Organizer name" required value={form.organizer.name} onChange={(e) => set('organizer.name', e.target.value)} error={errors['organizer.name']} />
          <Input label="Organizer email" required type="email" value={form.organizer.email} onChange={(e) => set('organizer.email', e.target.value)} error={errors['organizer.email']} />
          <Input label="Organizer phone" type="tel" value={form.organizer.phone} onChange={(e) => set('organizer.phone', e.target.value)} error={errors['organizer.phone']} />
        </div>
      </div>
      <div>
        <h3 className="mb-1 text-sm font-bold text-ink">Public contact information</h3>
        <p className="mb-3 text-xs text-ink-muted">Shown to attendees in the Contact section.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Contact email" type="email" value={form.contact.email} onChange={(e) => set('contact.email', e.target.value)} error={errors['contact.email']} />
          <Input label="Contact phone" type="tel" value={form.contact.phone} onChange={(e) => set('contact.phone', e.target.value)} error={errors['contact.phone']} />
          <Input wrapperClassName="sm:col-span-2" label="Website" value={form.contact.website} onChange={(e) => set('contact.website', e.target.value)} error={errors['contact.website']} placeholder="https://" />
        </div>
      </div>
    </div>
  );
}

export function MediaStep({ form, set, errors }) {
  return (
    <div className="space-y-6">
      <ImageUpload label="Event banner" value={form.banner} onChange={(v) => set('banner', v)} hint="Wide image, at least 1600×700 recommended" />
      <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start">
        <div>
          <span className="label">Event logo</span>
          <ImageUpload compact value={form.logo} onChange={(v) => set('logo', v)} />
        </div>
        <Input label="Promo video (YouTube / Vimeo)" value={form.promoVideoUrl} onChange={(e) => set('promoVideoUrl', e.target.value)} error={errors.promoVideoUrl} placeholder="https://www.youtube.com/watch?v=…" hint="Embedded in the About section" />
      </div>
      <div>
        <span className="label">Gallery images</span>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {form.gallery.map((g, i) => (
            <ImageUpload key={`${g}-${i}`} aspect="aspect-square" hideMeta value={g} onChange={(v) => set('gallery', v ? form.gallery.map((x, k) => (k === i ? v : x)) : form.gallery.filter((_, k) => k !== i))} />
          ))}
          {form.gallery.length < 12 && (
            <ImageUpload aspect="aspect-square" hideMeta value="" onChange={(v) => v && set('gallery', [...form.gallery, v])} />
          )}
        </div>
      </div>
    </div>
  );
}

export function TicketsStep({ form, set, errors }) {
  const total = form.tickets.reduce((s, t) => s + (Number(t.quantity) || 0), 0);
  const update = (i, patch) => set('tickets', form.tickets.map((t, k) => (k === i ? { ...t, ...patch } : t)));

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {form.tickets.map((t, i) => (
          <motion.div key={t._id || i} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx('rounded-2xl border bg-white p-4', t.isActive === false ? 'border-dashed border-neutral-300 opacity-70' : 'border-neutral-200')}>
            <div className="grid gap-3 sm:grid-cols-[1.2fr_0.6fr_auto] sm:items-start">
              <Input label="Category name" value={t.name} onChange={(e) => update(i, { name: e.target.value })} error={errors[`tickets.${i}.name`]} placeholder="Student Pass" maxLength={60} />
              <Input label="Seats" type="number" min={t.sold || 1} value={t.quantity} onChange={(e) => update(i, { quantity: e.target.value })} error={errors[`tickets.${i}.quantity`]} />
              <div className="flex items-end gap-2 sm:pt-7">
                {t.sold > 0 ? (
                  <Toggle checked={t.isActive !== false} onChange={(v) => update(i, { isActive: v })} label="On sale" />
                ) : (
                  <Button variant="danger-soft" size="icon" onClick={() => set('tickets', form.tickets.filter((_, k) => k !== i))} disabled={form.tickets.length === 1} aria-label="Remove ticket">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            <Input wrapperClassName="mt-3" placeholder="Short description (optional) — e.g. Valid college ID required" value={t.description} onChange={(e) => update(i, { description: e.target.value })} maxLength={300} />
            {t.sold > 0 && <p className="mt-2 text-xs font-semibold text-brand-600">{t.sold} registered · {Math.max(0, t.quantity - t.sold)} left</p>}
          </motion.div>
        ))}
        {errors.tickets && <p className="text-xs font-semibold text-rose-600">{errors.tickets}</p>}
        {form.tickets.length < 10 && (
          <Button variant="soft" icon={Plus} onClick={() => set('tickets', [...form.tickets, { name: '', description: '', quantity: 50, isActive: true }])}>
            Add ticket category
          </Button>
        )}
      </div>

      <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 sm:grid-cols-3">
        <Input
          label="Max registrations (event)"
          type="number"
          min={1}
          value={form.maxRegistrations}
          onChange={(e) => set('maxRegistrations', e.target.value)}
          error={errors.maxRegistrations}
          hint={`Categories add up to ${total}`}
        />
        <Input label="Registration opens" type="datetime-local" value={form.registrationOpensAt} onChange={(e) => set('registrationOpensAt', e.target.value)} hint="Empty = open immediately" />
        <Input label="Registration closes" type="datetime-local" value={form.registrationClosesAt} onChange={(e) => set('registrationClosesAt', e.target.value)} error={errors.registrationClosesAt} hint="Empty = until the event starts… or ends" />
      </div>
    </div>
  );
}

/** Small helper: set('venue.name', v) updates nested state immutably. */
export function setPath(obj, path, value) {
  const [head, ...rest] = path.split('.');
  if (!rest.length) return { ...obj, [head]: value };
  return { ...obj, [head]: setPath(obj[head] || {}, rest.join('.'), value) };
}
