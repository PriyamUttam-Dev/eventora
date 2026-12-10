import { z } from 'zod';
import {
  EVENT_CATEGORIES,
  EVENT_MODES,
  FIELD_TYPES,
  FONTS,
  OPTION_FIELD_TYPES,
  RADII,
  SECTION_TYPES,
  TEMPLATES,
} from '../utils/constants.js';
import { EMAIL_RE, PHONE_RE } from '../utils/validateAnswers.js';

/* ---------- reusable pieces ---------- */
const str = (max) => z.string().trim().max(max);
const email = z.string().trim().toLowerCase().regex(EMAIL_RE, 'Enter a valid email address').max(254);
const optionalEmail = z.union([z.literal(''), email]).optional();
const phone = z.string().trim().regex(PHONE_RE, 'Enter a valid phone number');
const optionalPhone = z.union([z.literal(''), phone]).optional();
const url = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || /^(https?:\/\/|\/uploads\/)/i.test(v), 'Must be an http(s) URL or an uploaded file');
const optionalDate = z.union([z.literal(''), z.null(), z.coerce.date()]).optional().transform((v) => (v ? v : null));
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'Use a hex colour like #2F6BFF');
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters') // bcrypt only reads 72 bytes
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

/* ---------- auth ---------- */
export const signupSchema = z.object({
  name: str(120).min(2, 'Organization name is required'),
  email,
  phone,
  password,
  description: str(1000).optional().default(''),
  website: url.optional().default(''),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

const otpCode = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code');
const emailField = z.string().trim().toLowerCase().email('Enter a valid email address');
export const emailOnlySchema = z.object({ email: emailField });
export const verifyOtpSchema = z.object({ email: emailField, code: otpCode });
export const resendCodeSchema = z.object({ email: emailField, purpose: z.enum(['verify-email', 'reset-password']) });
export const resetPasswordSchema = z.object({ email: emailField, code: otpCode, password });

export const profileSchema = signupSchema.omit({ password: true, email: true }).partial();

/* ---------- events ---------- */
export const ticketInput = z.object({
  _id: objectId.optional(),
  name: str(60).min(1, 'Ticket name is required'),
  description: str(300).optional().default(''),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(100000),
  isActive: z.boolean().optional().default(true),
});

const eventFields = {
  name: str(120).min(3, 'Event name must be at least 3 characters'),
  tagline: str(160).optional(),
  description: str(5000).min(10, 'Description must be at least 10 characters'),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  mode: z.enum(EVENT_MODES),
  venue: z
    .object({ name: str(150), address: str(300), city: str(80), mapLink: url })
    .partial()
    .optional(),
  onlineUrl: url.optional(),
  organizer: z.object({ name: str(120).min(1, 'Organizer name is required'), email, phone: optionalPhone }),
  contact: z.object({ email: optionalEmail, phone: optionalPhone, website: url.optional() }).partial().optional(),
  banner: url.optional(),
  logo: url.optional(),
  gallery: z.array(url).max(12).optional(),
  promoVideoUrl: url.optional(),
};

function checkEventRules(data, ctx) {
  if (data.startsAt && data.endsAt && data.endsAt <= data.startsAt) {
    ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'End time must be after the start time' });
  }
  if ((data.mode === 'offline' || data.mode === 'hybrid') && data.venue && !data.venue.name && !data.venue.address) {
    ctx.addIssue({ code: 'custom', path: ['venue', 'name'], message: 'Venue is required for in-person events' });
  }
}

const capacityFields = {
  maxRegistrations: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(100000),
  registrationOpensAt: optionalDate,
  registrationClosesAt: optionalDate,
};

function checkCapacityRules(data, ctx) {
  if (data.registrationOpensAt && data.registrationClosesAt && data.registrationClosesAt <= data.registrationOpensAt) {
    ctx.addIssue({
      code: 'custom',
      path: ['registrationClosesAt'],
      message: 'Registration end must be after registration start',
    });
  }
  if (data.tickets) {
    const names = data.tickets.map((t) => t.name.toLowerCase());
    if (new Set(names).size !== names.length) {
      ctx.addIssue({ code: 'custom', path: ['tickets'], message: 'Ticket category names must be unique' });
    }
  }
}

