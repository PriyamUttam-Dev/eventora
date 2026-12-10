import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { CORE_FIELD_KEYS } from '../utils/constants.js';
import { sanitizeUrls } from '../utils/helpers.js';
import { getRegistrationState } from '../utils/registrationState.js';
import { defaultFormFields, defaultLanding, generateUniqueSlug } from '../services/defaults.js';
import { fillDays, utcDayStart } from './dashboardController.js';

// GET /api/events?status=&search=
export async function listEvents(req, res) {
  const filter = { organization: req.org._id };
  if (req.query.status && ['draft', 'published', 'unpublished', 'cancelled'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const events = await Event.find(filter)
    .sort({ startsAt: -1 })
    .select('name slug status startsAt endsAt banner category mode venue registeredCount maxRegistrations registrationsClosed moderation');
  res.json({ events });
}

// POST /api/events
export async function createEvent(req, res) {
  const data = req.body;
  const slug = await generateUniqueSlug(data.name);

  const event = new Event({
    ...data,
    organization: req.org._id, // always from the session, never from the body
    slug,
    formFields: defaultFormFields(),
  });
  event.landing = defaultLanding(event);
  await event.save();

  res.status(201).json({ event });
}

// GET /api/events/:id
export function getEvent(req, res) {
  res.json({ event: req.event, registrationState: getRegistrationState(req.event) });
}

// PATCH /api/events/:id  — basic details + media
export async function updateEvent(req, res) {
  const event = req.event;
  const { venue, organizer, contact, ...rest } = req.body;
  Object.assign(event, rest);
  if (venue) event.venue = { ...event.venue.toObject?.(), ...venue };
  if (organizer) event.organizer = { ...event.organizer.toObject?.(), ...organizer };
  if (contact) event.contact = { ...event.contact.toObject?.(), ...contact };

  if (event.endsAt <= event.startsAt) throw ApiError.badRequest('End time must be after the start time');
  await event.save();
  res.json({ event });
}

// PUT /api/events/:id/landing — landing page builder
export async function updateLanding(req, res) {
  req.event.landing = sanitizeUrls(req.body);
  await req.event.save();
  res.json({ landing: req.event.landing });
}

// PUT /api/events/:id/form — registration form builder
export async function updateForm(req, res) {
  const incoming = req.body.fields;
  const byKey = new Map(incoming.map((f) => [f.key, f]));

  // Core fields can be relabelled/re-ordered but never deleted; name & email stay required.
  for (const core of defaultFormFields()) {
    if (!byKey.has(core.key)) incoming.unshift(core);
  }
  const fields = incoming.map((f) => {
    if (!CORE_FIELD_KEYS.includes(f.key)) return { ...f, locked: false };
    const core = defaultFormFields().find((c) => c.key === f.key);
    return { ...f, type: core.type, locked: true, required: f.key === 'phone' ? f.required : true };
  });

  req.event.formFields = fields;
  await req.event.save();
  res.json({ formFields: req.event.formFields });
}

// PUT /api/events/:id/tickets — ticket categories + capacity + registration window
export async function updateTickets(req, res) {
  const event = req.event;
  const { tickets, maxRegistrations, registrationOpensAt, registrationClosesAt } = req.body;

  if (maxRegistrations < event.registeredCount) {
    throw ApiError.badRequest(`Capacity cannot be lower than the ${event.registeredCount} people already registered`);
  }

  const existing = new Map(event.tickets.map((t) => [String(t._id), t]));
  const next = tickets.map((t) => {
    const prev = t._id && existing.get(t._id);
    const sold = prev ? prev.sold : 0;
    if (t.quantity < sold) throw ApiError.badRequest(`"${t.name}" already has ${sold} registrations; quantity cannot be lower`);
    return { ...(prev && { _id: prev._id }), name: t.name, description: t.description, quantity: t.quantity, isActive: t.isActive, sold };
  });

  // A category that already has registrations cannot be deleted (it would orphan them) — deactivate it instead.
  const keptIds = new Set(next.filter((t) => t._id).map((t) => String(t._id)));
  for (const t of event.tickets) {
    if (!keptIds.has(String(t._id)) && t.sold > 0) {
      throw ApiError.badRequest(`"${t.name}" has registrations and cannot be removed. Turn it off instead.`);
    }
  }

  event.tickets = next;
  event.maxRegistrations = maxRegistrations;
  event.registrationOpensAt = registrationOpensAt;
  event.registrationClosesAt = registrationClosesAt;
  await event.save();
  res.json({ event });
}

// PATCH /api/events/:id/slug
export async function updateSlug(req, res) {
  const taken = await Event.exists({ slug: req.body.slug, _id: { $ne: req.event._id } });
  if (taken) throw ApiError.conflict('That URL is already taken', { slug: 'Already taken' });
  req.event.slug = req.body.slug;
  await req.event.save();
  res.json({ event: req.event });
}

// POST /api/events/:id/status  { action }
export async function changeStatus(req, res) {
  const event = req.event;
  const { action } = req.body;

  if (event.status === 'cancelled' && action !== 'cancel') {
    throw ApiError.badRequest('This event is cancelled. Create a new event instead.');
  }

  switch (action) {
    case 'publish':
      if (event.moderation.takenDown) throw ApiError.forbidden('This event was taken down by the platform admin.');
      if (!event.tickets.some((t) => t.isActive)) throw ApiError.badRequest('Add at least one active ticket category before publishing.');
      event.status = 'published';
      event.publishedAt = event.publishedAt || new Date();
      break;
    case 'unpublish':
      event.status = 'unpublished';
      break;
    case 'close':
      event.registrationsClosed = true;
      break;
    case 'reopen':
      event.registrationsClosed = false;
      break;
    case 'cancel':
      event.status = 'cancelled';
      event.registrationsClosed = true;
      break;
    default:
      throw ApiError.badRequest('Unknown action');
  }

  await event.save();
  res.json({ event, registrationState: getRegistrationState(event) });
}

// DELETE /api/events/:id — removes the event and all of its registrations
export async function deleteEvent(req, res) {
  await Registration.deleteMany({ event: req.event._id, organization: req.org._id });
  await req.event.deleteOne();
  res.json({ message: 'Event deleted' });
}

// GET /api/events/:id/stats
export async function getStats(req, res) {
  const event = req.event;
  // At least 14 days, at most 60, starting from when the event was created.
  const ageDays = Math.ceil((Date.now() - event.createdAt.getTime()) / 86400000);
  const days = Math.min(60, Math.max(14, ageDays + 1));
  const from = utcDayStart(days - 1);

  const trend = await Registration.aggregate([
    { $match: { event: event._id, createdAt: { $gte: from } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    totalRegistrations: event.registeredCount,
    capacity: event.maxRegistrations,
    seatsRemaining: Math.max(0, event.maxRegistrations - event.registeredCount),
    views: event.views,
    perTicket: event.tickets.map((t) => ({
      _id: t._id,
      name: t.name,
      sold: t.sold,
      quantity: t.quantity,
      remaining: Math.max(0, t.quantity - t.sold),
      isActive: t.isActive,
    })),
    trend: fillDays(trend, from, days),
    registrationState: getRegistrationState(event),
  });
}
