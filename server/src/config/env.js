import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

function required(name, devFallback) {
  const value = process.env[name];
  if (value) return value;
  if (isProd) throw new Error(`Missing required environment variable: ${name}`);
  return devFallback;
}

/**
 * Every setting the server reads lives here, so the rest of the code never
 * touches process.env directly. Missing secrets crash on boot in production
 * instead of failing silently later.
 */
export const env = {
  NODE_ENV,
  isProd,
  isTest: NODE_ENV === 'test',
  PORT: Number(process.env.PORT) || 5000,

  // Empty in development = start an embedded MongoDB automatically.
  MONGO_URI: process.env.MONGO_URI || '',
  // Lets a hosted demo (e.g. Render free plan) run the embedded MongoDB in production.
  // Data lives only as long as the process, and demo data is re-seeded on every boot.
  DEMO_EMBEDDED_DB: process.env.DEMO_EMBEDDED_DB === 'true',

  JWT_SECRET: required('JWT_SECRET', 'dev-only-insecure-secret-change-me'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  // Comma separated list of origins allowed to call the API with cookies.
  // RENDER_EXTERNAL_URL is set by Render automatically, so a single-service deploy needs no extra config.
  CLIENT_URL: (process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  // Base URL used inside emails / QR codes for public links.
  PUBLIC_APP_URL:
    process.env.PUBLIC_APP_URL || process.env.CLIENT_URL?.split(',')[0] || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',

  // "none" is needed when the frontend and API live on different domains (Vercel + Render).
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || 'lax',
  COOKIE_SECURE: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd,

  // HTTPS email APIs (work on hosts that block SMTP ports, like Render's free plan). First one set wins.
  BREVO_API_KEY: process.env.BREVO_API_KEY || '',
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  MAIL_FROM: process.env.MAIL_FROM || 'Eventora <no-reply@eventora.dev>',

  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@eventora.dev',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@1234',

  SEED_ON_EMPTY: process.env.SEED_ON_EMPTY ? process.env.SEED_ON_EMPTY === 'true' : !isProd,
};
