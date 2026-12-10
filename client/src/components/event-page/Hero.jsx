import { motion } from 'motion/react';
import { ArrowRight, CalendarDays, Clock, Globe, MapPin, Ticket } from 'lucide-react';
import { assetUrl } from '../../lib/api';
import { fmtDate, fmtTime } from '../../lib/format';
import { safeUrl } from './theme';

const ease = [0.16, 1, 0.3, 1];
const stagger = { animate: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } };
const item = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };

function where(event) {
  if (event.mode === 'online') return 'Online event';
  const place = [event.venue?.name, event.venue?.city].filter(Boolean).join(', ');
  return event.mode === 'hybrid' ? `${place || 'Venue TBA'} + Online` : place || 'Venue TBA';
}

function Meta({ event, light }) {
  const chips = [
    { icon: CalendarDays, text: fmtDate(event.startsAt) },
    { icon: Clock, text: `${fmtTime(event.startsAt)} – ${fmtTime(event.endsAt)}` },
    { icon: event.mode === 'online' ? Globe : MapPin, text: where(event) },
  ];
  return (
    <div className="flex flex-wrap gap-2.5">
      {chips.map(({ icon: Icon, text }) => (
        <span
          key={text}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium backdrop-blur"
          style={light ? { background: '#FFFFFF1F', border: '1px solid #FFFFFF33', borderRadius: '999px' } : { background: 'var(--ev-surface)', border: '1px solid var(--ev-border)', borderRadius: '999px' }}
        >
          <Icon className="h-4 w-4" style={{ color: light ? '#fff' : 'var(--ev-primary)' }} /> {text}
        </span>
      ))}
    </div>
  );
}

function Cta({ label, seats, light }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <motion.a
        href="#register"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        className="group inline-flex items-center gap-2 px-7 py-4 text-base font-semibold"
        style={{
          background: 'var(--ev-primary)',
          color: 'var(--ev-on-primary)',
          borderRadius: 'var(--ev-radius-sm)',
          boxShadow: '0px -1px 0px 0px rgba(255,255,255,0.25) inset, 0px 1px 0px 0px rgba(255,255,255,0.25) inset, 0 1px 2px rgba(0,0,0,0.2)',
        }}
      >
        {label || 'Register now'} <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
      </motion.a>
      {seats != null && (
        <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: light ? '#ffffffd9' : 'var(--ev-muted)' }}>
          <Ticket className="h-4 w-4" style={{ color: 'var(--ev-accent)' }} />
          {seats > 0 ? `${seats.toLocaleString('en-IN')} seats left · Free` : 'Fully booked'}
        </span>
      )}
    </div>
  );
}

const lineGrid = (color) => ({
  backgroundSize: '48px 48px',
  backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
});

/** Template 1: full-bleed banner under a solid dark overlay and a faint Aceternity-style grid. */
function AuroraHero({ event, hero, seats }) {
  const banner = safeUrl(hero.bannerImage || event.banner);
  return (
    <section className="relative isolate flex min-h-[640px] items-center overflow-hidden text-white sm:min-h-[720px]">
      {banner ? (
        <motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease }} src={assetUrl(banner)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 -z-20 bg-neutral-950" />
      )}
      <div className="absolute inset-0 -z-10" style={{ background: `rgba(10,10,10,${banner ? (hero.overlay ?? 55) / 100 : 0})` }} />
      <div
        className="absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
        style={lineGrid('rgba(255,255,255,0.12)')}
      />

      <motion.div variants={stagger} initial="initial" animate="animate" className="mx-auto w-full max-w-5xl px-5 py-28 text-center sm:px-8">
        <motion.span variants={item} className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: 'var(--ev-accent)' }} /> {event.category}
        </motion.span>
        <motion.h1 variants={item} className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl" style={{ fontFamily: 'var(--ev-heading)' }}>
          {hero.heading || event.name}
        </motion.h1>
        {hero.subheading && (
          <motion.p variants={item} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            {hero.subheading}
          </motion.p>
        )}
        <motion.div variants={item} className="mt-9 flex justify-center">
          <Meta event={event} light />
        </motion.div>
        <motion.div variants={item} className="mt-10 flex justify-center">
          <Cta label={hero.ctaLabel} seats={seats} light />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** Template 2: text left, framed banner right with floating cards. */
