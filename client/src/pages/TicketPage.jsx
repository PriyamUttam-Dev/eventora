import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CalendarDays, Check, Download, MapPin, Ticket } from 'lucide-react';
import { Button, ErrorState, PageLoader } from '../components/ui';
import { LogoMark } from '../components/layout/Logo';
import { useApi } from '../hooks/useApi';
import { apiUrl, assetUrl } from '../lib/api';
import { fmtRange } from '../lib/format';

/** Lightweight CSS confetti burst — no extra library needed. */
function Confetti() {
  const colors = ['#2F6BFF', '#FF6B4A', '#FFB020', '#12B886', '#7C5CFF'];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 70 }).map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.4;
        const rotate = Math.random() * 720 - 360;
        return (
          <motion.span
            key={i}
            initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
            animate={{ y: '105vh', x: (Math.random() - 0.5) * 300, opacity: [1, 1, 0], rotate }}
            transition={{ duration: 2.4 + Math.random() * 1.4, delay, ease: 'easeIn' }}
            className="absolute top-0 h-2.5 w-1.5 rounded-sm"
            style={{ left: `${left}%`, background: colors[i % colors.length] }}
          />
        );
      })}
    </div>
  );
}

/**
 * Module 8: confirmation page after registering, and the page the QR code opens
 * (organizers can scan it at the door to verify a ticket).
 */
export default function TicketPage() {
  const { registrationId } = useParams();
  const [params] = useSearchParams();
  const isNew = params.get('new') === '1';
  const { data, loading, error } = useApi(`/public/registrations/${registrationId}`);
  const [party, setParty] = useState(isNew);

  useEffect(() => {
    if (!party) return undefined;
    const t = setTimeout(() => setParty(false), 4500);
    return () => clearTimeout(t);
  }, [party]);

  if (loading) return <PageLoader label="Loading your ticket…" />;
  if (error) return <div className="mx-auto max-w-md p-8"><ErrorState message={error} /></div>;

  const { registration: r, event, qr } = data;
  const color = event.landing?.theme?.primaryColor || '#2F6BFF';

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas px-4 py-10">
      {party && <Confetti />}
      <div className="absolute inset-x-0 top-0 -z-0 h-72" style={{ background: `linear-gradient(135deg, ${color}, ${color}AA)` }} />
      <div className="relative mx-auto max-w-lg">
        <Link to={`/event/${event.slug}`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to event
        </Link>

        <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden rounded-3xl bg-white shadow-lift">
          <div className="relative px-7 pb-8 pt-7 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.25, damping: 12 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_10px_30px_-8px_rgba(16,185,129,.7)]">
              <Check className="h-8 w-8" strokeWidth={3} />
            </motion.div>
            <h1 className="mt-5 text-2xl font-extrabold text-ink">{isNew ? "You're registered!" : 'Valid ticket'}</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {isNew ? <>A confirmation email is on its way to <strong>{r.email}</strong>.</> : `Registered ${new Date(r.createdAt).toLocaleDateString()}`}
            </p>
          </div>

          {event.banner && <img src={assetUrl(event.banner)} alt="" className="h-32 w-full object-cover" />}

          <div className="space-y-4 px-7 py-6">
            <h2 className="text-xl font-extrabold text-ink">{event.name}</h2>
            <div className="space-y-2 text-sm text-ink-soft">
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4" style={{ color }} /> {fmtRange(event.startsAt, event.endsAt)}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4" style={{ color }} /> {event.mode === 'online' ? 'Online — link shared by email' : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ')}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Attendee</p>
                <p className="mt-0.5 font-bold text-ink">{r.fullName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Ticket</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-bold text-ink"><Ticket className="h-4 w-4" style={{ color }} /> {r.ticket}</p>
              </div>
            </div>
          </div>

          <div className="relative border-t-2 border-dashed border-slate-200 px-7 py-7 text-center">
            <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-canvas" />
            <span className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-canvas" />
            <motion.img initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} src={qr} alt="Ticket QR code" className="mx-auto h-48 w-48 rounded-xl" />
            <p className="mt-3 font-mono text-lg font-bold tracking-wider text-ink">{r.registrationId}</p>
            <p className="text-xs text-ink-muted">Show this QR code at the entrance</p>
            <Button href={apiUrl(`/public/registrations/${r.registrationId}/ticket.pdf`)} icon={Download} className="mt-5 w-full" size="lg">
              Download PDF ticket
            </Button>
          </div>
        </motion.div>

        <p className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-muted">
          <LogoMark className="h-4 w-4" /> Powered by Eventora
        </p>
      </div>
    </div>
  );
}
