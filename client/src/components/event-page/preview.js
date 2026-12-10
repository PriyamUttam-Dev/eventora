/** Shapes an organizer-side event like the public API does, so EventPage can render a preview of it. */
export function toPreview(event, org) {
  const left = Math.max(0, event.maxRegistrations - event.registeredCount);
  return {
    event: { ...event, organization: org ? { name: org.name, logo: org.logo } : event.organization },
    tickets: (event.tickets || [])
      .filter((t) => t.isActive !== false)
      .map((t) => ({ ...t, _id: t._id || t.name, remaining: Math.max(0, Math.min(t.quantity - (t.sold || 0), left)) })),
    state: { open: true, seatsLeft: left, message: '' },
  };
}
