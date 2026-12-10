import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import {
  ArrowRight, BarChart3, CalendarDays, CheckCircle2, Download, FormInput, LayoutTemplate, MapPin, MousePointerClick,
  Palette, QrCode, Rocket, ShieldCheck, Sparkles, Ticket, Users, Wand2,
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Button, Skeleton } from '../components/ui';
import { AnimatedNumber } from '../components/ui/Stat';
import { api, assetUrl } from '../lib/api';
import { fmtDate } from '../lib/format';

const img = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const ease = [0.16, 1, 0.3, 1];
const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, ease } };

/* ----------------------------- hero visual ----------------------------- */
const LIVE_FEED = [
  { name: 'Ananya Iyer', ticket: 'Student Pass', color: 'bg-grape' },
  { name: 'Rohan Mehta', ticket: 'General', color: 'bg-brand-500' },
  { name: 'Kiara Nair', ticket: 'VIP', color: 'bg-coral' },
  { name: 'Dev Kapoor', ticket: 'General', color: 'bg-mint' },
];

function HeroVisual() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % LIVE_FEED.length), 2600);
    return () => clearInterval(t);
  }, []);
  const bars = [38, 52, 44, 70, 58, 84, 96];

  return (
    <div className="relative mx-auto w-full max-w-[560px] lg:mx-0">
      {/* browser frame */}
      <motion.div initial={{ opacity: 0, y: 40, rotateX: 12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 1, ease, delay: 0.2 }} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift" style={{ transformPerspective: 1200 }}>
        <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] font-medium text-ink-muted ring-1 ring-slate-200">eventora.app/event/techfest-2027</span>
        </div>
        <div className="relative h-56 overflow-hidden">
          <img src={img('photo-1540575467063-178a50c2df87', 1100)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-0 left-0 p-5 text-white">
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur">Conference</span>
            <h3 className="mt-2 text-2xl font-extrabold">TechFest 2027</h3>
            <p className="mt-1 flex items-center gap-3 text-xs text-white/80">
              <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> 14 Jan</span>
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Bengaluru</span>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 p-5">
          {['Speakers', 'Schedule', 'Venue'].map((s, k) => (
            <motion.div key={s} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + k * 0.1 }} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="mb-2 h-7 w-7 rounded-lg bg-gradient-to-br from-brand-400 to-grape opacity-80" />
              <div className="text-xs font-bold text-ink">{s}</div>
              <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-slate-200" />
              <div className="mt-1 h-1.5 w-1/2 rounded-full bg-slate-200" />
            </motion.div>
          ))}
        </div>
        <div className="px-5 pb-5">
          <div className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white shadow-glow">
            Claim your free pass <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </motion.div>

      {/* live registration toast */}
      <div className="absolute -left-4 top-24 w-64 sm:-left-14">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: -24, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.95 }} transition={{ duration: 0.45, ease }} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lift backdrop-blur">
            <span className={clsx('flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white', LIVE_FEED[i].color)}>
              {LIVE_FEED[i].name.split(' ').map((w) => w[0]).join('')}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-ink">{LIVE_FEED[i].name} registered</p>
              <p className="text-[11px] text-ink-muted">{LIVE_FEED[i].ticket} · just now</p>
            </div>
            <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-mint" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* stats card */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8, ease }} className="absolute -bottom-10 -right-2 w-56 animate-float rounded-2xl border border-slate-200 bg-white p-4 shadow-lift sm:-right-10">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-ink-muted">Registrations</span>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">+24%</span>
        </div>
        <div className="mt-1 text-2xl font-extrabold text-ink"><AnimatedNumber value={1284} /></div>
        <div className="mt-3 flex h-14 items-end gap-1.5">
          {bars.map((h, k) => (
            <motion.span key={k} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 1.1 + k * 0.07, duration: 0.6, ease }} className={clsx('flex-1 rounded-t-md', k === bars.length - 1 ? 'bg-brand-500' : 'bg-brand-100')} />
          ))}
        </div>
      </motion.div>

      {/* QR ticket */}
      <motion.div initial={{ opacity: 0, rotate: -8, scale: 0.8 }} animate={{ opacity: 1, rotate: 6, scale: 1 }} transition={{ delay: 1.2, duration: 0.8, ease }} className="absolute -right-4 -top-8 hidden animate-float-slow rounded-2xl border border-slate-200 bg-white p-3 shadow-lift sm:block">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-ink">
          <QrCode className="h-10 w-10 text-white" />
        </div>
        <p className="mt-2 text-center font-mono text-[10px] font-bold text-ink">EVT-7KQ2M9</p>
      </motion.div>
    </div>
  );
}

