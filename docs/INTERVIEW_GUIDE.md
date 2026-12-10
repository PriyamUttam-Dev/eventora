# Eventora: Interview Reference Guide

Use this as your study sheet for the walkthrough and Q&A. It explains **what** was built, **why** each decision was made, **what the alternatives were**, and **how the system behaves in each tricky case**. Section 12 is a list of likely interview questions with short answers.

---

## 1. The 30-second pitch

> "Eventora is a multi-tenant event platform on the MERN stack. An organization signs up, creates an event through a 5-step wizard, designs a public landing page in a drag-and-drop builder with three templates and a live preview, builds a custom registration form, and sets up ticket categories with limits. Publishing gives it a readable URL like `/event/techfest-2027`. Attendees register, get a unique ID, a QR ticket, a PDF and an email. The organizer gets analytics, a searchable participant list and CSV export. A separate admin console can deactivate organizations and take down events. The two hardest parts were **tenant isolation**, which is enforced on the server for every query, and **never overselling seats**, which I solved with a single atomic MongoDB update instead of locks."

---

## 2. Tech stack: why, and what else could have worked

### Why MongoDB?
* **The data is document-shaped.** An event *owns* its tickets, form fields and landing page sections, and they're always read and written together. Embedding them means **one query renders a whole public page**: no joins, no N+1.
* **Flexible schema per event.** Every event has different form fields and different section content (a schedule has times, speakers have photos, FAQs have Q/A). In SQL that becomes an EAV table or a JSON column anyway.
* **Registrations are separate** because they're unbounded (MongoDB has a 16 MB document limit) and are queried on their own (search, pagination, export).
* **Answers stay flexible.** `Registration.answers` is a `Mixed` object because each event's form is different.
* **Atomic single-document updates** gave a clean solution to the capacity problem (see §6).

**Alternative: PostgreSQL.** Strong at relations, transactions and reporting, and it could also work (tickets as a table, form/landing as JSONB). I'd pick it if we needed payments with strict multi-row transactions, complex cross-event reporting, or many-to-many relations. For this assignment the document model fit better and the assignment asked for MERN.

### Why Express (v5)?
* Minimal, well known, huge middleware ecosystem (helmet, multer, rate-limit, cors).
* **Express 5** forwards rejected promises from async handlers to the error middleware, so controllers have no `try/catch` boilerplate. One central `errorHandler` converts Zod, Mongoose, duplicate-key and Multer errors into consistent JSON.
* **Alternatives:** NestJS (more structure and DI, heavier for a take-home), Fastify (faster, smaller ecosystem), Next.js API routes (couples the API to the frontend deploy).

### Why React + Vite?
* Component model suits a builder UI. The **same `EventPage` component** renders the public page, the full-screen preview and the builder's live preview, so what you see is what you get.
* Vite: instant dev server, fast builds, simple proxy to the API.
* Routes are lazy-loaded (code splitting) and vendor libraries are split into separate chunks.
* **Alternative: Next.js** would give SSR/SEO for public event pages. That's a good future improvement (see §13). I kept a SPA for simplicity and one clear API boundary.

### Why Tailwind CSS?
Consistent design tokens (brand palette, radius, shadows) in `tailwind.config.js`, responsive utilities, no CSS naming fights, and unused classes are purged so the CSS bundle stays small. The **event pages themselves** use CSS variables (`--ev-primary`, fonts, radius) so each organizer's theme applies without rebuilding CSS.

### Why JWT in httpOnly cookies (not localStorage)?
* `httpOnly` → page JavaScript **cannot read the token**, so an XSS bug can't steal the session.
* `sameSite=lax` → the cookie isn't sent on cross-site POSTs, which blocks CSRF.
* `secure` in production → HTTPS only.
* Stateless: no session store needed, so the API scales horizontally.
* **Trade-off:** a JWT can't be revoked before it expires. I handle the important case anyway: **the org is reloaded on every request** and `isActive` is checked, so an admin deactivation takes effect immediately.
* Organizer and admin use **separate cookies** and the token carries a `role`. An org token is rejected by admin routes and vice versa.

### Why Zod for validation?
One schema per endpoint describes the shape, types, lengths and cross-field rules (end after start, unique ticket names). It **strips unknown keys**, so a malicious client can't set `organization`, `registeredCount` or `status` through a create/update body. Errors are mapped to `{ field: message }` and the UI shows them under each input.

### Libraries used and why