function SpotlightHero({ event, hero, seats }) {
  const banner = safeUrl(hero.bannerImage || event.banner);
  return (
    <section className="relative overflow-hidden" style={{ background: 'var(--ev-tint)' }}>
      <div className="absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black_10%,transparent_60%)]" style={lineGrid('var(--ev-border)')} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
        <motion.div variants={stagger} initial="initial" animate="animate">
          <motion.span variants={item} className="mb-5 inline-block px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]" style={{ background: 'var(--ev-accent-soft)', color: 'var(--ev-accent)', borderRadius: '999px' }}>
            {event.category}
          </motion.span>
          <motion.h1 variants={item} className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl" style={{ fontFamily: 'var(--ev-heading)' }}>
            {hero.heading || event.name}
          </motion.h1>
          {hero.subheading && (
            <motion.p variants={item} className="mt-6 text-lg leading-relaxed" style={{ color: 'var(--ev-muted)' }}>
              {hero.subheading}
            </motion.p>
          )}
          <motion.div variants={item} className="mt-8"><Meta event={event} /></motion.div>
          <motion.div variants={item} className="mt-9"><Cta label={hero.ctaLabel} seats={seats} /></motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.92, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, ease, delay: 0.2 }} className="relative">
          <div className="absolute -inset-3 rotate-3" style={{ background: 'var(--ev-primary)', opacity: 0.18, borderRadius: 'calc(var(--ev-radius) + 10px)' }} />
          {banner ? (
            <img src={assetUrl(banner)} alt="" className="relative aspect-[4/3] w-full object-cover shadow-2xl" style={{ borderRadius: 'var(--ev-radius)' }} />
          ) : (
            <div className="relative aspect-[4/3] w-full" style={{ background: 'var(--ev-primary)', borderRadius: 'var(--ev-radius)' }} />
          )}
          <div className="absolute -bottom-6 -left-4 animate-float px-5 py-4 shadow-2xl sm:-left-8" style={{ background: 'var(--ev-bg)', border: '1px solid var(--ev-border)', borderRadius: 'var(--ev-radius-sm)' }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ev-accent)' }}>{new Date(event.startsAt).toLocaleString('en', { month: 'short' })}</div>
            <div className="text-3xl font-extrabold leading-none" style={{ fontFamily: 'var(--ev-heading)' }}>{new Date(event.startsAt).getDate()}</div>
          </div>
          {seats != null && (
            <div className="absolute -right-3 -top-5 animate-float px-4 py-3 text-sm font-bold shadow-2xl sm:-right-6" style={{ background: 'var(--ev-primary)', color: 'var(--ev-on-primary)', borderRadius: 'var(--ev-radius-sm)' }}>
              🎟 {seats > 0 ? `${seats} seats left` : 'Sold out'}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

/** Template 3: editorial typography, banner below. */
function MinimalHero({ event, hero, seats }) {
  const banner = safeUrl(hero.bannerImage || event.banner);
  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 pt-16 sm:px-8 sm:pt-24">
      <motion.div variants={stagger} initial="initial" animate="animate">
        <motion.p variants={item} className="mb-6 text-sm font-semibold uppercase tracking-[0.25em]" style={{ color: 'var(--ev-primary)' }}>
          {event.category} — {fmtDate(event.startsAt)}
        </motion.p>
        <motion.h1 variants={item} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl" style={{ fontFamily: 'var(--ev-heading)' }}>
          {hero.heading || event.name}
        </motion.h1>
        <motion.div variants={item} className="mt-10 grid gap-8 border-t pt-8 md:grid-cols-[1.4fr_1fr]" style={{ borderColor: 'var(--ev-border)' }}>
          <p className="text-lg leading-relaxed" style={{ color: 'var(--ev-muted)' }}>{hero.subheading}</p>
          <div className="space-y-6">
            <Meta event={event} />
            <Cta label={hero.ctaLabel} seats={seats} />
          </div>
        </motion.div>
      </motion.div>
      {banner && (
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.35 }} className="mt-14 overflow-hidden" style={{ borderRadius: 'var(--ev-radius)' }}>
          <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease }} src={assetUrl(banner)} alt="" className="aspect-[21/9] w-full object-cover" />
        </motion.div>
      )}
    </section>
  );
}

export function Hero({ template, ...props }) {
  if (template === 'spotlight') return <SpotlightHero {...props} />;
  if (template === 'minimal') return <MinimalHero {...props} />;
  return <AuroraHero {...props} />;
}