/* ----------------------------- sections ----------------------------- */

const FEATURES = [
  { icon: LayoutTemplate, title: 'No-code landing pages', text: 'Pick a template, add sections like speakers, schedule and FAQs, then style colours and fonts. Live preview as you type.', tone: 'from-brand-500 to-sky-400' },
  { icon: FormInput, title: 'Dynamic registration forms', text: 'Ten field types, required or optional, custom options and validation rules. The form appears on your page automatically.', tone: 'from-grape to-fuchsia-400' },
  { icon: Ticket, title: 'Tickets & capacity', text: 'General, Student, VIP: set quantities, an overall cap and a registration window. Sold-out handling is automatic.', tone: 'from-coral to-amber-400' },
  { icon: QrCode, title: 'QR tickets & emails', text: 'Every attendee gets a unique registration ID, a confirmation email and a downloadable PDF ticket with a QR code.', tone: 'from-emerald-500 to-teal-400' },
  { icon: BarChart3, title: 'Live dashboard', text: 'Track registrations over time and per category. Search, filter and export participants to CSV in one click.', tone: 'from-sky-500 to-indigo-500' },
  { icon: ShieldCheck, title: 'Secure by design', text: 'Hashed passwords, httpOnly sessions and strict server-side checks so every organization only sees its own data.', tone: 'from-slate-700 to-slate-500' },
];

const STEPS = [
  { icon: Users, title: 'Create your organization', text: 'Sign up with your logo and details. Your private dashboard is ready instantly.' },
  { icon: Wand2, title: 'Set up the event', text: 'A guided 5-step wizard for details, venue, media and ticket categories.' },
  { icon: Palette, title: 'Design the page & form', text: 'Reorder sections, pick a theme and decide what to ask attendees.' },
  { icon: Rocket, title: 'Publish & share', text: 'Get a clean link like /event/techfest-2027 and watch registrations roll in.' },
];

const TEMPLATE_DEMO = [
  { key: 'aurora', label: 'Aurora', image: 'photo-1540575467063-178a50c2df87' },
  { key: 'spotlight', label: 'Spotlight', image: 'photo-1559136555-9303baea8ebd' },
  { key: 'minimal', label: 'Minimal', image: 'photo-1517245386807-bb43f82c33c4' },
];
const SWATCHES = ['#2F6BFF', '#7C3AED', '#0F766E', '#E11D48', '#F59E0B'];

