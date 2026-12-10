// Shared enums. The client keeps an identical copy in client/src/lib/constants.js.

export const EVENT_CATEGORIES = [
  'Conference',
  'Workshop',
  'Meetup',
  'Hackathon',
  'Webinar',
  'College Fest',
  'Concert',
  'Festival',
  'Sports',
  'Networking',
  'Other',
];

export const EVENT_MODES = ['offline', 'online', 'hybrid'];

export const EVENT_STATUSES = ['draft', 'published', 'unpublished', 'cancelled'];

export const FIELD_TYPES = [
  'text', // short text
  'textarea', // long text
  'email',
  'phone',
  'number',
  'select', // dropdown
  'radio',
  'checkbox',
  'date',
  'file',
];

export const OPTION_FIELD_TYPES = ['select', 'radio', 'checkbox'];

// These three fields are always present: the registration needs a name for the
// ticket and an email for the confirmation. Phone is present but can be optional.
export const CORE_FIELD_KEYS = ['fullName', 'email', 'phone'];

export const SECTION_TYPES = [
  'about',
  'highlights',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'gallery',
  'faqs',
  'contact',
  'custom',
];

export const TEMPLATES = ['aurora', 'spotlight', 'minimal'];

export const FONTS = [
  'Plus Jakarta Sans',
  'Inter',
  'Poppins',
  'Outfit',
  'Manrope',
  'Space Grotesk',
  'Montserrat',
  'Playfair Display',
  'DM Serif Display',
  'Lora',
];

export const RADII = ['sharp', 'soft', 'round'];
