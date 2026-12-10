/**
 * Single source of truth for "can someone register right now?".
 * Used by the public page (to show the right message) and by the register
 * endpoint (to reject the request). Registrations stop automatically because
 * this is computed from dates and counters on every request — no cron job needed.
 */
export function getRegistrationState(event, now = new Date()) {
  const seatsLeft = Math.max(0, event.maxRegistrations - event.registeredCount);

  const result = (open, code, message) => ({ open, code, message, seatsLeft });

  if (event.moderation?.takenDown) return result(false, 'unavailable', 'This event is not available.');
  if (event.status === 'cancelled') return result(false, 'cancelled', 'This event has been cancelled.');
  if (event.status !== 'published') return result(false, 'not_published', 'Registrations are not open yet.');
  if (event.registrationsClosed) return result(false, 'closed', 'Registrations are closed by the organizer.');
  if (event.registrationOpensAt && now < event.registrationOpensAt)
    return result(false, 'not_started', 'Registrations have not started yet.');
  if (event.registrationClosesAt && now > event.registrationClosesAt)
    return result(false, 'ended', 'The registration period has ended.');
  if (event.endsAt && now > event.endsAt) return result(false, 'event_over', 'This event has already taken place.');
  if (seatsLeft <= 0) return result(false, 'sold_out', 'All seats have been booked.');

  const anyTicketLeft = event.tickets.some((t) => t.isActive && t.sold < t.quantity);
  if (!anyTicketLeft) return result(false, 'sold_out', 'All ticket categories are sold out.');

  return result(true, 'open', 'Registrations are open.');
}

/** Remaining seats for one category, capped by the event-wide limit. */
export function ticketRemaining(event, ticket) {
  const eventLeft = Math.max(0, event.maxRegistrations - event.registeredCount);
  return Math.max(0, Math.min(ticket.quantity - ticket.sold, eventLeft));
}