| Library | Used for |
|---|---|
| mongoose | Schemas, validation, indexes, middleware (password hashing) |
| bcryptjs | Password hashing, cost 12 (slow on purpose against brute force) |
| jsonwebtoken / cookie-parser | Sessions |
| zod | Request validation |
| multer | Multipart uploads (logo, banner, gallery, registration file fields) |
| helmet | Security headers + Content-Security-Policy |
| express-rate-limit | Brute-force / spam protection |
| cors | Allow only the frontend origin, with credentials |
| nodemailer | Confirmation email (SMTP → Ethereal sandbox → JSON fallback) |
| qrcode / pdfkit | QR code in email, ticket page and PDF ticket |
| nanoid-style ID generator, slugify | `EVT-XXXXXXXX` IDs and readable slugs |
| mongodb-memory-server | Zero-install local DB + isolated test DB |
| motion (`motion/react`) | Animations, page/step transitions, animated counters; powers the Aceternity components |
| Aceternity UI | Copy-paste React components (sidebar, navbar, bento grid, timeline, focus cards, file upload…) ported to JSX in `components/aceternity/` |
| tailwind-merge + clsx | The `cn()` helper Aceternity components use to merge class names |
| react-dropzone | Drag-and-drop for the Aceternity file upload |
| @dnd-kit | Drag-and-drop for sections and form fields (accessible, keyboard support) |
| recharts | Registration trend charts |
| react-hot-toast, lucide-react, dayjs, axios | Toasts, icons, dates, HTTP |

---

## 3. Architecture

```
React SPA (Vite)  ──axios, cookies──►  Express API  ──Mongoose──►  MongoDB
       │                                   │
       │ /event/:slug (public)             ├─ middleware: helmet → cors → json → cookies
       │ /dashboard/* (organizer)          │             → rateLimit → requireOrg/requireAdmin
       │ /admin/*     (platform admin)     │             → ownedEvent (tenant guard) → Zod validate
       │                                   ├─ controllers (thin) → services (business logic)
       │                                   └─ errorHandler (one JSON error format)
```

**Layers on the server:**
* `routes/index.js`: every route in one readable file, with middleware listed per route.
* `middleware/`: `auth` (who you are), `ownedEvent` (is this your event), `validate` (Zod), `upload` (multer), `errorHandler`.
* `controllers/`: read the request, call a service or model, shape the response.
* `services/`: reusable business logic: `reserveSeat`/`releaseSeat`/`createRegistration`, mailer, ticket QR/PDF, defaults for new events, seed.
* `utils/registrationState.js`: the single source of truth for "can someone register right now?"
* `utils/validateAnswers.js`: validates registration answers against the event's form. **The same file is copied to the client**, so client and server rules can't disagree.

**Frontend structure:** `pages/` (screens), `components/ui` (Button, Input, Modal, Skeleton, EmptyState...), `components/event-page` (public renderer), `components/builder` (landing builder pieces), `lib/api.js` (axios instance + error helpers), `context/AuthContext`.

**Production deploy:** `npm run build` then `npm start`. Express serves the built SPA, so the cookie is first-party and there's no CORS. It can also be split (Vercel + Render) using `VITE_API_URL`, `CLIENT_URL` and `COOKIE_SAMESITE=none; COOKIE_SECURE=true`.

---

## 4. Data model and why it's shaped this way

### Collections
1. **organizations**: name, email (unique), phone, password (bcrypt, `select:false`), logo, description, `isActive`.
2. **events**: belongs to an organization. **Embeds** `tickets[]`, `formFields[]`, `landing{template, theme, hero, sections[]}`. Also holds counters `registeredCount`, `maxRegistrations`, the registration window, `status`, `slug` (unique), `moderation`, `reports[]`, `views`.
3. **registrations**: `registrationId` (unique, `EVT-XXXXXXXX`), `event`, `organization` (denormalised for fast org-wide queries), `ticket{ticketId, name}` (name copied so history survives a rename), `fullName/email/phone` (top-level for search/indexing), `answers` (the rest), `emailStatus`.
4. **admins**: platform admin accounts.

### Embed vs reference: the rule I used
* **Embed** when the child is small, bounded, owned by the parent and read together with it: tickets (≤10), form fields (≤40), landing sections.
* **Reference** when the child is unbounded or queried on its own: registrations.

