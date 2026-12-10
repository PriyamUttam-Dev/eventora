import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import {
  ArrowRight, BarChart3, CalendarDays, CheckCircle2, FormInput, LayoutDashboard, LayoutTemplate,
  MousePointerClick, QrCode, ShieldCheck, Ticket, Users,
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Footer } from '../components/layout/Footer';
import { Button, Skeleton } from '../components/ui';
import { BackgroundRippleEffect } from '../components/aceternity/background-ripple-effect';
import { FlipWords } from '../components/aceternity/flip-words';
import { AnimatedTooltip } from '../components/aceternity/animated-tooltip';
import { ContainerScroll } from '../components/aceternity/container-scroll-animation';
import { BentoGrid, BentoGridItem } from '../components/aceternity/bento-grid';
import { Timeline } from '../components/aceternity/timeline';
import { InfiniteMovingCards } from '../components/aceternity/infinite-moving-cards';
import { FocusCards } from '../components/aceternity/focus-cards';
import { api, assetUrl } from '../lib/api';
import { fmtDate } from '../lib/format';
import { EVENT_KINDS, ORGANIZER_FACES, TESTIMONIALS, unsplash as img } from '../lib/marketing';

const ease = [0.16, 1, 0.3, 1];
const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.7, ease } };

function SectionTitle({ eyebrow, title, text, className }) {
  return (
    <motion.div {...fadeUp} className={clsx('mx-auto max-w-2xl text-center', className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-[42px] sm:leading-[1.1]">{title}</h2>
      {text && <p className="mt-4 text-lg text-neutral-600">{text}</p>}
    </motion.div>
  );
}

/* ----------------------------- hero ----------------------------- */
function Hero() {
  return (
    <section className="relative flex min-h-[44rem] flex-col items-center justify-start overflow-hidden pt-36">
      <BackgroundRippleEffect rows={10} cols={30} />
      <div className="pointer-events-none relative z-10 mx-auto max-w-4xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto mx-auto inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-medium text-neutral-700 shadow-input"
        >
          <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">New</span>
          QR tickets & PDF passes for every attendee
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.05 }}
          className="mt-7 text-[42px] font-bold leading-[1.05] tracking-tight text-neutral-900 sm:text-6xl lg:text-7xl"
        >
          Run events people
          <br />
          <FlipWords words={EVENT_KINDS} className="px-0 text-brand-600" />
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600"
        >
          A beautiful event page, a registration form that asks exactly what you need, and a live dashboard of everyone who is coming. Free registrations,
          zero code.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.25 }}
          className="pointer-events-auto mt-9 flex flex-wrap justify-center gap-3"
        >
          <Button to="/signup" size="lg" iconRight={ArrowRight}>Create your first event</Button>
          <Button to="/event/techfest-2027" size="lg" variant="secondary" icon={MousePointerClick}>See a live event page</Button>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="pointer-events-auto mt-12 flex flex-col items-center gap-3">
          <AnimatedTooltip items={ORGANIZER_FACES} size="h-11 w-11" />
          <p className="pl-3 text-sm text-neutral-500">Loved by fest teams, communities and studios</p>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- dashboard preview shown inside the scroll tablet ---------------- */
