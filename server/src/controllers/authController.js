import { Organization } from '../models/Organization.js';
import { ApiError } from '../utils/ApiError.js';
import { ORG_COOKIE, clearSession, issueSession } from '../middleware/auth.js';

// POST /api/auth/register  (multipart: fields + optional "logo" file)
export async function register(req, res) {
  const exists = await Organization.exists({ email: req.body.email });
  if (exists) throw ApiError.conflict('An account with this email already exists', { email: 'Already in use' });

  const org = await Organization.create({
    ...req.body,
    logo: req.file ? `/uploads/${req.file.filename}` : '',
  });

  issueSession(res, ORG_COOKIE, { sub: org.id, role: 'org' });
  res.status(201).json({ organization: org });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  const org = await Organization.findOne({ email }).select('+password');

  // Same message whether the email or the password is wrong → no account enumeration.
  if (!org || !(await org.comparePassword(password))) throw ApiError.unauthorized('Invalid email or password');
  if (!org.isActive) throw ApiError.forbidden('This organization has been deactivated. Contact support.');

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
