import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Coffee, ExternalLink, Gift, Globe, Heart, Mail, MapPin, Mic, Minus, Navigation, Phone, Plus, Rocket, Sparkles, Star, Trophy, Users,
} from 'lucide-react';
import { assetUrl } from '../../lib/api';
import { safeUrl, youtubeEmbed } from './theme';

export const HIGHLIGHT_ICON_MAP = { sparkles: Sparkles, users: Users, trophy: Trophy, mic: Mic, rocket: Rocket, heart: Heart, star: Star, gift: Gift, coffee: Coffee, globe: Globe };

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
};

function SectionHeading({ title, index, template }) {
  if (!title) return null;
  if (template === 'minimal') {
    return (
      <div className="mb-10 flex items-baseline gap-4 border-b pb-4" style={{ borderColor: 'var(--ev-border)' }}>
        <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--ev-primary)' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <h2 className="text-3xl sm:text-4xl" style={{ fontFamily: 'var(--ev-heading)' }}>{title}</h2>
      </div>
    );
  }
  if (template === 'spotlight') {
    return (
      <div className="mb-10">
        <span className="mb-3 block h-1.5 w-12 rounded-full" style={{ background: 'var(--ev-accent)' }} />
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--ev-heading)' }}>{title}</h2>
      </div>
    );
  }
  return (
    <div className="mb-12 text-center">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--ev-heading)' }}>{title}</h2>
      <span className="mx-auto mt-4 block h-1 w-14 rounded-full" style={{ background: 'linear-gradient(90deg,var(--ev-primary),var(--ev-accent))' }} />
    </div>
  );
}

const card = { background: 'var(--ev-surface)', border: '1px solid var(--ev-border)', borderRadius: 'var(--ev-radius)' };

/* ------------------------------- sections ------------------------------- */

function About({ data, event }) {
  const video = youtubeEmbed(event.promoVideoUrl);
  const image = safeUrl(data.image);
  return (
    <div className="space-y-12">
      <div className={image ? 'grid items-center gap-10 md:grid-cols-2' : 'mx-auto max-w-3xl'}>
        <p className="whitespace-pre-line text-lg leading-relaxed" style={{ color: 'var(--ev-muted)' }}>
          {data.body || event.description}
        </p>
        {image && (
          <motion.img
            {...reveal}
            src={assetUrl(image)}
            alt=""
            className="aspect-[4/3] w-full object-cover shadow-xl"
            style={{ borderRadius: 'var(--ev-radius)' }}
          />
        )}
      </div>
      {video && (
        <div className="mx-auto max-w-4xl overflow-hidden shadow-2xl" style={{ borderRadius: 'var(--ev-radius)' }}>
          <div className="aspect-video">
            <iframe src={video} title="Event video" className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
          </div>
        </div>
      )}
    </div>
  );
}

