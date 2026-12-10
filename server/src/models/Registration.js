import mongoose from 'mongoose';

const { Schema } = mongoose;

const registrationSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    // Denormalised owner: lets every org-side query filter by organization directly,
    // which is both faster and an extra layer of tenant isolation.
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },

    ticket: {
      ticketId: { type: Schema.Types.ObjectId, required: true },
      name: { type: String, required: true }, // snapshot: survives a later rename
    },

    // Promoted core fields → indexed search/sort without digging into `answers`.
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },

    // Every submitted field keyed by the form field's `key`.
    answers: { type: Schema.Types.Mixed, default: {} },

    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    emailStatus: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
  },
  { timestamps: true, minimize: false }
);

// One registration per email per event (also stops double-submits).
registrationSchema.index({ event: 1, email: 1 }, { unique: true });
registrationSchema.index({ event: 1, createdAt: -1 });
registrationSchema.index({ organization: 1, createdAt: -1 });

registrationSchema.set('toJSON', { versionKey: false });

export const Registration = mongoose.model('Registration', registrationSchema);