function TemplateShowcase() {
  const [tpl, setTpl] = useState('aurora');
  const [color, setColor] = useState(SWATCHES[0]);
  const active = TEMPLATE_DEMO.find((t) => t.key === tpl);

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
      <motion.div {...fadeUp}>
        <p className="eyebrow">Landing page builder</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px] sm:leading-[1.1]">
          Your event page, designed in minutes. <span className="text-gradient">No code.</span>
        </h2>
        <p className="mt-4 text-lg text-ink-muted">Three hand-crafted templates, ten section types, drag-and-drop ordering and full control over colours and fonts. Try it:</p>

        <div className="mt-8 space-y-6">
          <div>
            <p className="mb-2.5 text-sm font-bold text-ink">Template</p>
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {TEMPLATE_DEMO.map((t) => (
                <button key={t.key} onClick={() => setTpl(t.key)} className={clsx('relative rounded-lg px-4 py-2 text-sm font-semibold transition', tpl === t.key ? 'text-ink' : 'text-ink-muted hover:text-ink')}>
                  {tpl === t.key && <motion.span layoutId="tpl-pill" className="absolute inset-0 rounded-lg bg-white shadow-soft" transition={{ type: 'spring', damping: 26, stiffness: 300 }} />}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2.5 text-sm font-bold text-ink">Brand colour</p>
            <div className="flex gap-2.5">
              {SWATCHES.map((c) => (
                <button key={c} onClick={() => setColor(c)} aria-label={`Use ${c}`} className={clsx('h-9 w-9 rounded-full transition', color === c ? 'scale-110 ring-2 ring-offset-2' : 'hover:scale-105')} style={{ background: c, '--tw-ring-color': c }} />
              ))}
            </div>
          </div>
          <ul className="space-y-2.5 pt-2">
            {['About, schedule, speakers, sponsors, venue, FAQs, contact & gallery', 'Reorder with drag-and-drop or up/down buttons', 'Preview on desktop and mobile before you publish'].map((t) => (
              <li key={t} className="flex gap-2.5 text-sm text-ink-soft">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      <motion.div {...fadeUp} className="relative">
        <div className="absolute -inset-6 rounded-[32px] opacity-20 blur-2xl transition-colors duration-500" style={{ background: color }} />
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
          <AnimatePresence mode="wait">
            <motion.div key={tpl} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease }}>
              {tpl === 'aurora' && (
                <div className="relative flex h-[380px] flex-col items-center justify-center overflow-hidden text-center text-white">
                  <img src={img(active.image)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/65" />
                  <div className="absolute -left-10 top-6 h-48 w-48 rounded-full opacity-60 blur-3xl transition-colors duration-500" style={{ background: color }} />
                  <div className="relative px-6">
                    <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest">Conference</span>
                    <h3 className="mt-4 text-4xl font-extrabold">TechFest 2027</h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-white/80">Two days of AI, cloud and product engineering.</p>
                    <span className="mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-bold transition-colors duration-500" style={{ background: color }}>Register now →</span>
                  </div>
                </div>
              )}
              {tpl === 'spotlight' && (
                <div className="grid h-[380px] grid-cols-2 items-center gap-6 bg-slate-50 p-8">
                  <div>
                    <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors duration-500" style={{ background: `${color}22`, color }}>Workshop</span>
                    <h3 className="mt-4 text-3xl font-extrabold leading-tight text-ink">Design Systems Summit</h3>
                    <p className="mt-2 text-sm text-ink-muted">A hands-on day for designers & engineers.</p>
                    <span className="mt-5 inline-flex rounded-xl px-4 py-2 text-sm font-bold text-white transition-colors duration-500" style={{ background: color }}>Register →</span>
                  </div>
                  <div className="relative">
                    <div className="absolute -inset-2 rotate-3 rounded-3xl opacity-50 transition-colors duration-500" style={{ background: color }} />
                    <img src={img(active.image, 700)} alt="" className="relative aspect-[4/5] w-full rounded-2xl object-cover shadow-xl" />
                  </div>
                </div>
              )}
              {tpl === 'minimal' && (
                <div className="h-[380px] bg-[#FBFAF7] p-8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] transition-colors duration-500" style={{ color }}>Meetup — Thu, 24 Jan</p>
                  <h3 className="mt-3 font-serif text-5xl leading-none text-ink">AI Builders Meetup</h3>
                  <div className="mt-5 h-px bg-slate-200" />
                  <img src={img(active.image, 900)} alt="" className="mt-5 h-40 w-full rounded-xl object-cover" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

function ExploreEvents() {
  const [events, setEvents] = useState(null);
  useEffect(() => {
    api.get('/public/events').then((r) => setEvents(r.data.events)).catch(() => setEvents([]));
  }, []);

  if (events && events.length === 0) return null;
  return (
    <section id="events" className="scroll-mt-20 bg-canvas py-24">
      <div className="container-page">
        <motion.div {...fadeUp} className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Happening soon</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Live on Eventora</h2>
          </div>
          <p className="max-w-md text-ink-muted">Real event pages built with the page builder. Open one and register to see the full flow.</p>
        </motion.div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {!events &&
            [0, 1, 2].map((k) => <Skeleton key={k} className="h-80" />)}
          {events?.map((e, k) => (
            <motion.div key={e._id} {...fadeUp} transition={{ ...fadeUp.transition, delay: k * 0.08 }}>
              <Link to={`/event/${e.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                <div className="relative h-48 overflow-hidden">
                  {e.banner ? (
                    <img src={assetUrl(e.banner)} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-brand-500 to-grape" />
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink shadow">{e.category}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{fmtDate(e.startsAt)}</p>
                  <h3 className="mt-1.5 text-lg font-bold text-ink">{e.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{e.tagline}</p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-ink-muted">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {e.mode === 'online' ? 'Online' : e.venue?.city}</span>
                    <span className="flex items-center gap-1 text-brand-600">Register <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="overflow-x-hidden">
      <PublicHeader />

      {/* HERO */}
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div className="dot-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="absolute -top-40 left-1/2 -z-10 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-200/60 via-violet-200/50 to-orange-100/60 blur-3xl" />
        <div className="container-page grid items-center gap-16 pb-28 pt-16 lg:grid-cols-2 lg:pt-24">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 py-1 pl-1 pr-3 text-xs font-semibold text-ink-soft shadow-soft backdrop-blur">
              <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">New</span>
              QR tickets & PDF passes for every attendee
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.05 }} className="mt-6 text-[44px] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-[68px]">
              Run events people <span className="text-gradient">remember.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.15 }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              Eventora gives your organization a beautiful event page, a registration form that asks exactly what you need, and a live dashboard of everyone who is coming. Free registrations, zero code.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.25 }} className="mt-9 flex flex-wrap gap-3">
              <Button to="/signup" size="lg" iconRight={ArrowRight}>Create your first event</Button>
              <Button to="/event/techfest-2027" size="lg" variant="secondary" icon={MousePointerClick}>See a live event page</Button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink-muted">
              {['Free forever for community events', 'No credit card', 'Mobile-ready pages'].map((t) => (
                <span key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-mint" /> {t}</span>
              ))}
            </motion.div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* MARQUEE */}
      <section className="border-y border-slate-100 bg-white py-6">
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-marquee gap-10">
            {[...Array(2)].flatMap((_, r) =>
              ['Tech conferences', 'Hackathons', 'College fests', 'Design workshops', 'Webinars', 'Music festivals', 'Startup meetups', 'Alumni reunions', 'Sports tournaments', 'Book clubs'].map((t) => (
                <span key={`${r}-${t}`} className="flex items-center gap-3 text-lg font-bold text-slate-300">
                  <Sparkles className="h-4 w-4 text-brand-300" /> {t}
                </span>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 py-24">
        <div className="container-page">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Everything in one place</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px] sm:leading-[1.1]">From the first idea to the last check-in</h2>
            <p className="mt-4 text-lg text-ink-muted">One platform replaces the website builder, the form tool and the spreadsheet.</p>
          </motion.div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, k) => (
              <motion.div key={f.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: k * 0.06 }} whileHover={{ y: -6 }} className="group card relative overflow-hidden p-7">
                <div className={clsx('absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition duration-500 group-hover:opacity-20', f.tone)} />
                <span className={clsx('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft', f.tone)}>
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BUILDER SHOWCASE */}
      <section id="builder" className="scroll-mt-20 overflow-hidden bg-gradient-to-b from-white to-brand-50/50 py-24">
        <div className="container-page">
          <TemplateShowcase />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-20 py-24">
        <div className="container-page">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Live in four steps</h2>
          </motion.div>
          <div className="relative mt-16 grid gap-8 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent md:block" />
            {STEPS.map((s, k) => (
              <motion.div key={s.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: k * 0.1 }} className="relative text-center">
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-100 bg-white text-brand-600 shadow-soft">
                  <s.icon className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">{k + 1}</span>
                </span>
                <h3 className="mt-5 font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ExploreEvents />

      {/* CTA */}
      <section className="py-24">
        <div className="container-page">
          <motion.div {...fadeUp} className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-16 text-center sm:px-16">
            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" />
            <div className="absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-coral/30 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">Your next event starts here.</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">Create an organization, publish a page and share the link — all before your coffee gets cold.</p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button to="/signup" size="lg" iconRight={ArrowRight}>Get started free</Button>
                <Button to="/login" size="lg" variant="secondary" icon={Download} className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20">
                  Try the demo account
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
