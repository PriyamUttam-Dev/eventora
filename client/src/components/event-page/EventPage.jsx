import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Flag, MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, assetUrl, getErrorMessage } from '../../lib/api';
import { fmtRange } from '../../lib/format';
import { useGoogleFonts } from '../../hooks/useGoogleFont';
import { Hero } from './Hero';
import { EventSection, sectionHasContent } from './Sections';
import { RegistrationForm } from './RegistrationForm';
import { safeUrl, themeVars } from './theme';
import { Modal } from '../ui/Modal';
import { LogoMark } from '../layout/Logo';

/**
 * Renders a full event landing page from data. Used in three places:
 * the public page, the full-screen preview and the live preview inside the builder.
 */
export function EventPage({ event, landing = event.landing, tickets = event.tickets, state, preview = false, embedded = false }) {
  const theme = landing.theme || {};
  useGoogleFonts([theme.headingFont, theme.bodyFont]);
  const [reportOpen, setReportOpen] = useState(false);

  const seatsLeft = state?.seatsLeft ?? Math.max(0, event.maxRegistrations - event.registeredCount);
  const visible = (landing.sections || []).filter((s) => s.visible !== false && sectionHasContent(s, event));
  const capacityPct = Math.min(100, Math.round((event.registeredCount / Math.max(1, event.maxRegistrations)) * 100));
  const orgLogo = safeUrl(event.organization?.logo);

  return (
    <div style={themeVars(theme)} className="min-h-full">
      {/* top bar */}
      <div className={`${embedded ? 'relative' : 'sticky top-0'} z-30 border-b backdrop-blur-xl`} style={{ borderColor: 'var(--ev-border)', background: `${theme.backgroundColor || '#ffffff'}D9` }}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {orgLogo ? <img src={assetUrl(orgLogo)} alt="" className="h-7 w-7 rounded-lg object-cover" /> : <LogoMark className="h-7 w-7" />}
            <span className="truncate text-sm font-bold">{event.organization?.name || event.name}</span>
          </div>
          <a href="#register" className="px-4 py-2 text-sm font-bold" style={{ background: 'var(--ev-primary)', color: 'var(--ev-on-primary)', borderRadius: 'var(--ev-radius-sm)' }}>
            Register
          </a>
        </div>
      </div>

      {event.status === 'cancelled' && (
        <div className="bg-rose-600 px-4 py-2.5 text-center text-sm font-semibold text-white">This event has been cancelled by the organizer.</div>
      )}

      <Hero template={landing.template} event={event} hero={landing.hero || {}} seats={state?.open || preview ? seatsLeft : null} />

      {visible.map((section, i) => (
        <EventSection key={section.id} section={section} event={event} index={i} template={landing.template} tinted={i % 2 === 1} />
      ))}

      {/* registration */}
      <section id="register" className="scroll-mt-16 py-20 sm:py-24" style={{ background: visible.length % 2 === 1 ? 'var(--ev-tint)' : undefined }}>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.15fr]">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="lg:sticky lg:top-24 lg:self-start">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--ev-primary)' }}>Registration</p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl" style={{ fontFamily: 'var(--ev-heading)' }}>
              Save your seat
            </h2>
            <p className="mt-4 text-lg" style={{ color: 'var(--ev-muted)' }}>Registration is free. It takes less than a minute.</p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--ev-primary)' }} />
                <span className="font-medium">{fmtRange(event.startsAt, event.endsAt)}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--ev-primary)' }} />
                <span className="font-medium">
                  {event.mode === 'online' ? 'Online — link shared after registration' : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ')}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--ev-primary)' }} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>{seatsLeft.toLocaleString('en-IN')} of {event.maxRegistrations.toLocaleString('en-IN')} seats left</span>
                    <span style={{ color: 'var(--ev-muted)' }}>{capacityPct}% booked</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: 'var(--ev-border)' }}>
                    <motion.div initial={{ width: 0 }} whileInView={{ width: `${capacityPct}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,var(--ev-primary),var(--ev-accent))' }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="shadow-2xl" style={{ background: 'var(--ev-bg)', border: '1px solid var(--ev-border)', borderRadius: 'var(--ev-radius)' }}>
            <RegistrationForm event={event} tickets={tickets} state={state || { open: true }} preview={preview} />
          </motion.div>
        </div>
      </section>

      <footer className="border-t py-10" style={{ borderColor: 'var(--ev-border)' }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm sm:flex-row sm:px-8" style={{ color: 'var(--ev-muted)' }}>
          <span>
            Hosted by <strong style={{ color: 'var(--ev-text)' }}>{event.organization?.name || event.organizer?.name}</strong>
          </span>
          <div className="flex items-center gap-5">
            {!preview && (
              <button onClick={() => setReportOpen(true)} className="inline-flex items-center gap-1.5 hover:underline">
                <Flag className="h-3.5 w-3.5" /> Report event
              </button>
            )}
            <a href="/" className="inline-flex items-center gap-1.5 font-semibold">
              <LogoMark className="h-4 w-4" /> Powered by Eventora
            </a>
          </div>
        </div>
      </footer>

      {!preview && <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} slug={event.slug} />}
    </div>
  );
}

function ReportModal({ open, onClose, slug }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    try {
      const { data } = await api.post(`/public/events/${slug}/report`, { reason });
      toast.success(data.message);
      setReason('');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report this event"
      description="Tell the platform team if this event is spam, misleading or inappropriate."
      footer={
        <button onClick={submit} disabled={busy || reason.trim().length < 5} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? 'Sending…' : 'Send report'}
        </button>
      }
    >
      <textarea className="input" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What is wrong with this event?" maxLength={500} />
    </Modal>
  );
}
