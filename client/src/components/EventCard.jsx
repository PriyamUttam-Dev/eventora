import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import { StatusBadge } from './ui';
import { assetUrl } from '../lib/api';
import { fmtDate } from '../lib/format';

export function EventCard({ event, index = 0 }) {
  const pct = Math.min(100, Math.round((event.registeredCount / Math.max(1, event.maxRegistrations)) * 100));
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.4 }}>
      <Link to={`/dashboard/events/${event._id}`} className="group card block overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
        <div className="relative h-36 overflow-hidden">
          {event.banner ? (
            <img src={assetUrl(event.banner)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-brand-500 via-grape to-coral" />
          )}
          <div className="absolute left-3 top-3">
            <StatusBadge status={event.status} takenDown={event.moderation?.takenDown} />
          </div>
        </div>
        <div className="p-4">
          <h3 className="truncate font-bold text-ink">{event.name}</h3>
          <div className="mt-2 space-y-1 text-xs text-ink-muted">
            <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {fmtDate(event.startsAt)}</p>
            <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {event.mode === 'online' ? 'Online' : event.venue?.city || event.venue?.name || '—'}</p>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs font-semibold">
              <span className="flex items-center gap-1 text-ink-soft"><Users className="h-3.5 w-3.5" /> {event.registeredCount} / {event.maxRegistrations}</span>
              <span className="text-ink-muted">{pct}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, delay: 0.2 + index * 0.05 }} className="h-full rounded-full bg-gradient-to-r from-brand-500 to-grape" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