function Highlights({ data }) {
  const items = (data.items || []).filter((i) => i.title);
  return (
    <div className={`grid gap-5 sm:grid-cols-2 ${items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((item, i) => {
        const Icon = HIGHLIGHT_ICON_MAP[item.icon] || Sparkles;
        return (
          <motion.div key={i} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} whileHover={{ y: -6 }} className="p-6" style={card}>
            <span className="mb-5 flex h-12 w-12 items-center justify-center" style={{ background: 'var(--ev-primary-soft)', color: 'var(--ev-primary)', borderRadius: 'var(--ev-radius-sm)' }}>
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--ev-heading)' }}>{item.title}</h3>
            {item.text && <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ev-muted)' }}>{item.text}</p>}
          </motion.div>
        );
      })}
    </div>
  );
}

function Schedule({ data }) {
  const items = (data.items || []).filter((i) => i.title);
  return (
    <div className="relative mx-auto max-w-3xl">
      <div className="absolute bottom-2 left-[19px] top-2 w-px sm:left-[107px]" style={{ background: 'var(--ev-border)' }} />
      <ol className="space-y-6">
        {items.map((item, i) => (
          <motion.li key={i} {...reveal} transition={{ ...reveal.transition, delay: i * 0.05 }} className="relative flex gap-5 sm:gap-8">
            <div className="hidden w-20 shrink-0 pt-4 text-right text-sm font-bold tabular-nums sm:block" style={{ color: 'var(--ev-primary)' }}>
              {item.time}
            </div>
            <span className="relative z-10 mt-4 h-[10px] w-[10px] shrink-0 translate-x-[14px] rounded-full ring-4 sm:translate-x-0" style={{ background: 'var(--ev-primary)', '--tw-ring-color': 'var(--ev-primary-soft)' }} />
            <div className="flex-1 p-5" style={card}>
              {item.time && <div className="mb-1 text-xs font-bold sm:hidden" style={{ color: 'var(--ev-primary)' }}>{item.time}</div>}
              <h3 className="font-bold" style={{ fontFamily: 'var(--ev-heading)' }}>{item.title}</h3>
              {item.speaker && (
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--ev-accent)' }}>
                  <Mic className="h-3.5 w-3.5" /> {item.speaker}
                </p>
              )}
              {item.description && <p className="mt-2 text-sm" style={{ color: 'var(--ev-muted)' }}>{item.description}</p>}
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

function Speakers({ data }) {
  const items = (data.items || []).filter((i) => i.name);
  return (
    <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
      {items.map((s, i) => {
        const photo = safeUrl(s.photo);
        const link = safeUrl(s.link);
        const inner = (
          <>
            <div className="relative overflow-hidden" style={{ borderRadius: 'var(--ev-radius)' }}>
              {photo ? (
                <img src={assetUrl(photo)} alt={s.name} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center text-4xl font-bold" style={{ background: 'var(--ev-primary-soft)', color: 'var(--ev-primary)' }}>
                  {s.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition group-hover:opacity-100" />
            </div>
            <h3 className="mt-4 font-bold" style={{ fontFamily: 'var(--ev-heading)' }}>{s.name}</h3>
            <p className="text-sm" style={{ color: 'var(--ev-muted)' }}>{[s.role, s.company].filter(Boolean).join(' · ')}</p>
          </>
        );
        return (
          <motion.div key={i} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} className="group text-center">
            {link ? <a href={link} target="_blank" rel="noreferrer noopener">{inner}</a> : inner}
          </motion.div>
        );
      })}
    </div>
  );
}

function Sponsors({ data }) {
  const items = (data.items || []).filter((i) => i.name);
  const tiers = [...new Set(items.map((s) => s.tier || 'Partners'))];
  return (
    <div className="space-y-10">
      {tiers.map((tier) => (
        <div key={tier}>
          {tiers.length > 1 && <p className="mb-4 text-center text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--ev-muted)' }}>{tier}</p>}
          <div className="flex flex-wrap justify-center gap-4">
            {items.filter((s) => (s.tier || 'Partners') === tier).map((s, i) => {
              const logo = safeUrl(s.logo);
              const url = safeUrl(s.url);
              const body = logo ? (
                <img src={assetUrl(logo)} alt={s.name} className="max-h-10 max-w-[140px] object-contain" />
              ) : (
                <span className="text-lg font-extrabold tracking-tight" style={{ fontFamily: 'var(--ev-heading)' }}>{s.name}</span>
              );
              return (
                <motion.a
                  key={i}
                  href={url || undefined}
                  target="_blank"
                  rel="noreferrer noopener"
                  whileHover={{ y: -4 }}
                  className="flex h-20 min-w-[160px] items-center justify-center px-6 opacity-80 transition hover:opacity-100"
                  style={card}
                >
                  {body}
                </motion.a>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Venue({ data, event }) {
  const address = data.address || [event.venue?.address, event.venue?.city].filter(Boolean).join(', ');
  const mapQuery = encodeURIComponent([data.name, address].filter(Boolean).join(', '));
  return (
    <div className="grid items-stretch gap-6 md:grid-cols-5">
      <div className="flex flex-col justify-center p-7 md:col-span-2" style={card}>
        <span className="mb-5 flex h-12 w-12 items-center justify-center" style={{ background: 'var(--ev-accent-soft)', color: 'var(--ev-accent)', borderRadius: 'var(--ev-radius-sm)' }}>
          <MapPin className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--ev-heading)' }}>{data.name || event.venue?.name}</h3>
        {address && <p className="mt-2 leading-relaxed" style={{ color: 'var(--ev-muted)' }}>{address}</p>}
        {data.directions && (
          <p className="mt-5 flex gap-2 border-t pt-5 text-sm" style={{ color: 'var(--ev-muted)', borderColor: 'var(--ev-border)' }}>
            <Navigation className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--ev-primary)' }} /> {data.directions}
          </p>
        )}
        {mapQuery && (
          <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--ev-primary)' }}>
            Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      {data.showMap !== false && mapQuery && (
        <div className="min-h-[280px] overflow-hidden md:col-span-3" style={{ borderRadius: 'var(--ev-radius)', border: '1px solid var(--ev-border)' }}>
          <iframe title="Venue map" src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} className="h-full min-h-[280px] w-full" loading="lazy" />
        </div>
      )}
    </div>
  );
}

function Gallery({ data }) {
  const images = (data.images || []).map(safeUrl).filter(Boolean);
  return (
    <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4">
      {images.map((src, i) => (
        <motion.div
          key={i}
          {...reveal}
          transition={{ ...reveal.transition, delay: i * 0.05 }}
          className={`overflow-hidden ${i % 5 === 0 ? 'col-span-2 row-span-2' : ''}`}
          style={{ borderRadius: 'var(--ev-radius)' }}
        >
          <img src={assetUrl(src)} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" loading="lazy" />
        </motion.div>
      ))}
    </div>
  );
}

function Faqs({ data }) {
  const items = (data.items || []).filter((i) => i.question);
  const [open, setOpen] = useState(0);
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {items.map((f, i) => (
        <div key={i} style={card} className="overflow-hidden">
          <button className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span style={{ fontFamily: 'var(--ev-heading)' }}>{f.question}</span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: 'var(--ev-primary-soft)', color: 'var(--ev-primary)' }}>
              {open === i ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                <p className="whitespace-pre-line px-6 pb-5 text-sm leading-relaxed" style={{ color: 'var(--ev-muted)' }}>{f.answer}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function Contact({ data }) {
  const rows = [
    data.email && { icon: Mail, label: 'Email', value: data.email, href: `mailto:${data.email}` },
    data.phone && { icon: Phone, label: 'Phone', value: data.phone, href: `tel:${data.phone.replace(/\s/g, '')}` },
    safeUrl(data.website) && { icon: Globe, label: 'Website', value: data.website.replace(/^https?:\/\//, ''), href: safeUrl(data.website) },
  ].filter(Boolean);
  return (
    <div className="mx-auto max-w-4xl">
      {data.note && <p className="mb-8 text-center text-lg" style={{ color: 'var(--ev-muted)' }}>{data.note}</p>}
      <div className={`grid gap-4 ${rows.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {rows.map(({ icon: Icon, label, value, href }) => (
          <motion.a key={label} href={href} target={label === 'Website' ? '_blank' : undefined} rel="noreferrer" whileHover={{ y: -4 }} className="flex items-center gap-4 p-5" style={card}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center" style={{ background: 'var(--ev-primary)', color: 'var(--ev-on-primary)', borderRadius: 'var(--ev-radius-sm)' }}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ev-muted)' }}>{label}</span>
              <span className="block truncate font-semibold">{value}</span>
            </span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

function Custom({ data }) {
  return <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed" style={{ color: 'var(--ev-muted)' }}>{data.body}</p>;
}

const RENDERERS = { about: About, highlights: Highlights, schedule: Schedule, speakers: Speakers, sponsors: Sponsors, venue: Venue, gallery: Gallery, faqs: Faqs, contact: Contact, custom: Custom };

/** Whether a section has enough content to be worth showing. */
export function sectionHasContent(section, event) {
  const d = section.data || {};
  switch (section.type) {
    case 'about': return Boolean(d.body || event.description || event.promoVideoUrl);
    case 'highlights': return (d.items || []).some((i) => i.title);
    case 'schedule': return (d.items || []).some((i) => i.title);
    case 'speakers':
    case 'sponsors': return (d.items || []).some((i) => i.name);
    case 'faqs': return (d.items || []).some((i) => i.question);
    case 'gallery': return (d.images || []).length > 0;
    case 'venue': return Boolean(d.name || d.address || event.venue?.name);
    case 'contact': return Boolean(d.email || d.phone || d.website);
    case 'custom': return Boolean(d.body);
    default: return false;
  }
}

export function EventSection({ section, event, index, template, tinted }) {
  const Renderer = RENDERERS[section.type];
  if (!Renderer) return null;
  return (
    <section id={`section-${section.id}`} className="scroll-mt-20 py-20 sm:py-24" style={tinted ? { background: 'var(--ev-tint)' } : undefined}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div {...reveal}>
          <SectionHeading title={section.title} index={index} template={template} />
        </motion.div>
        <Renderer data={section.data || {}} event={event} />
      </div>
    </section>
  );
}
