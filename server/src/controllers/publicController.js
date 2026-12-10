import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { Organization } from '../models/Organization.js';
import { ApiError } from '../utils/ApiError.js';
import { getRegistrationState, ticketRemaining } from '../utils/registrationState.js';
import { validateAnswers } from '../utils/validateAnswers.js';
import { createRegistration } from '../services/registrationService.js';
import { sendRegistrationEmail } from '../services/mailer.js';
import { qrDataUrl, streamTicketPdf, qrBuffer } from '../services/ticket.js';

// Only these statuses have a public page. Drafts and unpublished events 404.
const VISIBLE = { status: { $in: ['published', 'cancelled'] }, 'moderation.takenDown': { $ne: true } };

/** Strips internal fields (reports, moderation, counters) before sending to the public. */
function toPublicEvent(event, org) {
  const e = event.toObject();
  return {
    _id: e._id,
    slug: e.slug,
    name: e.name,
    tagline: e.tagline,
    description: e.description,
    category: e.category,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    mode: e.mode,
    venue: e.venue,
    onlineUrl: '', // shared with participants by email, not shown publicly
    organizer: e.organizer,
    contact: e.contact,
    banner: e.banner,
    logo: e.logo,
    gallery: e.gallery,
    promoVideoUrl: e.promoVideoUrl,
    status: e.status,
    landing: e.landing,
    formFields: e.formFields,
    maxRegistrations: e.maxRegistrations,
    registeredCount: e.registeredCount,
    tickets: e.tickets
      .filter((t) => t.isActive)
      .map((t) => ({ _id: t._id, name: t.name, description: t.description, quantity: t.quantity, remaining: ticketRemaining(e, t) })),
    organization: org ? { name: org.name, logo: org.logo, website: org.website } : null,
  };
}

// GET /api/public/events — published upcoming events for the explore page
export async function listPublicEvents(_req, res) {
  const events = await Event.find({ ...VISIBLE, status: 'published', endsAt: { $gte: new Date() } })
    .sort({ startsAt: 1 })
    .limit(12)
    .select('name slug tagline startsAt banner category mode venue.city registeredCount maxRegistrations')
    .populate('organization', 'name logo');
  res.json({ events });
}

// GET /api/public/events/:slug
export async function getPublicEvent(req, res) {
  const event = await Event.findOne({ slug: req.params.slug, ...VISIBLE });
  if (!event) throw ApiError.notFound('This event does not exist or is no longer available.');

  const org = await Organization.findById(event.organization).select('name logo website isActive');
  if (!org?.isActive) throw ApiError.notFound('This event is no longer available.');

  // Fire-and-forget view counter; not awaited so it never slows the page.
  Event.updateOne({ _id: event._id }, { $inc: { views: 1 } }).catch(() => {});

  res.json({ event: toPublicEvent(event, org), registrationState: getRegistrationState(event) });
}

// POST /api/public/events/:slug/register  (multipart, because forms may contain file fields)
export async function registerForEvent(req, res) {
  const event = await Event.findOne({ slug: req.params.slug, ...VISIBLE });
  if (!event) throw ApiError.notFound('Event not found');

  const org = await Organization.findById(event.organization).select('name isActive');
  if (!org?.isActive) throw ApiError.notFound('Event not found');

  const state = getRegistrationState(event);
  if (!state.open) throw ApiError.badRequest(state.message, { _state: state.code });

  // multipart sends everything as strings; answers come JSON-encoded in one field.
  let answers = {};
  try {
    answers = typeof req.body.answers === 'string' ? JSON.parse(req.body.answers) : req.body.answers || {};
  } catch {
    throw ApiError.badRequest('Malformed form data');
  }

  const ticket = event.tickets.id(req.body.ticketId);
  if (!ticket || !ticket.isActive) throw ApiError.badRequest('Please choose a ticket category', { ticketId: 'Required' });

  const files = Object.fromEntries((req.files || []).map((f) => [f.fieldname, f]));
  const { values, errors } = validateAnswers(event.formFields, answers, files);
  if (Object.keys(errors).length) throw ApiError.badRequest('Please fix the highlighted fields', errors);

  const registration = await createRegistration({ event, ticket, values });

  // Email after responding fast; status saved for the organizer to see.
  sendRegistrationEmail(registration, event, org.name).then((ok) =>
    Registration.updateOne({ _id: registration._id }, { emailStatus: ok ? 'sent' : 'failed' }).catch(() => {})
  );

  res.status(201).json({ registrationId: registration.registrationId });
}

// GET /api/public/registrations/:registrationId — confirmation page / QR verification
export async function getPublicRegistration(req, res) {
  const reg = await Registration.findOne({ registrationId: req.params.registrationId.toUpperCase() });
  if (!reg) throw ApiError.notFound('Registration not found');
  const event = await Event.findById(reg.event).select('name slug startsAt endsAt mode venue banner landing.theme status');
  if (!event) throw ApiError.notFound('Registration not found');

  res.json({
    registration: {
      registrationId: reg.registrationId,
      fullName: reg.fullName,
      // Partially masked: anyone with the link/QR can see the ticket, so hide most of the email.
      email: reg.email.replace(/^(.{2}).*(@.*)$/, '$1•••$2'),
      ticket: reg.ticket.name,
      status: reg.status,
      createdAt: reg.createdAt,
    },
    event,
    qr: await qrDataUrl(reg.registrationId),
  });
}

// GET /api/public/registrations/:registrationId/ticket.pdf
export async function downloadTicket(req, res) {
  const reg = await Registration.findOne({ registrationId: req.params.registrationId.toUpperCase() });
  if (!reg) throw ApiError.notFound('Registration not found');
  const event = await Event.findById(reg.event);
  if (!event) throw ApiError.notFound('Registration not found');
  await streamTicketPdf(res, reg, event);
}

// GET /api/public/registrations/:registrationId/qr.png — QR image used by confirmation emails
export async function ticketQr(req, res) {
  const reg = await Registration.exists({ registrationId: req.params.registrationId.toUpperCase() });
  if (!reg) throw ApiError.notFound('Registration not found');
  res.set('Cache-Control', 'public, max-age=86400').type('png').send(await qrBuffer(req.params.registrationId.toUpperCase()));
}

// POST /api/public/events/:slug/report
export async function reportEvent(req, res) {
  const result = await Event.updateOne(
    { slug: req.params.slug, ...VISIBLE },
    { $push: { reports: { $each: [{ reason: req.body.reason }], $slice: -50 } } }
  );
  if (!result.matchedCount) throw ApiError.notFound('Event not found');
  res.status(201).json({ message: 'Thanks, our team will review this event.' });
}
