import mongoose from 'mongoose';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/helpers.js';
import { releaseSeat } from '../services/registrationService.js';

/** Builds the Mongo filter shared by the list and the CSV export. */
function buildFilter(event, q) {
  const filter = { event: event._id, organization: event.organization };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), 'i');
    filter.$or = [{ fullName: re }, { email: re }, { phone: re }, { registrationId: re }];
  }
  if (q.ticket) filter['ticket.ticketId'] = new mongoose.Types.ObjectId(q.ticket);
  if (q.from || q.to) {
    filter.createdAt = {};
    if (q.from) filter.createdAt.$gte = new Date(q.from);
    if (q.to) {
      const end = new Date(q.to);
      end.setHours(23, 59, 59, 999); // "to" date is inclusive
      filter.createdAt.$lte = end;
    }
  }
  return filter;
}

// GET /api/events/:id/registrations
export async function listParticipants(req, res) {
  const q = req.validated;
  const filter = buildFilter(req.event, q);
  const [items, total] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit),
    Registration.countDocuments(filter),
  ]);
  res.json({ items, total, page: q.page, pages: Math.max(1, Math.ceil(total / q.limit)) });
}

// GET /api/events/:id/registrations/:regId
export async function getParticipant(req, res) {
  const reg = await Registration.findOne({ _id: req.params.regId, event: req.event._id, organization: req.org._id });
  if (!reg) throw ApiError.notFound('Participant not found');
  res.json({ registration: reg });
}

// DELETE /api/events/:id/registrations/:regId
export async function deleteParticipant(req, res) {
  const reg = await Registration.findOneAndDelete({ _id: req.params.regId, event: req.event._id, organization: req.org._id });
  if (!reg) throw ApiError.notFound('Participant not found');
  await releaseSeat(req.event._id, reg.ticket.ticketId);
  res.json({ message: 'Registration removed' });
}

/**
 * Escapes one CSV cell. Values starting with = + - @ are prefixed with a quote
 * so Excel does not execute them as formulas (CSV injection).
 */
function csvCell(value) {
  let s = value == null ? '' : Array.isArray(value) ? value.join('; ') : typeof value === 'object' ? value.url || '' : String(value);
  const looksLikeFormula = /^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s)); // "+91 98..." is fine
  if (looksLikeFormula) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// GET /api/events/:id/registrations/export — same filters as the list, all rows
export async function exportParticipants(req, res) {
  const event = req.event;
  const rows = await Registration.find(buildFilter(event, req.validated)).sort({ createdAt: 1 }).lean();

  const extraFields = event.formFields.filter((f) => !['fullName', 'email', 'phone'].includes(f.key));
  const header = ['Registration ID', 'Full name', 'Email', 'Phone', 'Ticket', 'Registered at', ...extraFields.map((f) => f.label)];

  const lines = [header.map(csvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.registrationId,
        r.fullName,
        r.email,
        r.phone,
        r.ticket?.name,
        new Date(r.createdAt).toISOString(),
        ...extraFields.map((f) => r.answers?.[f.key]),
      ]
        .map(csvCell)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
  // ﻿ = BOM so Excel opens UTF-8 names (e.g. Hindi, accents) correctly.
  res.send(`﻿${lines.join('\r\n')}`);
}
