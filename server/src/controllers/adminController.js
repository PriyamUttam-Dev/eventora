import mongoose from 'mongoose';
import { Admin } from '../models/Admin.js';
import { Organization } from '../models/Organization.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { ADMIN_COOKIE, clearSession, issueSession } from '../middleware/auth.js';

// POST /api/admin/login
export async function adminLogin(req, res) {
  const admin = await Admin.findOne({ email: req.body.email }).select('+password');
  if (!admin || !(await admin.comparePassword(req.body.password))) throw ApiError.unauthorized('Invalid email or password');
  issueSession(res, ADMIN_COOKIE, { sub: admin.id, role: 'admin' });
  res.json({ admin });
}

export function adminLogout(_req, res) {
  clearSession(res, ADMIN_COOKIE);
  res.json({ message: 'Logged out' });
}

export function adminMe(req, res) {
  res.json({ admin: req.admin });
}

// GET /api/admin/overview
export async function overview(_req, res) {
  const [organizations, activeOrganizations, events, publishedEvents, registrations, reported] = await Promise.all([
    Organization.countDocuments(),
    Organization.countDocuments({ isActive: true }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'published', 'moderation.takenDown': { $ne: true } }),
    Registration.countDocuments(),
    Event.countDocuments({ 'reports.0': { $exists: true }, 'moderation.takenDown': { $ne: true } }),
  ]);
  res.json({ organizations, activeOrganizations, events, publishedEvents, registrations, reported });
}

// GET /api/admin/organizations — with per-org event & registration counts
export async function listOrganizations(_req, res) {
  const [orgs, eventCounts, regCounts] = await Promise.all([
    Organization.find().sort({ createdAt: -1 }).lean(),
    Event.aggregate([{ $group: { _id: '$organization', count: { $sum: 1 } } }]),
    Registration.aggregate([{ $group: { _id: '$organization', count: { $sum: 1 } } }]),
  ]);
  const ev = new Map(eventCounts.map((e) => [String(e._id), e.count]));
  const rg = new Map(regCounts.map((e) => [String(e._id), e.count]));
  res.json({
    organizations: orgs.map(({ password, ...o }) => ({ ...o, eventCount: ev.get(String(o._id)) || 0, registrationCount: rg.get(String(o._id)) || 0 })),
  });
}

// PATCH /api/admin/organizations/:id  { isActive }
export async function setOrganizationActive(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.notFound('Organization not found');
  const org = await Organization.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
  if (!org) throw ApiError.notFound('Organization not found');
  res.json({ organization: org });
}

// GET /api/admin/events?reported=true
export async function listAllEvents(req, res) {
  const filter = req.query.reported === 'true' ? { 'reports.0': { $exists: true } } : {};
  const events = await Event.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .select('name slug status startsAt registeredCount maxRegistrations moderation reports organization createdAt')
    .populate('organization', 'name email isActive');
  res.json({ events });
}

// PATCH /api/admin/events/:id/takedown  { takenDown, reason }
export async function setTakedown(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.notFound('Event not found');
  const { takenDown, reason } = req.body;
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { moderation: { takenDown, reason: takenDown ? reason : '', at: takenDown ? new Date() : null }, ...(!takenDown && { reports: [] }) },
    { new: true }
  ).populate('organization', 'name email isActive');
  if (!event) throw ApiError.notFound('Event not found');
  res.json({ event });
}
