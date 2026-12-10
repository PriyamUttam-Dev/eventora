import { nanoid } from 'nanoid';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Organization } from '../models/Organization.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { defaultFormFields, defaultLanding } from './defaults.js';
import { generateRegistrationId } from '../utils/helpers.js';

const img = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const person = (g, n) => `https://randomuser.me/api/portraits/${g}/${n}.jpg`;
const DAY = 86400000;

/** Creates the platform admin from env vars if it doesn't exist yet. */
export async function ensureAdmin() {
  const exists = await Admin.exists({ email: env.ADMIN_EMAIL.toLowerCase() });
  if (!exists) {
    await Admin.create({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
    console.log(`[seed] Admin account created: ${env.ADMIN_EMAIL}`);
  }
}

function at(daysFromNow, hour, minute = 0) {
  const d = new Date(Date.now() + daysFromNow * DAY);
  d.setHours(hour, minute, 0, 0);
  return d;
}

const sec = (type, title, data, visible = true) => ({ id: nanoid(8), type, title, visible, data });

const FIRST = ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Kabir', 'Isha', 'Vivaan', 'Meera', 'Arjun', 'Saanvi', 'Neel', 'Tara', 'Dev', 'Kiara', 'Reyansh', 'Myra', 'Aditya', 'Zara', 'Ishaan', 'Anika'];
const LAST = ['Sharma', 'Iyer', 'Patel', 'Reddy', 'Gupta', 'Nair', 'Mehta', 'Kapoor', 'Das', 'Joshi', 'Rao', 'Singh'];
const COLLEGES = ['IIT Bombay', 'NIT Trichy', 'BITS Pilani', 'VIT Vellore', 'DTU Delhi', 'Manipal Institute of Technology'];

async function addRegistrations(event, count, spreadDays, extra = () => ({})) {
  const docs = [];
  for (let i = 0; i < count; i += 1) {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7) % LAST.length];
    // Weighted towards the active tickets so per-category numbers look realistic.
    const ticket = event.tickets[i % 5 === 0 && event.tickets[2] ? 2 : i % 3 === 0 && event.tickets[1] ? 1 : 0];
    const values = {
      fullName: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      phone: `+91 98${String(10000000 + i * 7919).slice(0, 8)}`,
      ...extra(i),
    };
    const createdAt = new Date(Date.now() - Math.floor(Math.random() * spreadDays * DAY) - Math.random() * 3600000);
    docs.push({
      registrationId: generateRegistrationId(),
      event: event._id,
      organization: event.organization,
      ticket: { ticketId: ticket._id, name: ticket.name },
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      answers: values,
      emailStatus: 'sent',
      createdAt,
      updatedAt: createdAt,
    });
    ticket.sold += 1;
  }
  await Registration.insertMany(docs, { timestamps: false });
  event.registeredCount = count;
  await event.save();
}