### Indexes and why
| Index | Reason |
|---|---|
| `organizations.email` unique | One account per email; fast login |
| `events.slug` unique | Public URL lookup; guarantees no two events share a URL |
| `events {organization, startsAt}` | Organizer's event list sorted by date |
| `events {status, startsAt}` | Public "explore events" listing |
| `registrations.registrationId` unique | Ticket lookup / QR verification |
| `registrations {event, email}` **unique** | **Database-level guarantee**: one registration per email per event, even under race conditions |
| `registrations {event, createdAt}` | Participant list sorted by newest; trend charts |
| `registrations {organization, createdAt}` | Dashboard "recent registrations" across all events |

### Why store `registeredCount` and `tickets.sold` instead of counting?
Counting registrations on every page view is slow, and *checking then inserting* is a race condition. Counters on the event document can be checked **and** incremented in one atomic operation (see §6). `releaseSeat` keeps them in sync when a registration is deleted or an insert fails.

---

## 5. Module-by-module walkthrough

### Module 1: Organization auth and multi-tenancy
* **Signup** (`POST /api/auth/register`, multipart for the logo): Zod checks name, email format, phone format and password (8+ chars, a letter and a number, max 72 because bcrypt only reads 72 bytes). The password is hashed in a Mongoose `pre('save')` hook. The response never includes it (`select:false` + `toJSON` strips it).
* **Login**: the **same generic error** for unknown email and wrong password, so attackers can't discover which emails exist. Rate-limited to 20 attempts / 15 min / IP.
* **Tenant isolation:** the `ownedEvent` middleware does `Event.findOne({ _id: req.params.id, organization: req.org._id })`. If it's not yours you get **404, not 403**, so the API doesn't even confirm the event exists. The organization ID **always comes from the verified token, never from the request body**. Registrations are also filtered by event + organization.

### Module 2: Dashboard
`GET /api/dashboard` runs the counts in parallel (`Promise.all`): total events, active events (published and not ended), total registrations, upcoming and past events, the 8 most recent registrations, and a 14-day trend using an aggregation (`$match` → `$group` by `$dateToString` day). Missing days are filled with 0 so the chart has no gaps. Days are bucketed in **UTC** on both sides so "today" always appears.

### Module 3: Event creation
A 5-step wizard (Basics → Date & venue → Organizer → Media → Tickets), animated with Motion. **Each step is validated before you can continue.** The final `POST /api/events` is validated again on the server. On creation the server generates a unique slug, default form fields (name/email/phone, locked) and a default landing page pre-filled from the event details, so the organizer never starts from a blank page. You land in the landing builder right after.

### Module 4: Landing page builder (the most important module)
* **3 templates**: Aurora (full-bleed banner under a dark overlay and faint grid), Spotlight (split hero with image), Minimal (editorial, serif).
* **10 section types**: About, Highlights, Schedule, Speakers, Sponsors, Venue (Google Maps embed), Gallery, FAQs, Contact, Custom.
* **Add / remove / show-hide / drag-to-reorder** (`@dnd-kit`, also keyboard accessible).
* **Design panel:** preset palettes or custom colours (primary, accent, background, text), 10 Google Fonts for headings and body, corner radius.
* **Hero editor:** heading, subheading, CTA label, banner image, overlay strength.
* **Live preview inside a real `<iframe>`** at 1280px (desktop) or 390px (mobile). React renders into the iframe through a **portal**, and styles are cloned in. Because it's a real iframe, **CSS media queries behave exactly like on a phone**. Scaling a div would not trigger mobile breakpoints.
* **Config-driven editors:** each section type is described in `SECTION_TYPES` (fields + item fields). One generic editor renders all of them, so adding a new section type is mostly configuration.
* Saved with `PUT /api/events/:id/landing`, validated by Zod. **URLs are sanitised** on the server (`javascript:` links stripped) and again on render (`safeUrl`).
* The theme is applied via CSS variables on the page root, so one stylesheet serves every organizer's colours.

### Module 5: Dynamic registration form builder
* Field types: text, textarea, email, phone, number, dropdown, radio, checkbox (multi-select), date, **file upload** (bonus).
* Per field: label, required toggle, placeholder, help text, options (for dropdown/radio/checkbox), validation **min/max length** (text) and **min/max value** (number).
* Name, email and phone are **locked core fields**: they can be relabelled, but not deleted, and name/email stay required, because the system needs them (ticket, email, duplicate check).
* The server rejects duplicate keys and option fields without options.
* **Validation on submit** (`validateAnswers`): required check, type check (email regex, phone regex, number range, valid date, option must be one of the allowed options), length limits. **Unknown keys are dropped**, so attackers can't inject extra data. File fields are limited by type and size via multer.

