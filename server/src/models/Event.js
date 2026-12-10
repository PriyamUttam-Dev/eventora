import mongoose from 'mongoose';
import {
  EVENT_CATEGORIES,
  EVENT_MODES,
  EVENT_STATUSES,
  FIELD_TYPES,
  FONTS,
  RADII,
  SECTION_TYPES,
  TEMPLATES,
} from '../utils/constants.js';

const { Schema } = mongoose;

/* ---------- Ticket categories (embedded: always read together with the event) ---------- */
const ticketSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, default: '', maxlength: 300 },
  quantity: { type: Number, required: true, min: 1 },
  sold: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true },
});

/* ---------- Registration form definition ---------- */
const formFieldSchema = new Schema(
  {
    key: { type: String, required: true }, // stable id used as the answer key
    label: { type: String, required: true, maxlength: 100 },
    type: { type: String, enum: FIELD_TYPES, required: true },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    helpText: { type: String, default: '' },
    options: { type: [String], default: [] },
    validation: {
      minLength: Number,
      maxLength: Number,
      min: Number,
      max: Number,
    },
    locked: { type: Boolean, default: false }, // core fields cannot be deleted
  },
  { _id: false }
);

/* ---------- Landing page ---------- */
// `data` is Mixed because every section type has a different shape
// (speakers have photos, FAQs have question/answer...). Shape is validated by Zod.
const sectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: SECTION_TYPES, required: true },
    title: { type: String, default: '' },
    visible: { type: Boolean, default: true },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false, minimize: false }
);

const landingSchema = new Schema(
  {
    template: { type: String, enum: TEMPLATES, default: 'aurora' },
    theme: {
      primaryColor: { type: String, default: '#2F6BFF' },
      accentColor: { type: String, default: '#FF6B4A' },
      backgroundColor: { type: String, default: '#FFFFFF' },
      textColor: { type: String, default: '#0F172A' },
      headingFont: { type: String, enum: FONTS, default: 'Plus Jakarta Sans' },
      bodyFont: { type: String, enum: FONTS, default: 'Inter' },
      radius: { type: String, enum: RADII, default: 'soft' },
    },
    hero: {
      heading: { type: String, default: '' },
      subheading: { type: String, default: '' },
      ctaLabel: { type: String, default: 'Register now' },
      bannerImage: { type: String, default: '' },
      overlay: { type: Number, default: 55, min: 0, max: 90 },
    },
    sections: { type: [sectionSchema], default: [] },
  },
  { _id: false }
);

/* ---------- Event ---------- */
const eventSchema = new Schema(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: '', maxlength: 160 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },

    // Stored as UTC instants; the browser converts date + start/end time to these.
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },

    mode: { type: String, enum: EVENT_MODES, default: 'offline' },
    venue: {
      name: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      mapLink: { type: String, default: '' },
    },
    onlineUrl: { type: String, default: '' },

    organizer: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      website: { type: String, default: '' },
    },

    banner: { type: String, default: '' },
    logo: { type: String, default: '' },
    gallery: { type: [String], default: [] },
    promoVideoUrl: { type: String, default: '' },

    tickets: { type: [ticketSchema], default: [] },
    maxRegistrations: { type: Number, required: true, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 }, // denormalised counter for atomic capacity checks
    registrationOpensAt: Date,
    registrationClosesAt: Date,
    registrationsClosed: { type: Boolean, default: false },

    status: { type: String, enum: EVENT_STATUSES, default: 'draft', index: true },
    publishedAt: Date,

    formFields: { type: [formFieldSchema], default: [] },
    landing: { type: landingSchema, default: () => ({}) },

    views: { type: Number, default: 0 },

    moderation: {
      takenDown: { type: Boolean, default: false },
      reason: { type: String, default: '' },
      at: Date,
    },
    reports: {
      type: [{ reason: { type: String, maxlength: 500 }, createdAt: { type: Date, default: Date.now } }],
      default: [],
    },
  },
  { timestamps: true }
);

// Dashboard queries: "my upcoming events" and "my past events" sorted by date.
eventSchema.index({ organization: 1, startsAt: -1 });
// Public explore page.
eventSchema.index({ status: 1, startsAt: 1 });

eventSchema.set('toJSON', {
  versionKey: false,
});

export const Event = mongoose.model('Event', eventSchema);
