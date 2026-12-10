import { nanoid } from 'nanoid';
import { Event } from '../models/Event.js';
import { toSlug } from '../utils/helpers.js';

/** The three core fields every registration form starts with. */
export function defaultFormFields() {
  return [
    { key: 'fullName', label: 'Full name', type: 'text', required: true, placeholder: 'Jane Doe', locked: true },
    { key: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'jane@example.com', locked: true },
    { key: 'phone', label: 'Phone number', type: 'phone', required: true, placeholder: '+91 98765 43210', locked: true },
  ];
}

/** A ready-to-publish landing page generated from the event details, so nothing starts blank. */
export function defaultLanding(event) {
  const s = (type, title, data, visible = true) => ({ id: nanoid(8), type, title, visible, data });

  return {
    template: 'aurora',
    theme: {
      primaryColor: '#2F6BFF',
      accentColor: '#FF6B4A',
      backgroundColor: '#FFFFFF',
      textColor: '#0F172A',
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      radius: 'soft',
    },
    hero: {
      heading: event.name,
      subheading: event.tagline || event.description.slice(0, 180),
      ctaLabel: 'Register now',
      bannerImage: event.banner || '',
      overlay: 55,
    },
    sections: [
      s('about', 'About the event', { body: event.description, image: '' }),
      s('highlights', 'Why attend', {
        items: [
          { icon: 'sparkles', title: 'Learn from experts', text: 'Sessions led by practitioners who do this every day.' },
          { icon: 'users', title: 'Meet your people', text: 'Connect with peers, mentors and teams who share your interests.' },
          { icon: 'trophy', title: 'Leave inspired', text: 'Walk away with ideas, contacts and something new to build.' },
        ],
      }),
      s('schedule', 'Schedule', {
        items: [
          { time: '09:00', title: 'Check-in & welcome', description: 'Collect your badge and grab a coffee.', speaker: '' },
          { time: '', title: 'Opening keynote', description: '', speaker: '' },
        ],
      }),
      s('speakers', 'Speakers & guests', { items: [] }),
      s('sponsors', 'Sponsors', { items: [] }),
      s('venue', 'Venue', {
        name: event.venue?.name || '',
        address: [event.venue?.address, event.venue?.city].filter(Boolean).join(', '),
        directions: '',
        showMap: event.mode !== 'online',
      }, event.mode !== 'online'),
      s('gallery', 'Gallery', { images: event.gallery || [] }, (event.gallery || []).length > 0),
      s('faqs', 'Frequently asked questions', {
        items: [
          { question: 'Is registration free?', answer: 'Yes, registration is completely free.' },
          { question: 'Will I get a confirmation?', answer: 'You will receive an email with your registration ID and QR ticket right after you register.' },
        ],
      }),
      s('contact', 'Contact', {
        email: event.contact?.email || event.organizer?.email || '',
        phone: event.contact?.phone || event.organizer?.phone || '',
        website: event.contact?.website || '',
        note: 'Questions about the event? Reach out and we will get back to you.',
      }),
    ],
  };
}

/** "TechFest 2027" → "techfest-2027", or "techfest-2027-2" if that is taken. */
export async function generateUniqueSlug(name, excludeId) {
  const base = toSlug(name);
  let slug = base;
  for (let i = 2; await Event.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) }); i += 1) {
    slug = `${base}-${i}`;
  }
  return slug;
}
