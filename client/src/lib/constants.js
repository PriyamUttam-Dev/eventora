// Mirrors server/src/utils/constants.js plus UI metadata (labels, icons, defaults).

export const EVENT_CATEGORIES = [
  'Conference', 'Workshop', 'Meetup', 'Hackathon', 'Webinar', 'College Fest',
  'Concert', 'Festival', 'Sports', 'Networking', 'Other',
];

export const EVENT_MODES = [
  { value: 'offline', label: 'In person', hint: 'At a physical venue' },
  { value: 'online', label: 'Online', hint: 'Streamed or on a call' },
  { value: 'hybrid', label: 'Hybrid', hint: 'Both venue and online' },
];

export const FIELD_TYPES = [
  { value: 'text', label: 'Short text', icon: 'Type' },
  { value: 'textarea', label: 'Long text', icon: 'AlignLeft' },
  { value: 'email', label: 'Email', icon: 'AtSign' },
  { value: 'phone', label: 'Phone', icon: 'Phone' },
  { value: 'number', label: 'Number', icon: 'Hash' },
  { value: 'select', label: 'Dropdown', icon: 'ChevronDownSquare' },
  { value: 'radio', label: 'Single choice', icon: 'CircleDot' },
  { value: 'checkbox', label: 'Checkboxes', icon: 'CheckSquare' },
  { value: 'date', label: 'Date', icon: 'Calendar' },
  { value: 'file', label: 'File upload', icon: 'Paperclip' },
];
export const OPTION_TYPES = ['select', 'radio', 'checkbox'];
export const CORE_KEYS = ['fullName', 'email', 'phone'];

