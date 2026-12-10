import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Organization } from '../models/Organization.js';
import { Admin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';

// Separate cookies so an admin session and an org session never overwrite each other.
export const ORG_COOKIE = 'eventora_org';
export const ADMIN_COOKIE = 'eventora_admin';

const cookieOptions = () => ({
  httpOnly: true, // JavaScript in the page cannot read it → XSS cannot steal the session
  secure: env.COOKIE_SECURE, // HTTPS only in production
  sameSite: env.COOKIE_SAMESITE, // CSRF protection for cross-site requests
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

export function issueSession(res, cookieName, payload) {
  const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  res.cookie(cookieName, token, cookieOptions());
  return token;
}

export function clearSession(res, cookieName) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(cookieName, opts);
}

function readToken(req, cookieName) {
  if (req.cookies?.[cookieName]) return req.cookies[cookieName];
  // Bearer header fallback for API clients / tests.
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function verify(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please log in again.');
  }
}

/** Only logged-in, active organizations get through. Sets req.org. */
export async function requireOrg(req, _res, next) {
  const token = readToken(req, ORG_COOKIE);
  if (!token) throw ApiError.unauthorized();
  const payload = verify(token);
  if (payload.role !== 'org') throw ApiError.unauthorized();

  const org = await Organization.findById(payload.sub);
  if (!org) throw ApiError.unauthorized();
  // Checked on every request, so deactivation by the admin takes effect immediately.
  if (!org.isActive) throw ApiError.forbidden('This organization has been deactivated by the platform admin.');

  req.org = org;
  next();
}

export async function requireAdmin(req, _res, next) {
  const token = readToken(req, ADMIN_COOKIE);
  if (!token) throw ApiError.unauthorized();
  const payload = verify(token);
  if (payload.role !== 'admin') throw ApiError.forbidden();

  const admin = await Admin.findById(payload.sub);
  if (!admin) throw ApiError.unauthorized();
  req.admin = admin;
  next();
}