### Module 6: Tickets and capacity
* Several categories (`General`, `Student`, `VIP`...) each with their own `quantity`, plus an event-wide `maxRegistrations`.
* An optional registration window (`registrationOpensAt` / `registrationClosesAt`).
* The public page shows **remaining seats per category**, capped by the event-wide remaining seats: `min(quantity - sold, max - registeredCount)`.
* **Safe editing:** quantity can't go below `sold`, a category with sales can't be deleted (switch it off instead), and `maxRegistrations` can't go below `registeredCount`.
* **Automatic stop:** see the registration state machine in §6.

### Module 7: Publishing
* Readable slug from the name (`TechFest 2027` → `techfest-2027`). If taken, it becomes `-2`, `-3`... Organizers can edit it (validated: lowercase, numbers, dashes, unique).
* Status actions: `publish`, `unpublish`, `close` (stop registrations but keep the page), `reopen`, `cancel` (the page stays up with a notice). Publishing checks there's at least one active ticket.
* Only **published or cancelled, not taken down** events are visible publicly. Drafts return 404.

### Module 8: Participant registration
1. The public page loads the event and its registration state.
2. The attendee picks a ticket and fills the dynamic form. The client validates with the same rules as the server.
3. `POST /api/public/events/:slug/register` (multipart: `ticketId`, `answers` as JSON, plus files) → state check → validation → duplicate-email check → **atomic seat reservation** → insert registration (with an `EVT-XXXXXXXX` ID from an unambiguous alphabet without 0/O/1/I).
4. Responds **immediately with 201**. The email is sent **after** the response (fire-and-forget), so a slow mail server can't slow down or fail the registration. `emailStatus` records whether it was sent.
5. Redirect to `/r/EVT-XXXXXXXX`: confirmation with confetti, QR code (encoding the ticket URL), details and a **PDF ticket** download (`pdfkit`, streamed).
6. Public ticket page **masks the email** (`ad***@gmail.com`) because anyone with the link can view it.

### Module 9: Event management dashboard
* Stats: registrations, seats left, page views, capacity filled %, per-category bars, and a daily registrations chart.
* Participants: server-side **search** (name/email/phone/registration ID, regex-escaped), ticket filter, date range, **pagination** (limit ≤100), a detail drawer showing every answer, and remove participant (frees the seat).
* **CSV export** includes dynamic columns for each form field, a UTF-8 BOM so Excel opens accents/₹ correctly, and a **CSV-injection guard**: cells starting with `= + - @` are prefixed with `'` unless they're plain numbers like phone numbers.
* Edit, close/reopen, publish/unpublish, cancel, delete (with a confirmation dialog; delete cascades registrations).

### Module 10: Admin panel (bonus)
A separate login and cookie (`role: admin`). Overview stats, all organizations (activate/deactivate), all events (take down / restore with a reason) and reported events. A deactivated org **can't log in and its existing session stops working on the next request**, and its events disappear from public view.

### Module 11: UI/UX
Responsive (tested at 375px), skeleton loaders that match the final layout, empty states with a call to action, error states with "Try again", toasts, field-level errors, a step wizard, keyboard-accessible drag-and-drop, `prefers-reduced-motion` respected, lazy-loaded routes.

---

## 6. The hard problems and how they're solved

### 6.1 Preventing overselling (race conditions)
**Problem:** 1 seat left, two people click Register at the same millisecond. A naive "read count → if count < max → insert → increment" lets **both** through, because both read the count before either writes.

**Solution:** one atomic conditional update:

```js
Event.findOneAndUpdate(
  {
    _id: eventId,
    $expr: { $and: [
      { $lt: ['$registeredCount', '$maxRegistrations'] },          // event-wide limit
      { /* chosen ticket is active AND ticket.sold < ticket.quantity */ },
    ]},
  },
  { $inc: { registeredCount: 1, 'tickets.$[t].sold': 1 } },
  { new: true, arrayFilters: [{ 't._id': ticketId }] }
);
// null → nothing matched → "sold out" (409)
```

MongoDB applies the filter and the update to a single document **atomically**. The second request no longer matches the filter and gets `null` → 409 "sold out". **No locks, no transactions, no Redis.**