/** Demo organizations, events and registrations so the app looks alive on first run. */
export async function seedDemoData({ onlyIfEmpty = false } = {}) {
  if (onlyIfEmpty && (await Organization.estimatedDocumentCount()) > 0) return;
  console.log('[seed] Creating demo data...');

  const org = await Organization.create({
    name: 'Nimbus Tech Community',
    email: 'demo@eventora.dev',
    phone: '+91 98765 43210',
    password: 'Demo@1234',
    emailVerified: true,
    description: 'A community of 12,000+ developers, designers and founders running conferences, hackathons and meetups across India.',
    website: 'https://example.com',
  });
  const arts = await Organization.create({
    name: 'Lumen Arts Collective',
    email: 'arts@eventora.dev',
    phone: '+91 99887 76655',
    password: 'Demo@1234',
    emailVerified: true,
    description: 'Independent music and arts collective.',
  });

  /* ---------- 1. Flagship conference (Aurora template, rich content) ---------- */
  const techfest = new Event({
    organization: org._id,
    name: 'TechFest 2027',
    slug: 'techfest-2027',
    tagline: 'Two days of AI, cloud and product engineering with the people building it.',
    description:
      'TechFest is the flagship conference of the Nimbus community. Expect deep-dive talks on applied AI, platform engineering and product design, hands-on workshops, a startup expo and plenty of time to meet the people behind the tools you use every day.',
    category: 'Conference',
    startsAt: at(32, 9, 30),
    endsAt: at(33, 18),
    mode: 'hybrid',
    venue: { name: 'Bangalore International Exhibition Centre', address: 'Tumkur Road, Madavara', city: 'Bengaluru' },
    organizer: { name: 'Nimbus Tech Community', email: 'hello@nimbus.example', phone: '+91 98765 43210' },
    contact: { email: 'techfest@nimbus.example', phone: '+91 98765 43210', website: 'https://example.com' },
    banner: img('photo-1540575467063-178a50c2df87'),
    gallery: [img('photo-1505373877841-8d25f7d46678', 900), img('photo-1515187029135-18ee286d815b', 900), img('photo-1528605248644-14dd04022da1', 900)],
    tickets: [
      { name: 'General', description: 'Access to all talks and the expo floor.', quantity: 200 },
      { name: 'Student Pass', description: 'Valid college ID required at entry.', quantity: 150 },
      { name: 'VIP', description: 'Front-row seating, speaker dinner and swag kit.', quantity: 30 },
    ],
    maxRegistrations: 350,
    registrationOpensAt: new Date(Date.now() - 20 * DAY),
    registrationClosesAt: at(31, 23, 59),
    status: 'published',
    publishedAt: new Date(Date.now() - 20 * DAY),
    formFields: [
      ...defaultFormFields(),
      { key: 'college', label: 'College / Company', type: 'text', required: false, placeholder: 'Where do you study or work?' },
      { key: 'role', label: 'You are a...', type: 'select', required: true, options: ['Student', 'Developer', 'Designer', 'Founder', 'Other'] },
      { key: 'interests', label: 'Tracks you are interested in', type: 'checkbox', required: false, options: ['AI & ML', 'Cloud & DevOps', 'Product & Design', 'Startups'] },
    ],
  });
  techfest.landing = {
    ...defaultLanding(techfest),
    hero: {
      heading: 'TechFest 2027',
      subheading: 'Two days of AI, cloud and product engineering with the people building it. 40+ speakers · 6 workshops · 1 startup expo.',
      ctaLabel: 'Claim your free pass',
      bannerImage: techfest.banner,
      overlay: 60,
    },
    sections: [
      sec('about', 'About TechFest', { body: techfest.description, image: img('photo-1475721027785-f74eccf877e2', 1000) }),
      sec('highlights', 'Why you should be there', {
        items: [
          { icon: 'mic', title: '40+ talks', text: 'Engineers from product companies share what actually worked in production.' },
          { icon: 'sparkles', title: 'Hands-on workshops', text: 'Build an AI agent, ship a design system, tune a Kubernetes cluster.' },
          { icon: 'users', title: '3,000 attendees', text: 'The largest gathering of builders in South India.' },
          { icon: 'trophy', title: 'Startup expo', text: '50 early-stage startups demoing live, plus a ₹5L pitch prize.' },
        ],
      }),
      sec('schedule', 'Day 1 schedule', {
        items: [
          { time: '09:30', title: 'Registration & breakfast', description: 'Pick up your badge and swag kit.', speaker: '' },
          { time: '10:30', title: 'Keynote: Shipping AI that users trust', description: 'What we learned taking LLM features to 10M users.', speaker: 'Priya Raman' },
          { time: '12:00', title: 'Panel: The future of platform engineering', description: '', speaker: 'Arjun Menon, Sara Thomas' },
          { time: '14:00', title: 'Workshops (parallel tracks)', description: 'AI agents · Design systems · Observability', speaker: '' },
          { time: '17:00', title: 'Startup pitch finals', description: 'Top 8 startups pitch to a live jury.', speaker: '' },
        ],
      }),
      sec('speakers', 'Speakers', {
        items: [
          { name: 'Priya Raman', role: 'VP Engineering', company: 'Cloudline', photo: person('women', 44), bio: '' },
          { name: 'Arjun Menon', role: 'Principal Engineer', company: 'Stackbase', photo: person('men', 32), bio: '' },
          { name: 'Sara Thomas', role: 'Head of Design', company: 'Kite Labs', photo: person('women', 68), bio: '' },
          { name: 'Rahul Verma', role: 'Founder & CEO', company: 'Orbit AI', photo: person('men', 75), bio: '' },
        ],
      }),
      sec('sponsors', 'Sponsors', {
        items: [
          { name: 'Cloudline', tier: 'Platinum', logo: '', url: 'https://example.com' },
          { name: 'Stackbase', tier: 'Gold', logo: '', url: 'https://example.com' },
          { name: 'Kite Labs', tier: 'Gold', logo: '', url: 'https://example.com' },
          { name: 'Orbit AI', tier: 'Silver', logo: '', url: 'https://example.com' },
          { name: 'Pixelworks', tier: 'Silver', logo: '', url: 'https://example.com' },
        ],
      }),
      sec('venue', 'Venue', {
        name: 'Bangalore International Exhibition Centre',
        address: 'Tumkur Road, Madavara, Bengaluru, Karnataka 562123',
        directions: 'Nearest metro: Madavara (Green Line). Free shuttles from the metro every 15 minutes.',
        showMap: true,
      }),
      sec('gallery', 'From last year', { images: techfest.gallery }),
      sec('faqs', 'FAQs', {
        items: [
          { question: 'Is TechFest free?', answer: 'Yes. All passes are free, but seats are limited, so register early.' },
          { question: 'Can I attend online?', answer: 'Keynotes are streamed live. Workshops are in-person only.' },
          { question: 'Do I need to print my ticket?', answer: 'No, just show the QR code from your confirmation email.' },
        ],
      }),
      sec('contact', 'Get in touch', { email: 'techfest@nimbus.example', phone: '+91 98765 43210', website: 'https://example.com', note: 'Partnership or speaking enquiries are welcome.' }),
    ],
  };
  await techfest.save();
  await addRegistrations(techfest, 46, 14, (i) => ({
    college: COLLEGES[i % COLLEGES.length],
    role: ['Student', 'Developer', 'Designer', 'Founder'][i % 4],
    interests: [['AI & ML'], ['Cloud & DevOps', 'AI & ML'], ['Product & Design'], ['Startups']][i % 4],
  }));

  /* ---------- 2. Workshop (Spotlight template) ---------- */
  const design = new Event({
    organization: org._id,
    name: 'Design Systems Summit',
    slug: 'design-systems-summit',
    tagline: 'A one-day, hands-on summit for designers and front-end engineers.',
    description: 'Learn how leading teams build, document and scale design systems. Bring your laptop: every session ends with a practical exercise.',
    category: 'Workshop',
    startsAt: at(12, 10),
    endsAt: at(12, 17),
    mode: 'offline',
    venue: { name: 'The Hive Coworking', address: 'Road No. 36, Jubilee Hills', city: 'Hyderabad' },
    organizer: { name: 'Nimbus Tech Community', email: 'hello@nimbus.example', phone: '+91 98765 43210' },
    contact: { email: 'design@nimbus.example' },
    banner: img('photo-1559136555-9303baea8ebd'),
    tickets: [
      { name: 'General', quantity: 80 },
      { name: 'Student Pass', quantity: 40 },
    ],
    maxRegistrations: 110,
    status: 'published',
    publishedAt: new Date(Date.now() - 8 * DAY),
    formFields: defaultFormFields(),
  });
  design.landing = defaultLanding(design);
  design.landing.template = 'spotlight';
  design.landing.theme = { ...design.landing.theme, primaryColor: '#7C3AED', accentColor: '#F59E0B', headingFont: 'Space Grotesk', bodyFont: 'Inter', radius: 'round' };
  await design.save();
  await addRegistrations(design, 18, 8);

  /* ---------- 3. Draft (Minimal template) ---------- */
  const draft = new Event({
    organization: org._id,
    name: 'AI Builders Meetup',
    tagline: 'Monthly meetup for people shipping with LLMs.',
    slug: 'ai-builders-meetup',
    description: 'Lightning talks, live demos and pizza. Show what you have built with LLMs this month.',
    category: 'Meetup',
    startsAt: at(45, 18),
    endsAt: at(45, 21),
    mode: 'offline',
    venue: { name: 'Nimbus HQ', address: 'Indiranagar 100ft Road', city: 'Bengaluru' },
    organizer: { name: 'Nimbus Tech Community', email: 'hello@nimbus.example' },
    banner: img('photo-1517245386807-bb43f82c33c4'),
    tickets: [{ name: 'General', quantity: 60 }],
    maxRegistrations: 60,
    formFields: defaultFormFields(),
  });
  draft.landing = defaultLanding(draft);
  draft.landing.template = 'minimal';
  draft.landing.theme = { ...draft.landing.theme, primaryColor: '#0F766E', accentColor: '#F97316', headingFont: 'DM Serif Display', bodyFont: 'Manrope' };
  await draft.save();

  /* ---------- 4. Past event ---------- */
  const past = new Event({
    organization: org._id,
    name: 'Winter Hack Night 2026',
    slug: 'winter-hack-night-2026',
    tagline: '12 hours. 40 teams. Unlimited chai.',
    description: 'An overnight hackathon for students and early-career developers. Build anything, demo in the morning.',
    category: 'Hackathon',
    startsAt: at(-20, 20),
    endsAt: at(-19, 8),
    mode: 'offline',
    venue: { name: 'Nimbus HQ', address: 'Indiranagar 100ft Road', city: 'Bengaluru' },
    organizer: { name: 'Nimbus Tech Community', email: 'hello@nimbus.example' },
    banner: img('photo-1504384308090-c894fdcc538d'),
    tickets: [{ name: 'Hacker', quantity: 160 }, { name: 'Mentor', quantity: 20 }],
    maxRegistrations: 180,
    status: 'published',
    publishedAt: new Date(Date.now() - 40 * DAY),
    formFields: defaultFormFields(),
  });
  past.landing = defaultLanding(past);
  await past.save();
  await addRegistrations(past, 24, 13);

  /* ---------- 5. Another organization's event (for explore + isolation demo) ---------- */
  const music = new Event({
    organization: arts._id,
    name: 'Monsoon Music Festival',
    slug: 'monsoon-music-festival',
    tagline: 'Indie, folk and electronic under the open sky.',
    description: 'Twelve artists across two stages, food from local kitchens and a sunset set you will remember all year.',
    category: 'Festival',
    startsAt: at(20, 16),
    endsAt: at(20, 23),
    mode: 'offline',
    venue: { name: 'Mahalaxmi Lawns', address: 'Karve Nagar', city: 'Pune' },
    organizer: { name: 'Lumen Arts Collective', email: 'arts@eventora.dev' },
    banner: img('photo-1492684223066-81342ee5ff30'),
    tickets: [{ name: 'General', quantity: 500 }, { name: 'VIP Lounge', quantity: 50 }],
    maxRegistrations: 550,
    status: 'published',
    publishedAt: new Date(),
    formFields: defaultFormFields(),
  });
  music.landing = defaultLanding(music);
  music.landing.template = 'spotlight';
  music.landing.theme = { ...music.landing.theme, primaryColor: '#E11D48', accentColor: '#FACC15', backgroundColor: '#0B0B12', textColor: '#F8FAFC', headingFont: 'Outfit', bodyFont: 'Inter' };
  await music.save();
  await addRegistrations(music, 9, 5);

  console.log('[seed] Demo org login: demo@eventora.dev / Demo@1234');
}
