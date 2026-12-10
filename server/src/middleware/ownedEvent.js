import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Tenant isolation lives here. The event is looked up by BOTH its id and the
 * logged-in organization's id, so another org's event simply "does not exist"
 * (404, not 403 — we don't even confirm the id is real).
 */
export async function loadOwnedEvent(req, _res, next) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Event not found');

  const event = await Event.findOne({ _id: id, organization: req.org._id });
  if (!event) throw ApiError.notFound('Event not found');

  req.event = event;
  next();
}
