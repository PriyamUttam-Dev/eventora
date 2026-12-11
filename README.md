# Eventora: Event Management & Registration Platform

A multi-tenant SaaS where organizations sign up, create events, design a public landing page with a visual builder, build a custom registration form, sell (free) tickets with capacity limits, publish the event at a readable URL, and manage participants. Built with the **MERN stack** (MongoDB, Express, React, Node.js).

## Live demo

**https://eventora-szo3.onrender.com** (free Render instance: the first visit after it has been idle can take up to a minute to wake up; data resets to the demo set on every restart)

| | |
|---|---|
| Organizer login | https://eventora-szo3.onrender.com/login (`demo@eventora.dev` / `Demo@1234`) |
| Example event page | https://eventora-szo3.onrender.com/event/techfest-2027 |
| Admin console | https://eventora-szo3.onrender.com/admin/login (`admin@eventora.dev` / `Admin@1234`) |

### Running locally

| | |
|---|---|
| **Public site** | `http://localhost:5173` |
| **Organizer app** | `http://localhost:5173/dashboard` |
| **Example event page** | `http://localhost:5173/event/techfest-2027` |
| **Admin console** | `http://localhost:5173/admin/login` |
| **API** | `http://localhost:5000/api` |

---

## 1. Test credentials

| Role | Email | Password |
|---|---|---|
| Organizer (Nimbus Tech Community, 4 events, ~90 registrations) | `demo@eventora.dev` | `Demo@1234` |
| Second organizer (Lumen Arts Collective, used to show tenant isolation) | `arts@eventora.dev` | `Demo@1234` |
| Platform admin | `admin@eventora.dev` | `Admin@1234` |

The login screens have a **"Fill demo credentials"** button.

---

## 2. Quick start (no MongoDB install needed)

Requirements: **Node.js 20+** (tested on Node 24).

```bash
npm run install:all
```

```bash
cp server/.env.example server/.env
```

Then, in two terminals:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open http://localhost:5173.

* If `MONGO_URI` is empty, the server starts an **embedded MongoDB** (`mongodb-memory-server`). Its data is kept in `server/.data`, so it survives restarts. The first boot downloads the MongoDB binary (~100 MB).
* On an empty database the server **seeds demo data** automatically. Run `npm run seed` to wipe and reseed at any time (stop the server first).
* To use your own MongoDB/Atlas, set `MONGO_URI=mongodb+srv://...` in `server/.env`.
* **Email:** with no SMTP configured, confirmation emails go to a free **Ethereal** sandbox inbox. The preview link for every email is printed in the server console. Fill in the `SMTP_*` values to send real mail.
* **Tests:** `npm test` runs 20 API tests against a throwaway in-memory database.
* **Production build:** `npm run build && npm start`. Express serves the built React app too (one deploy, no CORS).

### Environment variables
`server/.env.example` (copy to `server/.env`):

| Variable | Purpose |
|---|---|
| `PORT` | API port (5000) |
| `MONGO_URI` | MongoDB connection string. Empty = embedded DB (dev only) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Session token signing (required in production) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma separated |
| `PUBLIC_APP_URL` | Base URL used in emails and QR codes |
| `COOKIE_SAMESITE`, `COOKIE_SECURE` | Cookie settings (`none` + `true` when API and frontend are on different domains) |
| `SMTP_HOST/PORT/USER/PASS`, `MAIL_FROM` | Real email (optional) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Platform admin created on first boot |
| `SEED_ON_EMPTY` | Auto-seed demo data on an empty DB |

`client/.env.example`: `VITE_API_URL` is only needed when the API lives on another domain.

**Secrets are never committed.** `.gitignore` excludes every `.env` file except the examples.

---

## 3. Tech stack and why

