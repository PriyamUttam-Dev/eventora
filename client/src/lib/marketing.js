// Static copy for the marketing pages (home + auth panel). Sample organizers for the demo.
export const unsplash = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const face = (g, n) => `https://randomuser.me/api/portraits/${g}/${n}.jpg`;

export const ORGANIZER_FACES = [
  { id: 1, name: 'Ananya Iyer', designation: 'Fest lead, college fest', image: face('women', 44) },
  { id: 2, name: 'Rohan Mehta', designation: 'Community organizer', image: face('men', 32) },
  { id: 3, name: 'Kiara Nair', designation: 'Workshop host', image: face('women', 68) },
  { id: 4, name: 'Dev Kapoor', designation: 'Hackathon organizer', image: face('men', 75) },
  { id: 5, name: 'Meera Joshi', designation: 'Events, design studio', image: face('women', 12) },
];

export const TESTIMONIALS = [
  {
    quote: 'We moved our college fest from Google Forms to Eventora. The page looked professional on day one and the QR check-in line moved in minutes.',
    name: 'Ananya Iyer',
    title: 'Fest lead, college fest',
    avatar: face('women', 44),
  },
  {
    quote: 'Separate seat limits for Student and VIP passes saved us a spreadsheet and a lot of awkward emails. It simply stops when a category is full.',
    name: 'Rohan Mehta',
    title: 'Community organizer',
    avatar: face('men', 32),
  },
  {
    quote: 'The landing page builder is the best part. I reordered sections, changed fonts and previewed on mobile without asking a developer.',
    name: 'Kiara Nair',
    title: 'Workshop host',
    avatar: face('women', 68),
  },
  {
    quote: 'CSV export with every custom question as a column is exactly what our sponsors asked for after the hackathon.',
    name: 'Dev Kapoor',
    title: 'Hackathon organizer',
    avatar: face('men', 75),
  },
  {
    quote: 'Attendees get a confirmation email and a PDF ticket instantly. Our support inbox was quiet for the first time.',
    name: 'Meera Joshi',
    title: 'Events, design studio',
    avatar: face('women', 12),
  },
];

export const EVENT_KINDS = ['remember', 'talk about', 'come back to', 'sell out'];
