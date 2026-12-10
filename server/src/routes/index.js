import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { requireAdmin, requireOrg } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loadOwnedEvent } from '../middleware/ownedEvent.js';
import { imageUpload, registrationUpload } from '../middleware/upload.js';
import * as S from '../validators/schemas.js';
import { mailProvider } from '../services/mailer.js';
import * as auth from '../controllers/authController.js';
import * as dashboard from '../controllers/dashboardController.js';
import * as events from '../controllers/eventController.js';
import * as participants from '../controllers/participantController.js';
import * as pub from '../controllers/publicController.js';
import * as admin from '../controllers/adminController.js';

const router = Router();

// Brute-force / spam protection. Disabled in tests so they can hammer endpoints.
const limiter = (max, minutes = 15) =>
  rateLimit({ windowMs: minutes * 60 * 1000, limit: env.isTest ? 10_000 : max, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many attempts. Please try again in a few minutes.' } });
const authLimiter = limiter(20);
const registerLimiter = limiter(30, 10);

router.get('/health', (_req, res) =>
  res.json({ ok: true, time: new Date().toISOString(), db: env.MONGO_URI ? 'external' : 'embedded', mail: mailProvider() })
);

/* ---------- Organization auth ---------- */
router.post('/auth/register', authLimiter, imageUpload.single('logo'), validate(S.signupSchema), auth.register);
router.post('/auth/login', authLimiter, validate(S.loginSchema), auth.login);
// Email one-time codes: verify a new account, and reset a forgotten password.
const otpLimiter = limiter(10);
router.post('/auth/verify-email', otpLimiter, validate(S.verifyOtpSchema), auth.verifyEmail);
router.post('/auth/resend-code', otpLimiter, validate(S.resendCodeSchema), auth.resendCode);
router.post('/auth/forgot-password', otpLimiter, validate(S.emailOnlySchema), auth.forgotPassword);
router.post('/auth/reset-password', otpLimiter, validate(S.resetPasswordSchema), auth.resetPassword);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireOrg, auth.me);
router.patch('/auth/me', requireOrg, imageUpload.single('logo'), validate(S.profileSchema), auth.updateProfile);

/* ---------- Generic image upload (banners, speaker photos, sponsor logos...) ---------- */
router.post('/uploads', requireOrg, imageUpload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file received' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

/* ---------- Organization dashboard ---------- */
router.get('/dashboard', requireOrg, dashboard.getDashboard);

/* ---------- Events (every :id route goes through loadOwnedEvent = tenant check) ---------- */
router.get('/events', requireOrg, events.listEvents);
router.post('/events', requireOrg, validate(S.createEventSchema), events.createEvent);

const owned = [requireOrg, loadOwnedEvent];
router.get('/events/:id', owned, events.getEvent);
router.patch('/events/:id', owned, validate(S.updateEventSchema), events.updateEvent);
router.delete('/events/:id', owned, events.deleteEvent);
router.put('/events/:id/landing', owned, validate(S.landingSchema), events.updateLanding);
router.put('/events/:id/form', owned, validate(S.formSchema), events.updateForm);
router.put('/events/:id/tickets', owned, validate(S.ticketsSchema), events.updateTickets);
router.patch('/events/:id/slug', owned, validate(S.slugSchema), events.updateSlug);
router.post('/events/:id/status', owned, validate(S.statusSchema), events.changeStatus);
router.get('/events/:id/stats', owned, events.getStats);

router.get('/events/:id/registrations', owned, validate(S.registrationQuerySchema, 'query'), participants.listParticipants);
router.get('/events/:id/registrations/export', owned, validate(S.registrationQuerySchema, 'query'), participants.exportParticipants);
router.get('/events/:id/registrations/:regId', owned, participants.getParticipant);
router.delete('/events/:id/registrations/:regId', owned, participants.deleteParticipant);

/* ---------- Public (no login) ---------- */
router.get('/public/events', pub.listPublicEvents);
router.get('/public/events/:slug', pub.getPublicEvent);
router.post('/public/events/:slug/register', registerLimiter, registrationUpload.any(), pub.registerForEvent);
router.post('/public/events/:slug/report', limiter(10), validate(S.reportSchema), pub.reportEvent);
router.get('/public/registrations/:registrationId', pub.getPublicRegistration);
router.get('/public/registrations/:registrationId/ticket.pdf', pub.downloadTicket);
router.get('/public/registrations/:registrationId/qr.png', pub.ticketQr);

/* ---------- Platform admin ---------- */
router.post('/admin/login', authLimiter, validate(S.loginSchema), admin.adminLogin);
router.post('/admin/logout', admin.adminLogout);
router.get('/admin/me', requireAdmin, admin.adminMe);
router.get('/admin/overview', requireAdmin, admin.overview);
router.get('/admin/organizations', requireAdmin, admin.listOrganizations);
router.patch('/admin/organizations/:id', requireAdmin, validate(S.orgActiveSchema), admin.setOrganizationActive);
router.get('/admin/events', requireAdmin, admin.listAllEvents);
router.patch('/admin/events/:id/takedown', requireAdmin, validate(S.takedownSchema), admin.setTakedown);

export default router;