| Layer | Choice | Why |
|---|---|---|
| Database | **MongoDB + Mongoose** | Events are document-shaped and highly variable: each one has its own landing-page sections, form fields and ticket categories. Embedding them in the event document means one read renders a whole public page, and the schema can evolve without migrations. Registrations are a separate collection because they grow without bound. |
| API | **Express 5 + Node.js** | Small, well known, and Express 5 forwards async errors to the error handler natively, so controllers carry no try/catch boilerplate. |
| Validation | **Zod** | One declarative schema per endpoint. It strips unknown keys (a client can't set `registeredCount` or `organization`) and returns per-field error messages that the UI shows under each input. |
| Auth | **JWT in httpOnly cookies + bcrypt** | Stateless sessions. The token can't be read by JavaScript, which protects it from XSS. Organizers and the admin use separate cookies. |
| Frontend | **React 19 + Vite + React Router** | Fast dev server, code-split routes (lazy loading), and one shared `EventPage` component that renders the public page, the full preview and the builder's live preview. |
| Styling | **Tailwind CSS** | A consistent design system (brand palette, shadows, radii), easy responsive design, and small CSS output. |
| UI components | **Aceternity UI** (copy-paste, ported to JSX) | Sidebar, resizable navbar, bento grid, timeline, focus cards, infinite moving cards, flip words, background ripple, file upload, animated tooltip, input hover glow. Lives in `client/src/components/aceternity/`. Neutral palette, solid colours, no gradient buttons. |
| Motion | **Motion** (`motion/react`, formerly Framer Motion) | Page and step transitions, animated counters, layout animations for tabs and drag-and-drop, and the Aceternity components. Respects `prefers-reduced-motion`. |
| Other | `@dnd-kit` (drag-and-drop), `recharts` (charts), `qrcode` + `pdfkit` (QR tickets and PDF), `nodemailer` (email), `multer` (uploads), `helmet` + `express-rate-limit` (security) | |

---

## 4. Architecture

```
eventora/
├── server/                 Express API
│   ├── src/config          env + database connection (embedded MongoDB fallback)
│   ├── src/models          Organization, Event (tickets, form, landing embedded), Registration, Admin
│   ├── src/validators      Zod schemas for every request body/query
│   ├── src/middleware      auth (org/admin), ownedEvent (tenant guard), upload, validate, errors
│   ├── src/controllers     auth, dashboard, events, participants, public, admin
│   ├── src/services        seat reservation, mailer, QR/PDF tickets, defaults, seed
│   ├── src/utils           registration state machine, answer validation, helpers
│   └── tests               node:test + supertest API tests
└── client/                 React SPA
    ├── src/pages           public pages, organizer dashboard, event workspace tabs, admin
    ├── src/components      ui kit, layout, event-page renderer, landing builder
    ├── src/lib             axios client, formatting, shared constants, shared validation
    └── src/context         AuthContext
```

Request flow: React → axios (`withCredentials`) → `/api` → rate limit → auth middleware → `ownedEvent` tenant guard → Zod validation → controller → Mongoose → central error handler.

### Data model (ER diagram)

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    ORGANIZATION ||--o{ REGISTRATION : "owns (denormalised)"
    EVENT ||--o{ REGISTRATION : receives
    EVENT ||--|{ TICKET : "embeds tickets[]"
    EVENT ||--|{ FORM_FIELD : "embeds formFields[]"
    EVENT ||--|| LANDING : "embeds landing"
    LANDING ||--|{ SECTION : "embeds sections[]"

    ORGANIZATION {
        ObjectId _id
        string name
        string email UK
        string phone
        string password "bcrypt, select:false"
        string logo
        string description
        bool isActive
    }
    EVENT {
        ObjectId _id
        ObjectId organization FK
        string name
        string slug UK
        string category
        date startsAt
        date endsAt
        string mode "offline|online|hybrid"
        object venue
        number maxRegistrations
        number registeredCount
        date registrationOpensAt
        date registrationClosesAt
        bool registrationsClosed
        string status "draft|published|unpublished|cancelled"
        object moderation "takenDown, reason"
    }
    TICKET {
        ObjectId _id
        string name
        number quantity
        number sold
        bool isActive
    }
    FORM_FIELD {
        string key
        string label
        string type "text|textarea|email|phone|number|select|radio|checkbox|date|file"
        bool required
        array options
        object validation "minLength,maxLength,min,max"
        bool locked "core fields"
    }
    LANDING {
        string template "aurora|spotlight|minimal"
        object theme "colors, fonts, radius"
        object hero
    }
    SECTION {
        string id
        string type "about|highlights|schedule|speakers|sponsors|venue|gallery|faqs|contact|custom"
        bool visible
        mixed data
    }
    REGISTRATION {
        ObjectId _id
        string registrationId UK "EVT-XXXXXXXX"
        ObjectId event FK
        ObjectId organization FK
        object ticket "ticketId, name"
        string fullName
        string email
        string phone
        mixed answers
        string emailStatus
    }
    ADMIN {
        ObjectId _id
        string email UK
        string password
    }
```

Key indexes: `Organization.email` unique · `Event.slug` unique · `{organization, startsAt}` · `{status, startsAt}` · `Registration.registrationId` unique · `{event, email}` **unique** (one registration per email per event) · `{event, createdAt}`.

---

## 5. API reference (summary)

All routes are prefixed with `/api`. 🔒 = organizer session, 🛡 = admin session.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Organization signup (multipart, optional logo); emails a verification code |
| POST | `/auth/login` · `/auth/logout` | Session cookie in / out |
| POST | `/auth/verify-email` · `/auth/resend-code` | Confirm sign-up with the emailed 6-digit code / send a new one |
| POST | `/auth/forgot-password` · `/auth/reset-password` | Email a reset code / set a new password with it |
| GET / PATCH | `/auth/me` 🔒 | Current org / update profile |
| POST | `/uploads` 🔒 | Image upload → `{ url }` |
| GET | `/dashboard` 🔒 | Stats, upcoming/past events, recent registrations, 14-day trend |
| GET / POST | `/events` 🔒 | List / create event (with tickets) |
| GET / PATCH / DELETE | `/events/:id` 🔒 | Read / edit details / delete (cascades registrations) |
| PUT | `/events/:id/landing` 🔒 | Save landing page (template, theme, hero, sections) |
| PUT | `/events/:id/form` 🔒 | Save registration form fields |
| PUT | `/events/:id/tickets` 🔒 | Save ticket categories and capacity window |
| PATCH | `/events/:id/slug` 🔒 | Change public URL |
| POST | `/events/:id/status` 🔒 | `publish · unpublish · close · reopen · cancel` |
| GET | `/events/:id/stats` 🔒 | Per-category counts, seats left, daily trend, views |
| GET | `/events/:id/registrations` 🔒 | Paginated list with `search, ticket, from, to` |
| GET | `/events/:id/registrations/export` 🔒 | CSV download (same filters) |
| GET / DELETE | `/events/:id/registrations/:regId` 🔒 | One participant / remove (frees the seat) |
| GET | `/public/events` | Published upcoming events (home page) |
| GET | `/public/events/:slug` | Public event and registration state |
| POST | `/public/events/:slug/register` | Register (multipart: `ticketId`, `answers` JSON, files) |
| POST | `/public/events/:slug/report` | Report an event to the platform admin |
| GET | `/public/registrations/:id` | Confirmation / ticket page data (email masked) |
| GET | `/public/registrations/:id/ticket.pdf` | PDF ticket with QR |
| POST | `/admin/login` · `/admin/logout` | Admin session |
| GET | `/admin/overview` · `/admin/organizations` · `/admin/events` 🛡 | Platform data |
| PATCH | `/admin/organizations/:id` 🛡 | Activate / deactivate an organization |
| PATCH | `/admin/events/:id/takedown` 🛡 | Take an event down / restore it |
| GET | `/health` | Health check |

Errors always look like `{ "message": "...", "errors": { "field": "reason" } }` with the right status code (400 validation, 401 no session, 403 deactivated, 404 not found / not yours, 409 duplicate or sold out, 413 too large, 429 rate-limited).

A deeper walkthrough of every module, design decision and edge case is in [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).

---

## 6. Features

### Done (all 11 modules)
1. **Org auth:** signup with logo and description, login/logout, password strength meter, httpOnly JWT cookie, deactivated orgs are blocked on every request.
2. **Multi-tenancy:** every organizer query is scoped by `organization`. Another org's event returns **404** (not 403, so it doesn't reveal that the event exists).
3. **Dashboard:** total/active/upcoming events, registrations, a 14-day chart, upcoming and past events, recent registrations, a quick-create shortcut.
4. **Event creation:** a 5-step animated wizard (Basics → Date & venue → Organizer → Media → Tickets) with per-step validation. Banner, logo, **gallery** and **promo video** (YouTube/Vimeo) are bonuses.
5. **Landing page builder:** **3 templates** (Aurora, Spotlight, Minimal), 10 section types (About, Highlights, Schedule, Speakers, Sponsors, Venue + map, Gallery, FAQs, Contact, Custom), add/remove/show-hide, **drag-and-drop reordering**, colour palettes plus custom colours, 10 Google Fonts, corner radius, image uploads, and a **live preview in a real iframe** with desktop/mobile toggle and full-screen preview.
6. **Form builder:** text, textarea, email, phone, number, dropdown, radio, checkbox, date, **file upload**. Required/optional, options, placeholders, help text, **min/max length and value**, drag reordering, live preview. Name/email/phone are locked core fields.
7. **Tickets:** multiple categories with their own limits, an event-wide max, a registration open/close window, remaining seats shown publicly, and automatic stop when full, closed or ended.
8. **Publishing:** readable unique slugs (`/event/techfest-2027`, auto `-2` suffix), editable URL, publish/unpublish/close/reopen/cancel.
9. **Registration:** all answers saved, a unique `EVT-XXXXXXXX` ID, ticket stored, an animated confirmation page, a branded confirmation **email with QR code**, and a **PDF ticket download**.
10. **Event management:** stat cards, per-category progress bars, a daily **chart**, a participants table with search, ticket filter, date range and pagination, a detail drawer with all answers, **CSV export**, remove participant, edit, close, publish, cancel, delete.
11. **Admin panel (bonus):** separate login and cookie; view all orgs/events/registrations; activate or deactivate orgs; take down or restore events with a reason; view reported events.

**UI/UX:** responsive down to 360px, skeleton loaders, empty states, error states with retry, toasts, client **and** server validation (shared rules), step-by-step creation, reduced-motion support.

### Security & robustness
* **No overselling:** a seat is reserved with **one atomic `findOneAndUpdate`** whose filter checks both the event-wide and per-category limits. Tested with 5 concurrent requests for 1 seat.
* Duplicate registrations are blocked by a unique `{event, email}` index → 409.
* Helmet (CSP), CORS allow-list, rate limits on login/signup/registration/report, 1 MB JSON limit.
* Uploads: random filenames, MIME whitelist (no SVG, which can carry scripts), 5 MB max.
* XSS: React escaping, `javascript:` URLs stripped on the server and blocked on the client, no `dangerouslySetInnerHTML`.
* CSV formula-injection guard, regex escaping in search, generic login errors (no user enumeration), passwords never returned.

### Skipped / simplified
* **Paid tickets / payments:** not required. Every ticket is free.
* **Email verification and password reset** for organizers: out of scope for the time box.
* **QR check-in scanner app:** the QR encodes the ticket URL, which shows whether the ticket is valid. A scanning UI was not built.
* **File storage** is local disk (`server/uploads`). Production should use S3/Cloudinary (the upload middleware is the only place to change).
* Event-level time zone selection: times are stored in UTC and shown in the viewer's local time zone.

### Known issues
* The embedded MongoDB is for local development only. Production must set `MONGO_URI`.
* Page views count every load (there is no unique-visitor de-duplication).
* Local uploads are lost on ephemeral hosts (Render/Railway free tiers) unless a disk or object storage is attached.

### Assumptions
* An **active event** is one that is *published and not yet ended*.
* One registration per email per event (case-insensitive).
* Name, email and phone are always collected. Organizers can relabel them but not remove them.
* When no registration window is set, registrations are open from publish until the event **ends**.
* A cancelled event stays visible with a "Cancelled" notice so attendees are informed. Registrations stop.
* Ticket quantities can't be lowered below seats already sold, and categories with sales can't be deleted (they can be switched off).
* Deleting an event permanently deletes its registrations. Cancelling is the non-destructive alternative.

---

### Email verification and password reset (OTP)

* Sign-up creates the organization **unverified** and emails a 6-digit code; the session starts only after `POST /api/auth/verify-email`. Logging in to an unverified account returns `403 EMAIL_NOT_VERIFIED` and sends a fresh code.
* `POST /api/auth/forgot-password` → code by email → `POST /api/auth/reset-password` sets the new password and logs you in. The response is identical for unknown emails (no account enumeration).
* Codes expire after 10 minutes, are single-use, allow 5 wrong attempts, can be resent once a minute, and are stored only as an HMAC (never in plain text). Endpoints are rate limited.

## 7. Scripts

| Command (repo root) | What it does |
|---|---|
| `npm run install:all` | Install server and client dependencies |
| `npm run dev:server` / `npm run dev:client` | Run the API (watch mode) and the Vite dev server |
| `npm run seed` | Wipe and recreate demo data |
| `npm test` | API test suite (auth, tenant isolation, validation, capacity and concurrency, admin) |
| `npm run build` / `npm start` | Production build / serve API + built SPA |

---

## 8. Deployment (Render, one free service)

The repo ships a [`render.yaml`](render.yaml) Blueprint. Render builds the React app, and Express serves both the API and the SPA from one URL, so there is no CORS and cookies stay first-party.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/PriyamUttam-Dev/eventora)

| Setting | Value |
|---|---|
| Build | `npm --prefix server ci && npm --prefix client ci --include=dev && npm run build` |
| Start | `npm start` |
| Health check | `/api/health` |
| `JWT_SECRET` | generated by Render |
| `DEMO_EMBEDDED_DB=true` | runs the bundled MongoDB inside the service, so the demo needs no database account |
| `SEED_ON_EMPTY=true` | creates the demo organization, events and admin on boot |

**Database.** Set `MONGO_URI` to a MongoDB Atlas connection string and data persists across restarts and redeploys (demo data is seeded only into an empty database). Without it, `DEMO_EMBEDDED_DB=true` runs a throwaway MongoDB inside the service that resets on every restart. Uploaded images and documents are stored in MongoDB too (GridFS), so they persist whenever the database does.

**Email (OTP codes and tickets).** Render's free plan blocks outbound SMTP, so the server sends email over HTTPS: set `BREVO_API_KEY` (free: 300 emails/day) or `RESEND_API_KEY`, plus `MAIL_FROM` set to a sender address verified with that provider. `SMTP_*` still works where SMTP is allowed (e.g. locally). With no provider, production only logs emails (one-time codes appear in the Render logs), and local development uses an Ethereal sandbox inbox. `GET /api/health` reports which database and mail provider are active.

**Free plan.** The service sleeps after ~15 minutes idle; the first request then takes up to a minute.