**Compensation:** if inserting the registration then fails (for example a duplicate email in a race), `releaseSeat` decrements the counters, so they never drift.

**Proof:** the test suite fires 5 concurrent registrations at an event with 1 seat left and asserts exactly 1 succeeds and `sold <= quantity` for every category.

**Alternatives I considered:** MongoDB multi-document transactions (needs a replica set; heavier), a Redis lock or queue (extra infrastructure), a `SELECT ... FOR UPDATE` in SQL (equivalent idea in Postgres).

### 6.2 Duplicate registrations
A friendly pre-check (`Registration.exists`) gives a nice error, **and** the unique index `{event, email}` is the real guarantee when two requests race. Error code 11000 is mapped to 409. Emails are lower-cased by validation, so `A@x.com` and `a@x.com` count as the same.

### 6.3 Automatic registration stop without a cron job
`getRegistrationState(event, now)` is computed **on every request** from dates and counters, in this order:
`takenDown → cancelled → not published → manually closed → window not started → window ended → event over → event full → all categories full → open`.
The same function drives the public page message **and** the register endpoint, so the UI and API never disagree. There's no background job to fail or drift.

### 6.4 Tenant isolation
Enforced in **one middleware** (`ownedEvent`) used by every `/events/:id/*` route, plus `organization: req.org._id` in list queries. The org ID only comes from the signed JWT. A test proves org B gets 404 on org A's event for read, edit, delete and participants.

### 6.5 Mass assignment
Zod strips unknown keys, and controllers pick allowed fields. A client sending `{ registeredCount: 0, organization: "...", status: "published" }` in an update body has no effect.

### 6.6 XSS
React escapes all text. The app never uses `dangerouslySetInnerHTML`. URLs in landing-page data are sanitised (no `javascript:`/`data:`) on save and on render. Uploads exclude SVG (SVG can contain scripts). The Helmet CSP restricts scripts to `'self'` and frames to YouTube/Vimeo/Google Maps.

### 6.7 File uploads
Multer with random file names (no path traversal, no overwrites), a MIME whitelist (JPG/PNG/WebP/GIF for images; PDF/DOC/DOCX/images for registration files), a 5 MB limit, and errors mapped to 400/413. Files are stored in `server/uploads`. In production, swap that for S3/Cloudinary.

### 6.8 Abuse and rate limiting
Login/signup 20 per 15 min, registration 30 per 10 min, reports 10 per window, per IP. `trust proxy` is set so real IPs are used behind Render/Railway.

### 6.9 Email reliability
Email is sent **after** the response, and failure is recorded (`emailStatus`), never thrown. The transport falls back: real SMTP → Ethereal sandbox (preview link in the console, good for demos) → JSON transport (offline/tests). In a real product I'd use a job queue (BullMQ) with retries.

---

## 7. Test cases and edge cases: how each is handled

| Scenario | Behaviour | Where |
|---|---|---|
| Signup with an existing email | 409 "already registered" | unique index + errorHandler |
| Weak password | 400 with a `password` field error | Zod `signupSchema` |
| Wrong password / unknown email | 401, same message for both | `authController.login` |
| No/expired cookie on a protected route | 401, frontend redirects to login | `requireOrg` |
| Org deactivated while logged in | Next request 403, public pages hidden | `requireOrg`, public controller |
| Org B opens org A's event ID | 404 | `ownedEvent` |
| Invalid ObjectId in the URL | 400/404, not a 500 crash | CastError handled |
| End date before start date | 400 on `endsAt` | `checkEventRules` |
| Registration close before open | 400 | `checkCapacityRules` |
| Duplicate ticket category names | 400 | `checkCapacityRules` |
| Two events with the same name | Second slug gets `-2` | `generateUniqueSlug` |
| Edit slug to one already taken | 409 | unique index |
| Draft event opened publicly | 404 | `VISIBLE` filter |
| Register for a draft / closed / cancelled / taken-down event | 400/404 with a clear message | `getRegistrationState` |
| Register before the window opens / after it closes / after the event ended | 400 "not started / period ended / already taken place" | state machine |
| Required field missing, bad email/phone | 400 with per-field errors, shown under inputs | `validateAnswers` (client and server) |
| Dropdown value not in the options | 400 | `validateAnswers` |
| Number outside min/max, text too short/long | 400 | `validateAnswers` |
| Extra fields injected in answers | Silently dropped | `validateAnswers` |
| Same email registers twice | 409 "already registered" | pre-check + unique index |
| Category sold out | 409 "this ticket just sold out", others still available | `reserveSeat` |
| Event-wide limit reached | Page shows "sold out", API 409 | `reserveSeat` + state |
| Last seat, many concurrent requests | Exactly one succeeds | atomic `findOneAndUpdate` (tested) |
| Insert fails after the seat is reserved | Seat released | `createRegistration` compensation |
| Organizer lowers quantity below sold | 400 | `updateTickets` |
| Organizer deletes a category with sales | 400 (switch it off instead) | `updateTickets` |
| Organizer deletes a participant | Seat freed | `releaseSeat` |
| Email server down | Registration still succeeds; `emailStatus: failed` | async mailer |
| Upload an SVG/EXE or a file > 5 MB | 400 / 413 | multer config |
| Participant name `=HYPERLINK(...)` in CSV | Exported as text, not a formula | `csvCell` guard |
| Search text with regex characters `.*(` | Treated literally | `escapeRegex` |
| `javascript:` link in a landing page | Stripped on save, ignored on render | `sanitizeUrls`, `safeUrl` |
| Huge JSON body | 413 | `express.json({limit:'1mb'})` |
| Brute-force login | 429 after 20 tries | rate limiter |