function DashboardMock() {
  const bars = [32, 45, 38, 60, 52, 74, 66, 88, 80, 96, 70, 84, 92, 100];
  const people = [
    ['Ananya Iyer', 'Student Pass', '2m'],
    ['Rohan Mehta', 'General', '6m'],
    ['Kiara Nair', 'VIP', '11m'],
    ['Dev Kapoor', 'General', '18m'],
  ];
  return (
    <div className="flex h-full w-full bg-neutral-50 text-left">
      <div className="hidden w-14 shrink-0 flex-col items-center gap-4 border-r border-neutral-200 bg-white py-5 md:flex">
        <span className="h-7 w-7 rounded-md bg-neutral-900" />
        {[LayoutDashboard, CalendarDays, Users, BarChart3].map((I, k) => (
          <I key={k} className={clsx('h-5 w-5', k === 0 ? 'text-neutral-900' : 'text-neutral-400')} />
        ))}
      </div>
      <div className="flex-1 overflow-hidden p-4 md:p-7">
        <p className="text-xs font-medium text-neutral-500">Thu, 10 Dec</p>
        <h3 className="text-lg font-bold text-neutral-900 md:text-2xl">Good afternoon, Nimbus</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[['Total events', '4'], ['Active', '3'], ['Registrations', '1,284'], ['Seats left', '302']].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-white p-3 shadow-input">
              <p className="text-[11px] font-medium text-neutral-500">{l}</p>
              <p className="mt-1 text-xl font-bold text-neutral-900">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-[1.6fr_1fr]">
          <div className="rounded-lg bg-white p-4 shadow-input">
            <p className="text-sm font-semibold text-neutral-900">Registrations, last 14 days</p>
            <div className="mt-4 flex h-36 items-end gap-1.5 md:h-52">
              {bars.map((h, k) => (
                <motion.span
                  key={k}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: k * 0.04, duration: 0.5, ease }}
                  className={clsx('flex-1 rounded-t', k === bars.length - 1 ? 'bg-brand-600' : 'bg-neutral-200')}
                />
              ))}
            </div>
          </div>
          <div className="hidden rounded-lg bg-white p-4 shadow-input md:block">
            <p className="text-sm font-semibold text-neutral-900">Recent registrations</p>
            <ul className="mt-3 space-y-3">
              {people.map(([n, t, m]) => (
                <li key={n} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-[11px] font-bold text-white">
                    {n.split(' ').map((w) => w[0]).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-neutral-900">{n}</p>
                    <p className="text-[11px] text-neutral-500">{t}</p>
                  </div>
                  <span className="text-[11px] text-neutral-400">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- features (bento) ----------------------------- */
const Placeholder = ({ children, className }) => (
  <div className={clsx('flex h-full min-h-[6rem] w-full flex-1 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50 dot-grid', className)}>{children}</div>
);

const FEATURES = [
  {
    title: 'No-code landing pages',
    description: 'Pick a template, add speakers, schedule and FAQs, drag sections into order and style colours and fonts with a live preview.',
    icon: LayoutTemplate,
    className: 'md:col-span-2',
    header: (
      <Placeholder className="items-end gap-3 p-4">
        <img src={img('photo-1540575467063-178a50c2df87', 600)} alt="" className="h-full w-2/5 rounded-md object-cover shadow-input" />
        <div className="flex flex-1 flex-col gap-2 self-center">
          <div className="h-3 w-3/4 rounded bg-neutral-300" />
          <div className="h-2 w-full rounded bg-neutral-200" />
          <div className="h-2 w-5/6 rounded bg-neutral-200" />
          <div className="mt-2 h-7 w-28 rounded-md bg-neutral-900" />
        </div>
      </Placeholder>
    ),
  },
  {
    title: 'Dynamic registration forms',
    description: 'Ten field types with required flags, options and min/max rules.',
    icon: FormInput,
    header: (
      <Placeholder className="flex-col justify-center gap-2 p-4">
        {['Full name', 'College', 'T-shirt size'].map((l) => (
          <div key={l} className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-[11px] text-neutral-500 shadow-input">{l}</div>
        ))}
      </Placeholder>
    ),
  },
  {
    title: 'Tickets & capacity',
    description: 'Per-category limits, an overall cap and a registration window. Stops automatically when full.',
    icon: Ticket,
    header: (
      <Placeholder className="flex-col justify-center gap-3 p-4">
        {[['General', 64], ['Student', 82], ['VIP', 100]].map(([n, p]) => (
          <div key={n}>
            <div className="mb-1 flex justify-between text-[11px] font-medium text-neutral-600">
              <span>{n}</span>
              <span>{p === 100 ? 'Sold out' : `${p}%`}</span>
            </div>
            <div className="h-1.5 rounded-full bg-neutral-200">
              <motion.div initial={{ width: 0 }} whileInView={{ width: `${p}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h-full rounded-full bg-neutral-900" />
            </div>
          </div>
        ))}
      </Placeholder>
    ),
  },
  {
    title: 'QR tickets & emails',
    description: 'A unique ID, a confirmation email and a PDF ticket with a QR code for every attendee.',
    icon: QrCode,
    header: (
      <Placeholder className="items-center justify-center">
        <div className="rotate-3 rounded-xl bg-white p-3 shadow-input transition duration-300 group-hover/bento:rotate-0">
          <QrCode className="h-14 w-14 text-neutral-900" />
          <p className="mt-1 text-center font-mono text-[10px] font-bold text-neutral-700">EVT-7KQ2M9</p>
        </div>
      </Placeholder>
    ),
  },
  {
    title: 'Live dashboard & CSV export',
    description: 'Registrations over time and per category. Search, filter and export participants, with every custom question as a column.',
    icon: BarChart3,
    header: (
      <Placeholder className="h-32 flex-none items-end gap-1.5 px-4 pt-6">
        {[40, 55, 48, 70, 62, 85, 78, 96].map((h, k) => (
          <motion.span key={k} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: k * 0.05, duration: 0.5 }} className="flex-1 rounded-t bg-neutral-300 group-hover/bento:bg-neutral-900" />
        ))}
      </Placeholder>
    ),
  },
  {
    title: 'Secure by design',
    description: 'Hashed passwords, httpOnly sessions and strict server-side checks. Every organization only sees its own data.',
    icon: ShieldCheck,
    className: 'md:col-span-2',
    header: (
      <Placeholder className="items-center justify-center gap-3 p-4">
        {['bcrypt', 'httpOnly JWT', 'Rate limits', 'Tenant isolation'].map((t) => (
          <span key={t} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-input">{t}</span>
        ))}
      </Placeholder>
    ),
  },
];

/* ----------------------------- template showcase ----------------------------- */
const TEMPLATE_DEMO = [
  { key: 'aurora', label: 'Aurora', image: 'photo-1540575467063-178a50c2df87' },
  { key: 'spotlight', label: 'Spotlight', image: 'photo-1559136555-9303baea8ebd' },
  { key: 'minimal', label: 'Minimal', image: 'photo-1517245386807-bb43f82c33c4' },
];
const SWATCHES = ['#2563EB', '#7C3AED', '#0F766E', '#E11D48', '#171717'];

function TemplateShowcase() {
  const [tpl, setTpl] = useState('aurora');
  const [color, setColor] = useState(SWATCHES[0]);
  const active = TEMPLATE_DEMO.find((t) => t.key === tpl);

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
      <motion.div {...fadeUp}>
        <p className="eyebrow">Landing page builder</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-[42px] sm:leading-[1.1]">Your event page, designed in minutes. No code.</h2>
        <p className="mt-4 text-lg text-neutral-600">Three templates, ten section types, drag-and-drop ordering and full control over colours and fonts. Try it:</p>

        <div className="mt-8 space-y-6">
          <div>
            <p className="mb-2.5 text-sm font-semibold text-neutral-900">Template</p>
            <div className="inline-flex rounded-lg bg-neutral-100 p-1">
              {TEMPLATE_DEMO.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTpl(t.key)}
                  className={clsx('relative rounded-md px-4 py-2 text-sm font-medium transition', tpl === t.key ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-900')}
                >
                  {tpl === t.key && <motion.span layoutId="tpl-pill" className="absolute inset-0 rounded-md bg-white shadow-input" transition={{ type: 'spring', damping: 26, stiffness: 300 }} />}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2.5 text-sm font-semibold text-neutral-900">Brand colour</p>
            <div className="flex gap-2.5">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  aria-label={`Use ${c}`}
                  className={clsx('h-8 w-8 rounded-full transition', color === c ? 'scale-110 ring-2 ring-neutral-900 ring-offset-2' : 'hover:scale-105')}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <ul className="space-y-2.5 pt-2">
            {['About, schedule, speakers, sponsors, venue, FAQs, contact & gallery', 'Reorder with drag-and-drop', 'Preview on desktop and mobile before you publish'].map((t) => (
              <li key={t} className="flex gap-2.5 text-sm text-neutral-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      <motion.div {...fadeUp} className="relative">
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-lift">
          <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
            <span className="ml-3 flex-1 truncate rounded-md bg-neutral-50 px-3 py-1 text-[11px] font-medium text-neutral-500">eventora.app/event/techfest-2027</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={tpl} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease }}>
              {tpl === 'aurora' && (
                <div className="relative flex h-[380px] flex-col items-center justify-center overflow-hidden bg-neutral-950 text-center text-white">
                  <img src={img(active.image)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
                  <div className="relative px-6">
                    <span className="rounded-full border border-white/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest">Conference</span>
                    <h3 className="mt-4 text-4xl font-bold">TechFest 2027</h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-white/80">Two days of AI, cloud and product engineering.</p>
                    <span className="mt-6 inline-flex rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors duration-500" style={{ background: color }}>Register now →</span>
                  </div>
                </div>
              )}
              {tpl === 'spotlight' && (
                <div className="grid h-[380px] grid-cols-2 items-center gap-6 bg-neutral-50 p-8">
                  <div>
                    <span className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest transition-colors duration-500" style={{ background: `${color}1a`, color }}>Workshop</span>
                    <h3 className="mt-4 text-3xl font-bold leading-tight text-neutral-900">Design Systems Summit</h3>
                    <p className="mt-2 text-sm text-neutral-500">A hands-on day for designers & engineers.</p>
                    <span className="mt-5 inline-flex rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors duration-500" style={{ background: color }}>Register →</span>
                  </div>
                  <img src={img(active.image, 700)} alt="" className="aspect-[4/5] w-full rounded-xl object-cover shadow-input" />
                </div>
              )}
              {tpl === 'minimal' && (
                <div className="h-[380px] bg-[#FBFAF7] p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] transition-colors duration-500" style={{ color }}>Meetup — Thu, 24 Jan</p>
                  <h3 className="mt-3 font-serif text-5xl leading-none text-neutral-900">AI Builders Meetup</h3>
                  <div className="mt-5 h-px bg-neutral-200" />
                  <img src={img(active.image, 900)} alt="" className="mt-5 h-40 w-full rounded-lg object-cover" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

/* ----------------------------- how it works (timeline) ----------------------------- */
const STEP_IMG = 'h-40 w-full rounded-lg object-cover shadow-input md:h-56';
const STEPS = [
  {
    title: 'Sign up',
    content: (
      <div>
        <p className="mb-6 max-w-lg text-sm text-neutral-700 md:text-base">
          Create your organization with a logo and a short description. Your private dashboard is ready instantly, and no one else can see your events or attendees.
        </p>
        <img src={img('photo-1522071820081-009f0129c71c', 900)} alt="" className={STEP_IMG} loading="lazy" />
      </div>
    ),
  },
  {
    title: 'Create',
    content: (
      <div>
        <p className="mb-6 max-w-lg text-sm text-neutral-700 md:text-base">
          A guided 5-step wizard covers details, date & venue, organizer contacts, media and ticket categories, with validation at every step.
        </p>
        <div className="grid max-w-lg grid-cols-5 gap-2">
          {['Basics', 'Date', 'Organizer', 'Media', 'Tickets'].map((s, k) => (
            <div key={s} className="rounded-md bg-white p-2 text-center text-[11px] font-medium text-neutral-700 shadow-input">
              <span className="mx-auto mb-1 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">{k + 1}</span>
              {s}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Design',
    content: (
      <div>
        <p className="mb-6 max-w-lg text-sm text-neutral-700 md:text-base">
          Choose a template, drag sections into order, pick colours and fonts, and decide what to ask attendees in the form builder.
        </p>
        <img src={img('photo-1559136555-9303baea8ebd', 900)} alt="" className={STEP_IMG} loading="lazy" />
      </div>
    ),
  },
  {
    title: 'Publish',
    content: (
      <div>
        <p className="mb-6 max-w-lg text-sm text-neutral-700 md:text-base">
          Share a clean link like <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">/event/techfest-2027</span> and watch registrations, emails and QR tickets go out.
        </p>
        <img src={img('photo-1505373877841-8d25f7d46678', 900)} alt="" className={STEP_IMG} loading="lazy" />
      </div>
    ),
  },
];

/* ----------------------------- explore events ----------------------------- */
function ExploreEvents() {
  const [events, setEvents] = useState(null);
  useEffect(() => {
    api.get('/public/events').then((r) => setEvents(r.data.events)).catch(() => setEvents([]));
  }, []);

  if (events && events.length === 0) return null;
  const cards = (events || []).slice(0, 6).map((e) => ({
    to: `/event/${e.slug}`,
    title: e.name,
    src: e.banner ? assetUrl(e.banner) : img('photo-1505373877841-8d25f7d46678', 900),
    meta: `${fmtDate(e.startsAt)} · ${e.category}`,
    subtitle: e.mode === 'online' ? 'Online' : e.venue?.city,
  }));

  return (
    <section id="events" className="scroll-mt-24 py-24">
      <div className="container-page">
        <SectionTitle eyebrow="Happening soon" title="Live on Eventora" text="Real event pages built with the page builder. Open one and register to see the full flow." />
        <div className="mt-14">
          {!events ? (
            <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
              {[0, 1, 2].map((k) => <Skeleton key={k} className="h-80" />)}
            </div>
          ) : (
            <FocusCards cards={cards} />
          )}
        </div>
      </div>
    </section>
  );
}

const darkGrid = {
  backgroundSize: '40px 40px',
  backgroundImage: 'linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)',
};

export default function Home() {
  return (
    <div className="overflow-x-hidden bg-white">
      <PublicHeader />
      <Hero />

      {/* DASHBOARD PREVIEW */}
      <section className="-mt-24 hidden sm:block">
        <ContainerScroll
          titleComponent={
            <>
              <p className="eyebrow">For organizers</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 md:text-5xl">
                Everyone who is coming,
                <br />
                <span className="mt-1 block text-5xl leading-none md:text-[5.5rem]">on one dashboard</span>
              </h2>
            </>
          }
        >
          <DashboardMock />
        </ContainerScroll>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-24 py-24 sm:-mt-24">
        <div className="container-page">
          <SectionTitle eyebrow="Everything in one place" title="From the first idea to the last check-in" text="One platform replaces the website builder, the form tool and the spreadsheet." />
          <BentoGrid className="mt-14">
            {FEATURES.map((f) => (
              <BentoGridItem
                key={f.title}
                title={f.title}
                description={f.description}
                header={f.header}
                className={f.className}
                icon={<f.icon className="h-4 w-4 text-neutral-500" />}
              />
            ))}
          </BentoGrid>
        </div>
      </section>

      {/* BUILDER SHOWCASE */}
      <section id="builder" className="scroll-mt-24 border-y border-neutral-100 bg-neutral-50 py-24">
        <div className="container-page">
          <TemplateShowcase />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-24 pt-16">
        <Timeline
          title="Live in four steps"
          description="From sign-up to a published page with a working registration form, usually in one sitting."
          data={STEPS}
        />
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-neutral-100 py-20">
        <SectionTitle eyebrow="Organizers say" title="Less admin, better events" />
        <div className="mt-10 flex flex-col items-center">
          <InfiniteMovingCards items={TESTIMONIALS} direction="right" speed="slow" />
        </div>
      </section>

      <ExploreEvents />

      {/* CTA */}
      <section className="pb-24">
        <div className="container-page">
          <motion.div {...fadeUp} className="relative overflow-hidden rounded-3xl bg-neutral-950 px-6 py-16 text-center sm:px-16">
            <div className="absolute inset-0 opacity-60" style={darkGrid} />
            <div className="pointer-events-none absolute inset-0 bg-neutral-950 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">Your next event starts here.</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-400">Create an organization, publish a page and share the link before your coffee gets cold.</p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button to="/signup" size="lg" variant="secondary" iconRight={ArrowRight}>Get started free</Button>
                <Button to="/login" size="lg" variant="ghost" className="!text-white hover:!bg-white/10">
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
