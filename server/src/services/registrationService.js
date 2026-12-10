import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { generateRegistrationId } from '../utils/helpers.js';

/**
 * Atomically takes one seat, or fails.
 *
 * The filter only matches if (a) the event-wide counter is below the cap AND
 * (b) the chosen ticket still has stock. MongoDB applies the filter and the $inc
 * as ONE operation on ONE document, so two people clicking "Register" at the same
 * millisecond for the last seat cannot both succeed — the second one matches
 * nothing and gets "sold out". No transactions or locks needed.
 */
export async function reserveSeat(eventId, ticketId) {
  const tid = new mongoose.Types.ObjectId(String(ticketId));

  const updated = await Event.findOneAndUpdate(
    {
      _id: eventId,
      $expr: {
        $and: [
          { $lt: ['$registeredCount', '$maxRegistrations'] },
          {
            $gt: [
              {
                $size: {
                  $filter: {
                    input: '$tickets',
                    as: 't',
                    cond: {
                      $and: [{ $eq: ['$$t._id', tid] }, { $eq: ['$$t.isActive', true] }, { $lt: ['$$t.sold', '$$t.quantity'] }],
                    },
                  },
                },
              },
              0,
            ],
          },
        ],
      },
    },
    { $inc: { registeredCount: 1, 'tickets.$[t].sold': 1 } },
    { new: true, arrayFilters: [{ 't._id': tid }] }
  );

  if (!updated) throw ApiError.conflict('Sorry, this ticket just sold out. Please pick another category.');
  return updated;
}

/** Gives a seat back (used if saving the registration fails, or when it is deleted). */
export async function releaseSeat(eventId, ticketId) {
  const tid = new mongoose.Types.ObjectId(String(ticketId));
  await Event.updateOne(
    { _id: eventId },
    { $inc: { registeredCount: -1, 'tickets.$[t].sold': -1 } },
    { arrayFilters: [{ 't._id': tid, 't.sold': { $gt: 0 } }] }
  );
}

/**
 * Reserve → insert. If the insert fails (e.g. the same email registered a
 * millisecond earlier and hit the unique index) we release the seat again, so
 * the counters never drift from the real number of registrations.
 */
export async function createRegistration({ event, ticket, values }) {
  const exists = await Registration.exists({ event: event._id, email: values.email });
  if (exists) throw ApiError.conflict('This email is already registered for this event.', { email: 'Already registered' });

  await reserveSeat(event._id, ticket._id);

  try {
    // Retry on the (astronomically unlikely) registrationId collision.
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await Registration.create({
          registrationId: generateRegistrationId(),
          event: event._id,
          organization: event.organization,
          ticket: { ticketId: ticket._id, name: ticket.name },
          fullName: values.fullName,
          email: values.email,
          phone: values.phone || '',
          answers: values,
        });
      } catch (err) {
        if (err?.code === 11000 && err.keyPattern?.registrationId && attempt < 3) continue;
        throw err;
      }
    }
  } catch (err) {
    await releaseSeat(event._id, ticket._id);
    if (err?.code === 11000 && err.keyPattern?.email) {
      throw ApiError.conflict('This email is already registered for this event.', { email: 'Already registered' });
    }
    throw err;
  }
}