export const createEventSchema = z
  .object({ ...eventFields, ...capacityFields, tickets: z.array(ticketInput).min(1, 'Add at least one ticket').max(10) })
  .superRefine((d, ctx) => {
    checkEventRules(d, ctx);
    checkCapacityRules(d, ctx);
  });

export const updateEventSchema = z.object(eventFields).partial().superRefine(checkEventRules);

export const ticketsSchema = z
  .object({ ...capacityFields, tickets: z.array(ticketInput).min(1, 'Add at least one ticket').max(10) })
  .superRefine(checkCapacityRules);

export const slugSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes')
    .min(3)
    .max(60),
});

export const statusSchema = z.object({
  action: z.enum(['publish', 'unpublish', 'close', 'reopen', 'cancel']),
});

/* ---------- form builder ---------- */
const formField = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/, 'Invalid field key'),
  label: str(100).min(1, 'Every field needs a label'),
  type: z.enum(FIELD_TYPES),
  required: z.boolean().default(false),
  placeholder: str(150).optional().default(''),
  helpText: str(200).optional().default(''),
  options: z.array(str(100).min(1)).max(30).optional().default([]),
  validation: z
    .object({
      minLength: z.number().int().min(0).max(5000).nullable().optional(),
      maxLength: z.number().int().min(1).max(5000).nullable().optional(),
      min: z.number().nullable().optional(),
      max: z.number().nullable().optional(),
    })
    .optional()
    .default({}),
  locked: z.boolean().optional(),
});

export const formSchema = z
  .object({ fields: z.array(formField).min(1).max(40) })
  .superRefine(({ fields }, ctx) => {
    const keys = fields.map((f) => f.key);
    if (new Set(keys).size !== keys.length) ctx.addIssue({ code: 'custom', message: 'Field keys must be unique' });
    fields.forEach((f, i) => {
      if (OPTION_FIELD_TYPES.includes(f.type) && f.options.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['fields', i, 'options'], message: `"${f.label}" needs at least one option` });
      }
      const v = f.validation || {};
      if (v.minLength != null && v.maxLength != null && v.minLength > v.maxLength)
        ctx.addIssue({ code: 'custom', path: ['fields', i], message: `"${f.label}": min length is above max length` });
      if (v.min != null && v.max != null && v.min > v.max)
        ctx.addIssue({ code: 'custom', path: ['fields', i], message: `"${f.label}": min is above max` });
    });
  });

/* ---------- landing page builder ---------- */
const section = z.object({
  id: z.string().min(1).max(40),
  type: z.enum(SECTION_TYPES),
  title: str(120).optional().default(''),
  visible: z.boolean().optional().default(true),
  data: z.record(z.any()).optional().default({}),
});

export const landingSchema = z.object({
  template: z.enum(TEMPLATES),
  theme: z.object({
    primaryColor: hex,
    accentColor: hex,
    backgroundColor: hex,
    textColor: hex,
    headingFont: z.enum(FONTS),
    bodyFont: z.enum(FONTS),
    radius: z.enum(RADII),
  }),
  hero: z.object({
    heading: str(160).optional().default(''),
    subheading: str(400).optional().default(''),
    ctaLabel: str(40).optional().default('Register now'),
    bannerImage: url.optional().default(''),
    overlay: z.number().min(0).max(90).optional().default(55),
  }),
  sections: z.array(section).max(25),
});

/* ---------- public / admin ---------- */
export const reportSchema = z.object({ reason: str(500).min(5, 'Tell us briefly what is wrong') });

export const registrationQuerySchema = z.object({
  search: str(100).optional(),
  ticket: objectId.optional().or(z.literal('')),
  from: z.union([z.literal(''), z.coerce.date()]).optional(),
  to: z.union([z.literal(''), z.coerce.date()]).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const takedownSchema = z.object({ takenDown: z.boolean(), reason: str(300).optional().default('') });
export const orgActiveSchema = z.object({ isActive: z.boolean() });
