import { Organization } from '../models/Organization.js';
import { ApiError } from '../utils/ApiError.js';
import { ORG_COOKIE, clearSession, issueSession } from '../middleware/auth.js';
import { sendOtpEmail } from '../services/mailer.js';
import { OTP_TTL_MINUTES, issueOtp, verifyOtp } from '../services/otp.js';

// POST /api/auth/register  (multipart: fields + optional "logo" file)
// Creates the account unverified and emails a 6-digit code; the session starts only after /verify-email.
export async function register(req, res) {
  const { email } = req.body;
  const logo = req.file ? `/uploads/${req.file.filename}` : undefined;
  const existing = await Organization.findOne({ email });

  // emailVerified is undefined for accounts made before verification existed: treat them as verified.
  if (existing && existing.emailVerified !== false) {
    throw ApiError.conflict('An account with this email already exists', { email: 'Already in use' });
  }

  if (existing) {
    // Signed up before but never verified: take the latest details (only the inbox owner can finish).
    Object.assign(existing, req.body, logo ? { logo } : {});
    await existing.save();
  } else {
    await Organization.create({ ...req.body, logo: logo || '', emailVerified: false });
  }

  const code = await issueOtp(email, 'verify-email', { force: !existing });
  await sendOtpEmail(email, code, 'verify-email', OTP_TTL_MINUTES);
  res.status(201).json({ verificationRequired: true, email });
}

// POST /api/auth/verify-email  { email, code }
export async function verifyEmail(req, res) {
  const { email, code } = req.body;
  await verifyOtp(email, 'verify-email', code);
  const org = await Organization.findOne({ email });
  if (!org) throw ApiError.badRequest('That code is incorrect or has expired.');

  org.emailVerified = true;
  org.lastLoginAt = new Date();
  await org.save();
  issueSession(res, ORG_COOKIE, { sub: org.id, role: 'org' });
  res.json({ organization: org });
}

// POST /api/auth/resend-code  { email, purpose }
export async function resendCode(req, res) {
  const { email, purpose } = req.body;
  const org = await Organization.findOne({ email });
  const eligible =
    org && org.isActive && (purpose === 'reset-password' || org.emailVerified === false);
  if (eligible) {
    const code = await issueOtp(email, purpose);
    await sendOtpEmail(email, code, purpose, OTP_TTL_MINUTES);
  }
  // Same answer either way, so this endpoint can't be used to discover which emails have accounts.
  res.json({ message: 'If that email needs a code, a new one is on its way.' });
}

// POST /api/auth/forgot-password  { email }
export async function forgotPassword(req, res) {
  const { email } = req.body;
  const org = await Organization.findOne({ email });
  if (org?.isActive) {
    const code = await issueOtp(email, 'reset-password', { force: true });
    await sendOtpEmail(email, code, 'reset-password', OTP_TTL_MINUTES);
  }
  res.json({ message: 'If an account exists for that email, we sent a reset code.' });
}

// POST /api/auth/reset-password  { email, code, password }
export async function resetPassword(req, res) {
  const { email, code, password } = req.body;
  await verifyOtp(email, 'reset-password', code);
  const org = await Organization.findOne({ email });
  if (!org) throw ApiError.badRequest('That code is incorrect or has expired.');
  if (!org.isActive) throw ApiError.forbidden('This organization has been deactivated. Contact support.');

  org.password = password;
  org.emailVerified = true; // receiving the code proves they own the inbox
  org.lastLoginAt = new Date();
  await org.save();
  issueSession(res, ORG_COOKIE, { sub: org.id, role: 'org' });
  res.json({ organization: org });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  const org = await Organization.findOne({ email }).select('+password');

  // Same message whether the email or the password is wrong → no account enumeration.
  if (!org || !(await org.comparePassword(password))) throw ApiError.unauthorized('Invalid email or password');
  if (!org.isActive) throw ApiError.forbidden('This organization has been deactivated. Contact support.');

  if (org.emailVerified === false) {
    // Correct password but unverified: send a fresh code (unless one went out in the last minute).
    try {
      const code = await issueOtp(email, 'verify-email');
      await sendOtpEmail(email, code, 'verify-email', OTP_TTL_MINUTES);
    } catch (err) {
      if (err.status !== 429) throw err;
    }
    throw new ApiError(403, 'Please verify your email first. We sent a 6-digit code to your inbox.', {
      code: 'EMAIL_NOT_VERIFIED',
      email: org.email,
    });
  }

  org.lastLoginAt = new Date();
  await org.save();

  issueSession(res, ORG_COOKIE, { sub: org.id, role: 'org' });
  res.json({ organization: org });
}

// POST /api/auth/logout
export function logout(_req, res) {
  clearSession(res, ORG_COOKIE);
  res.json({ message: 'Logged out' });
}

// GET /api/auth/me
export function me(req, res) {
  res.json({ organization: req.org });
}

// PATCH /api/auth/me
export async function updateProfile(req, res) {
  Object.assign(req.org, req.body);
  if (req.file) req.org.logo = `/uploads/${req.file.filename}`;
  await req.org.save();
  res.json({ organization: req.org });
}
