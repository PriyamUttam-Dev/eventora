import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { Otp } from '../models/Otp.js';
import { ApiError } from '../utils/ApiError.js';

export const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 60;

// Tests can't read the email, so in NODE_ENV=test the last code per email/purpose is kept here.
export const testCodes = new Map();

/** HMAC with the server secret: a leaked database alone is not enough to brute-force 6 digits offline. */
const hash = (email, purpose, code) =>
  crypto.createHmac('sha256', env.JWT_SECRET).update(`${purpose}:${email}:${code}`).digest('hex');

/**
 * Creates (or replaces) the code for this email + purpose and returns it so the caller can email it.
 * Throws 429 if a code was sent less than a minute ago, unless `force` is set.
 */
export async function issueOtp(email, purpose, { force = false } = {}) {
  email = email.toLowerCase().trim();
  const existing = await Otp.findOne({ email, purpose });
  if (existing && !force) {
    const wait = RESEND_COOLDOWN_SECONDS - Math.floor((Date.now() - existing.updatedAt.getTime()) / 1000);
    if (wait > 0) throw new ApiError(429, `Please wait ${wait}s before requesting another code.`, { retryAfter: wait });
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await Otp.findOneAndUpdate(
    { email, purpose },
    { codeHash: hash(email, purpose, code), attempts: 0, expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60_000) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  if (env.isTest) testCodes.set(`${purpose}:${email}`, code);
  return code;
}

/** Checks a code. Wrong codes count towards a limit; a correct code is consumed so it can't be reused. */
export async function verifyOtp(email, purpose, code) {
  email = email.toLowerCase().trim();
  const otp = await Otp.findOne({ email, purpose });
  const invalid = () => ApiError.badRequest('That code is incorrect or has expired.', { code: 'Incorrect or expired code' });

  if (!otp || otp.expiresAt < new Date()) throw invalid();
  if (otp.attempts >= MAX_ATTEMPTS) {
    await otp.deleteOne();
    throw ApiError.badRequest('Too many wrong attempts. Request a new code.', { code: 'Request a new code' });
  }

  const expected = Buffer.from(otp.codeHash, 'hex');
  const actual = Buffer.from(hash(email, purpose, String(code)), 'hex');
  if (!crypto.timingSafeEqual(expected, actual)) {
    otp.attempts += 1;
    await otp.save();
    throw invalid();
  }
  await otp.deleteOne();
}