/** One-click field presets from the assignment brief. */
export const FIELD_PRESETS = [
  { label: 'College / University', type: 'text', placeholder: 'Your institution' },
  { label: 'Course / Branch', type: 'text', placeholder: 'e.g. Computer Science' },
  { label: 'Year of study', type: 'select', options: ['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate'] },
  { label: 'Company', type: 'text', placeholder: 'Where do you work?' },
  { label: 'Designation', type: 'text', placeholder: 'e.g. Software Engineer' },
  { label: 'Age', type: 'number', validation: { min: 10, max: 100 } },
  { label: 'Gender', type: 'radio', options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'] },
  { label: 'Address', type: 'textarea', placeholder: 'Street, city, PIN code' },
];

export const TEMPLATES = [
  { value: 'aurora', label: 'Aurora', description: 'Full-bleed hero with a glowing gradient. Bold and modern.' },
  { value: 'spotlight', label: 'Spotlight', description: 'Split hero with the banner beside the headline.' },
  { value: 'minimal', label: 'Minimal', description: 'Editorial, typography-led layout with lots of air.' },
];

export const FONTS = [
  'Plus Jakarta Sans', 'Inter', 'Poppins', 'Outfit', 'Manrope',
  'Space Grotesk', 'Montserrat', 'Playfair Display', 'DM Serif Display', 'Lora',
];

export const RADII = [
  { value: 'sharp', label: 'Sharp', px: 4 },
  { value: 'soft', label: 'Soft', px: 14 },
  { value: 'round', label: 'Round', px: 26 },
];

export const PALETTES = [
  { name: 'Ocean', primaryColor: '#2F6BFF', accentColor: '#FF6B4A', backgroundColor: '#FFFFFF', textColor: '#0F172A' },
  { name: 'Grape', primaryColor: '#7C3AED', accentColor: '#F59E0B', backgroundColor: '#FFFFFF', textColor: '#1E1B4B' },
  { name: 'Forest', primaryColor: '#0F766E', accentColor: '#F97316', backgroundColor: '#FBFAF7', textColor: '#132A26' },
  { name: 'Sunset', primaryColor: '#E11D48', accentColor: '#FB923C', backgroundColor: '#FFF8F5', textColor: '#2A1215' },
  { name: 'Midnight', primaryColor: '#6366F1', accentColor: '#22D3EE', backgroundColor: '#0B1020', textColor: '#E2E8F0' },
  { name: 'Neon night', primaryColor: '#E11D48', accentColor: '#FACC15', backgroundColor: '#0B0B12', textColor: '#F8FAFC' },
];

export const HIGHLIGHT_ICONS = ['sparkles', 'users', 'trophy', 'mic', 'rocket', 'heart', 'star', 'gift', 'coffee', 'globe'];

/**
 * Landing-page section catalogue. `items` describes repeatable rows so one
 * generic editor (ItemsEditor) can edit speakers, sponsors, FAQs, schedule...
 */
export const SECTION_TYPES = {
  about: {
    label: 'About the event', icon: 'Info', description: 'Story, purpose and what to expect.',
    fields: [
      { key: 'body', label: 'Description', type: 'textarea', rows: 6 },
      { key: 'image', label: 'Side image', type: 'image' },
    ],
    defaults: { body: '', image: '' },
  },
  highlights: {
    label: 'Highlights', icon: 'Sparkles', description: 'Three or four reasons to attend.',
    items: { label: 'highlight', fields: [
      { key: 'icon', label: 'Icon', type: 'icon' },
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'text', label: 'Text', type: 'textarea', rows: 2 },
    ], blank: { icon: 'sparkles', title: '', text: '' } },
    defaults: { items: [] },
  },
  schedule: {
    label: 'Event schedule', icon: 'CalendarClock', description: 'Agenda with times and speakers.',
    items: { label: 'session', fields: [
      { key: 'time', label: 'Time', type: 'text', placeholder: '10:30' },
      { key: 'title', label: 'Session title', type: 'text' },
      { key: 'speaker', label: 'Speaker(s)', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
    ], blank: { time: '', title: '', speaker: '', description: '' } },
    defaults: { items: [] },
  },
  speakers: {
    label: 'Speakers / Guests', icon: 'Mic', description: 'Faces, roles and companies.',
    items: { label: 'speaker', fields: [
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'company', label: 'Company', type: 'text' },
      { key: 'link', label: 'Profile link', type: 'text', placeholder: 'https://' },
    ], blank: { photo: '', name: '', role: '', company: '', link: '' } },
    defaults: { items: [] },
  },
  sponsors: {
    label: 'Sponsors', icon: 'Award', description: 'Partner logos grouped by tier.',
    items: { label: 'sponsor', fields: [
      { key: 'logo', label: 'Logo', type: 'image' },
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'tier', label: 'Tier', type: 'text', placeholder: 'Gold' },
      { key: 'url', label: 'Website', type: 'text', placeholder: 'https://' },
    ], blank: { logo: '', name: '', tier: '', url: '' } },
    defaults: { items: [] },
  },
  venue: {
    label: 'Venue details', icon: 'MapPin', description: 'Address, directions and a map.',
    fields: [
      { key: 'name', label: 'Venue name', type: 'text' },
      { key: 'address', label: 'Full address', type: 'textarea', rows: 2 },
      { key: 'directions', label: 'Directions / parking', type: 'textarea', rows: 2 },
      { key: 'showMap', label: 'Show Google map', type: 'toggle' },
    ],
    defaults: { name: '', address: '', directions: '', showMap: true },
  },
  gallery: {
    label: 'Image gallery', icon: 'Images', description: 'Photos from past editions.',
    fields: [{ key: 'images', label: 'Images', type: 'images' }],
    defaults: { images: [] },
  },
  faqs: {
    label: 'FAQs', icon: 'HelpCircle', description: 'Answer common questions up front.',
    items: { label: 'question', fields: [
      { key: 'question', label: 'Question', type: 'text' },
      { key: 'answer', label: 'Answer', type: 'textarea', rows: 3 },
    ], blank: { question: '', answer: '' } },
    defaults: { items: [] },
  },
  contact: {
    label: 'Contact information', icon: 'Mail', description: 'How attendees can reach you.',
    fields: [
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'website', label: 'Website', type: 'text', placeholder: 'https://' },
      { key: 'note', label: 'Short note', type: 'textarea', rows: 2 },
    ],
    defaults: { email: '', phone: '', website: '', note: '' },
  },
  custom: {
    label: 'Custom text', icon: 'FileText', description: 'Any extra heading and paragraph.',
    fields: [{ key: 'body', label: 'Text', type: 'textarea', rows: 5 }],
    defaults: { body: '' },
  },
};

export const STATUS_META = {
  draft: { label: 'Draft', tone: 'slate' },
  published: { label: 'Published', tone: 'green' },
  unpublished: { label: 'Unpublished', tone: 'amber' },
  cancelled: { label: 'Cancelled', tone: 'rose' },
};