### Automated tests (`npm test`, 20 tests)
Auth (signup/me/logout, duplicate, generic error, weak password, protected routes) · tenant isolation · event rules (dates, unique slugs, drafts hidden, can't reduce below sold) · registration (field errors, unique ID + masked email, duplicate email, category sell-out, **concurrent oversell test**, closed, window not open, search + CSV) · admin (deactivate blocks org, org cookie can't access admin).

They use `node:test` (built into Node, no Jest needed), `supertest` (real HTTP calls against the Express app without opening a port) and `mongodb-memory-server` (a real MongoDB in memory, so the tests are isolated and repeatable).

---

## 8. Complete API list

**Auth**
* `POST /api/auth/register`: org signup (multipart, `logo` optional) → 201 + cookie
* `POST /api/auth/login` → 200 + cookie · `POST /api/auth/logout`
* `GET /api/auth/me` · `PATCH /api/auth/me` (profile + logo)

**Organizer** (cookie required; all scoped to your organization)
* `POST /api/uploads`: image upload → `{ url }`
* `GET /api/dashboard`
* `GET /api/events` · `POST /api/events`
* `GET|PATCH|DELETE /api/events/:id`
* `PUT /api/events/:id/landing` · `PUT /api/events/:id/form` · `PUT /api/events/:id/tickets`
* `PATCH /api/events/:id/slug` · `POST /api/events/:id/status` `{action}`
* `GET /api/events/:id/stats`
* `GET /api/events/:id/registrations?search=&ticket=&from=&to=&page=&limit=`
* `GET /api/events/:id/registrations/export` (CSV)
* `GET|DELETE /api/events/:id/registrations/:regId`

**Public** (no login)
* `GET /api/public/events`: upcoming published events
* `GET /api/public/events/:slug`: event + `registrationState` (increments views)
* `POST /api/public/events/:slug/register`
* `POST /api/public/events/:slug/report`
* `GET /api/public/registrations/:registrationId`
* `GET /api/public/registrations/:registrationId/ticket.pdf`

**Admin** (admin cookie)
* `POST /api/admin/login` · `POST /api/admin/logout` · `GET /api/admin/me`
* `GET /api/admin/overview` · `GET /api/admin/organizations` · `PATCH /api/admin/organizations/:id` `{isActive}`
* `GET /api/admin/events` · `PATCH /api/admin/events/:id/takedown` `{takenDown, reason}`

**Error format:** `{ message, errors?: { field: reason } }`. Status codes: 400 validation · 401 not logged in · 403 deactivated/forbidden · 404 not found or not yours · 409 conflict (duplicate, sold out) · 413 too large · 429 rate-limited · 500 (message hidden in production).

**External services:** Google Fonts (typography), Unsplash image URLs in the seed data, Google Maps embed (venue section), YouTube/Vimeo embeds (promo video), Ethereal/SMTP (email). No paid API keys are required.

---

