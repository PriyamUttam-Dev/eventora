import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

const LIST_FIELDS = 'name slug status startsAt endsAt banner category mode venue.city registeredCount maxRegistrations registrationsClosed';

// GET /api/dashboard — everything the org home screen needs, in one round trip.
export async function getDashboard(req, res) {
  const organization = req.org._id;
  const now = new Date();
  const since = utcDayStart(13);

  const [totalEvents, activeEvents, totalRegistrations, upcoming, past, recent, trend] = await Promise.all([
    Event.countDocuments({ organization }),
    // "Active" = published and not finished yet.
    Event.countDocuments({ organization, status: 'published', endsAt: { $gte: now } }),
    Registration.countDocuments({ organization }),
    Event.find({ organization, endsAt: { $gte: now }, status: { $ne: 'cancelled' } })
      .sort({ startsAt: 1 })
      .limit(6)
      .select(LIST_FIELDS),
    Event.find({ organization, $or: [{ endsAt: { $lt: now } }, { status: 'cancelled' }] })
      .sort({ startsAt: -1 })
      .limit(6)
      .select(LIST_FIELDS),
    Registration.find({ organization })
      .sort({ createdAt: -1 })
      .limit(8)
      .select('registrationId fullName email ticket.name createdAt event')
      .populate('event', 'name slug'),
    Registration.aggregate([
      { $match: { organization, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    stats: { totalEvents, activeEvents, totalRegistrations, upcomingCount: upcoming.length },
    upcoming,
    past,
    recentRegistrations: recent,
    trend: fillDays(trend, since, 14),
  });
}

/** Midnight UTC `daysAgo` days ago. $dateToString groups by UTC day, so the series must too. */
export function utcDayStart(daysAgo) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d;
}

/** Turns sparse aggregation output into a continuous series (days with 0 included). */
export function fillDays(rows, since, days) {
  const map = new Map(rows.map((r) => [r._id, r.count]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(since.getTime() + i * 86400000).toISOString().slice(0, 10);
    return { date: d, count: map.get(d) || 0 };
  });
}