## 9. Frontend details worth mentioning
* **One renderer, three places:** `EventPage` is used by the public page, the full preview and the builder iframe, so the preview can't drift from the real page.
* **Iframe preview with React portal:** the builder renders the page inside an iframe so mobile breakpoints are real. A `MutationObserver` copies Vite's injected styles into the iframe during development.
* **Shared validation:** `validateAnswers.js` is identical on client and server.
* **AuthContext** loads `/auth/me` once and guards routes (`RequireAuth` sends logged-out users to /login, `GuestOnly` sends logged-in users to the dashboard).
* **Performance:** lazy routes, vendor chunk splitting, debounced search (300 ms), skeletons instead of spinners, images with `loading="lazy"`, fonts loaded only when a theme uses them (`useGoogleFont`).
* **Motion:** Motion (`motion/react`) for wizard steps, tab underline (`layoutId`), animated stat counters, hero mock-up, confetti on the confirmation page. All of it is disabled under `prefers-reduced-motion`.
* **Design language:** built on [Aceternity UI](https://ui.aceternity.com) components: a neutral palette (near-black #171717 primary buttons with a subtle inset highlight, white cards with a hairline `shadow-input`), Inter, and a single blue accent (#2563EB) used sparingly. No gradient buttons or gradient fills; depth comes from grids, dot patterns and soft shadows instead.
* **Why Aceternity:** its components are copied into the repo rather than installed, so I own the code, can strip what I don't need (the Tailwind v4-only utilities were rewritten for v3, `@tabler/icons-react` swapped for lucide), and the bundle only carries what's used. Alternatives were shadcn/ui (great primitives, but plainer marketing sections) and Magic UI (similar idea, smaller set).

---

## 10. Scaling and production readiness: what I'd do next
* **SEO for public pages:** server-render `/event/:slug` (Next.js or a small SSR route) with Open Graph tags for link previews.
* **File storage:** S3/Cloudinary with signed uploads and image resizing; a CDN in front.
* **Email queue:** BullMQ/Redis with retries; templates; reminders before the event.
* **Payments:** Razorpay/Stripe for paid tickets. Reserve the seat with a TTL hold, confirm via webhook, release on timeout. This is where MongoDB transactions (on a replica set) or Postgres would earn their place.
* **Check-in app:** scan the QR → `PATCH checkedInAt`, preventing double entry.
* **Observability:** structured logs (pino), request IDs, error tracking (Sentry), uptime checks.
* **Scale:** the API is stateless (JWT), so run more instances behind a load balancer. MongoDB Atlas with replica sets. Cache public event pages (CDN or Redis, invalidated on save). Paginate everything (already done). Use cursor-based exports for very large events.
* **Security extras:** email verification, password reset, 2FA for admins, CSRF tokens if cookies must be `SameSite=None`, audit log for admin actions.
* **Team features:** multiple users per organization with roles (owner/editor/viewer).

---

## 11. How to demo it (5-minute script)
1. Home page → scroll through the animated hero and the template showcase → open **TechFest 2027**.
2. Register with an empty form (validation messages) → fill it → confirmation, QR, PDF; the email preview link appears in the server log.
3. Log in as the demo org (the "Use the demo organization" button) → dashboard stats and chart.
4. **Create event** wizard → the landing builder opens: switch templates, change the palette, drag sections, toggle mobile preview → Save → **Publish** → open the public URL.
5. Form builder: add a dropdown with options and a required checkbox → preview.
6. Tickets: show per-category limits. Participants: search, filter, **Export CSV**.
7. Admin login → deactivate the arts org → show its event page is gone → reactivate it.
8. Run `npm test` and point at the concurrency test.

---

## 12. Likely interview questions with short answers

**Q: Why MERN and not a SQL database?**
Events own variable, nested data (form fields, landing sections, tickets) that's always read together, which fits documents. One read renders a public page. Registrations are their own collection because they're unbounded. For payments or heavy relational reporting I'd consider Postgres.

**Q: How do you make sure one organization can't see another's data?**
The org ID comes only from the verified JWT. Every event route goes through `ownedEvent`, which queries by `{_id, organization}` and returns 404 otherwise. Lists filter by `organization`. A test proves it.

**Q: What happens if two people book the last seat at the same moment?**
The seat is taken with one atomic `findOneAndUpdate` whose filter includes "count < max" and "ticket sold < quantity". MongoDB executes it atomically on one document, so only one matches. The other gets 409 sold out. If the insert fails afterwards, the seat is released.

**Q: Why not just check the count and then insert?**
That's a check-then-act race: both requests read "1 left" before either writes. The check and the write have to be one operation.

**Q: Why not use transactions?**
They'd work but need a replica set and add overhead. Since all the counters live in one document, a single-document atomic update is enough and simpler.

**Q: How does registration stop automatically when the date passes?**
There's no cron. `getRegistrationState` is computed on every request from the current time, the window, the counters and the status. The public page and the API use the same function.

**Q: Why cookies and not localStorage for the JWT?**
httpOnly cookies can't be read by JavaScript, so XSS can't steal them. SameSite protects against CSRF. localStorage is readable by any injected script.

**Q: A JWT can't be revoked. Isn't deactivation delayed?**
No. `requireOrg` loads the org from the database on each request and checks `isActive`, so deactivation is immediate. The token only proves identity.

**Q: How do you validate dynamic forms when you don't know the fields in advance?**
The event stores its field definitions. `validateAnswers` loops over them and applies rules by type (required, email/phone regex, options, min/max). It drops unknown keys. The same code runs in the browser for instant feedback.

**Q: How does the landing page builder save and render?**
The landing page is stored as JSON: template, theme, hero, and an ordered `sections[]` with type, visibility and data. The renderer maps each type to a component. Order is just the array order, so drag-and-drop reorders the array. The theme becomes CSS variables.

**Q: How did you make the mobile preview accurate?**
It renders inside a real iframe sized 390px wide via a React portal, so CSS media queries respond to the iframe width, just like a phone.

**Q: How do you generate unique, readable URLs?**
slugify the name; if the slug exists, append `-2`, `-3`... The slug has a unique index as the final guarantee, and organizers can edit it with validation.

**Q: How is the registration ID generated?**
`EVT-` + 8 random characters from an alphabet without look-alikes (no 0/O/1/I). That's about 32⁸ ≈ 1 trillion combinations, backed by a unique index and a retry on the rare collision.

**Q: What if sending email fails?**
Registration is already saved and the 201 is returned first. Email runs afterwards and `emailStatus` records the result. In production I'd add a retry queue.

**Q: How do you handle security in uploads?**
Random filenames, a MIME whitelist (no SVG), a 5 MB limit, served from a static folder with no directory index. In production, use object storage.

**Q: How do you prevent CSV injection?**
Values starting with `=`, `+`, `-` or `@` are prefixed with `'` so Excel treats them as text, except plain numbers like `+91 98...`.

**Q: How would this scale to 100k registrations in a minute (a flash sale)?**
The atomic update keeps correctness. For throughput: more stateless API instances, Atlas with good indexes, push emails to a queue, cache the public page, and maybe a waiting room. The single event document becomes a hot spot at extreme scale; you could shard counters per ticket or pre-allocate seat tokens.

**Q: What would you improve with more time?**
SSR/SEO for event pages, payments, a check-in scanner, email queue and reminders, team roles, S3 uploads, more tests (frontend with Vitest/Playwright).

**Q: Why Express 5 over 4?**
Async errors propagate automatically to the error middleware, so there's less boilerplate and no forgotten `next(err)`.

**Q: How do you test?**
API tests run with Node's built-in test runner, supertest and an in-memory MongoDB, covering auth, isolation, validation, capacity, concurrency and admin. Plus manual browser checks of every screen at desktop and mobile widths.

**Q: What was the hardest part?**
Two things. The builder: making it config-driven so 10 section types share one editor, and getting an accurate live preview with the iframe portal. And correctness under concurrency for seats.

**Q: Why is "not your event" a 404 and not a 403?**
A 403 would confirm the ID exists, which leaks information. A 404 reveals nothing.

**Q: How do client-side and server-side validation relate?**
Client validation is for user experience (instant feedback). Server validation is the real security boundary, because anyone can call the API directly. Both use the same rules file so they agree.

---

## 13. Glossary (in case you're asked to define)
* **Multi-tenancy:** one app instance serving many organizations, each seeing only its own data.
* **Atomic operation:** happens completely or not at all, with no other operation interleaving.
* **Race condition:** the outcome depends on the timing of concurrent operations.
* **Idempotent:** repeating the request has the same effect (e.g. `PUT /landing`).
* **Denormalisation:** storing a copy (like `organization` on registrations, or the ticket name) to make reads fast.
* **Slug:** the URL-friendly identifier, `techfest-2027`.
* **CSP:** Content-Security-Policy, a browser rule limiting where scripts/frames/images can load from.
* **httpOnly cookie:** a cookie JavaScript can't read.
* **Mass assignment:** a client setting fields it shouldn't by adding them to the body.
