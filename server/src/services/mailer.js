import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { qrBuffer, qrImageUrl, ticketUrl } from './ticket.js';

let transporterPromise = null;

// A blocked SMTP port must fail fast instead of hanging the HTTP request for minutes.
const SMTP_TIMEOUTS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 };

/** "Eventora <no-reply@x.com>" -> { name: 'Eventora', email: 'no-reply@x.com' } */
function parseFrom(from) {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(from);
  return m ? { name: m[1].trim() || 'Eventora', email: m[2].trim() } : { name: 'Eventora', email: from.trim() };
}

/** Which delivery method is active, for logs and the health check. */
export function mailProvider() {
  if (env.BREVO_API_KEY) return 'brevo';
  if (env.RESEND_API_KEY) return 'resend';
  if (env.SMTP_HOST) return 'smtp';
  // Ethereal is SMTP too, and hosts like Render's free plan block SMTP ports, so in production
  // with no provider configured we only log (the one-time code is printed in the server log).
  return env.isTest || env.isProd ? 'log' : 'ethereal';
}

/**
 * SMTP transport, used only when no HTTPS email API is configured:
 *  1. Real SMTP if SMTP_HOST is set (works locally; Render's free plan blocks SMTP ports)
 *  2. Otherwise an Ethereal sandbox inbox (free fake SMTP; preview URL printed in the console)
 *  3. Otherwise (offline / tests) a JSON transport that just logs.
 */
function getTransporter() {
  if (transporterPromise) return transporterPromise;
  transporterPromise = (async () => {
    if (env.SMTP_HOST) {
      return nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
        ...SMTP_TIMEOUTS,
      });
    }
    if (mailProvider() === 'ethereal') {
      try {
        const account = await nodemailer.createTestAccount();
        console.log(`[mail] Using Ethereal sandbox inbox: ${account.user}`);
        return nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: { user: account.user, pass: account.pass },
          ...SMTP_TIMEOUTS,
        });
      } catch {
        console.warn('[mail] Could not create Ethereal account, emails will only be logged');
      }
    }
    return nodemailer.createTransport({ jsonTransport: true });
  })();
  return transporterPromise;
}

async function postJson(url, headers, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${url} responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/**
 * Sends one email through whichever provider is configured.
 * attachments: [{ filename, content: Buffer }]
 */
async function deliver({ to, subject, html, text, attachments = [] }) {
  const provider = mailProvider();
  const from = parseFrom(env.MAIL_FROM);

  if (provider === 'brevo') {
    await postJson(
      'https://api.brevo.com/v3/smtp/email',
      { 'api-key': env.BREVO_API_KEY },
      {
        sender: from,
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
        ...(attachments.length && { attachment: attachments.map((a) => ({ name: a.filename, content: a.content.toString('base64') })) }),
      }
    );
    return;
  }
  if (provider === 'resend') {
    await postJson(
      'https://api.resend.com/emails',
      { authorization: `Bearer ${env.RESEND_API_KEY}` },
      {
        from: `${from.name} <${from.email}>`,
        to: [to],
        subject,
        html,
        text,
        ...(attachments.length && { attachments: attachments.map((a) => ({ filename: a.filename, content: a.content.toString('base64') })) }),
      }
    );
    return;
  }

  const transporter = await getTransporter();
  const info = await transporter.sendMail({ from: env.MAIL_FROM, to, subject, html, text, attachments });
  const preview = nodemailer.getTestMessageUrl(info);
  if (preview) console.log(`[mail] "${subject}" -> preview: ${preview}`);
}

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function confirmationHtml(reg, event, orgName) {
  const color = event.landing?.theme?.primaryColor || '#2F6BFF';
  const when = new Date(event.startsAt).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const where =
    event.mode === 'online' ? 'Online' : [event.venue?.name, event.venue?.address, event.venue?.city].filter(Boolean).join(', ');

  return `<!doctype html><html><body style="margin:0;background:#F4F6FB;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#0F172A">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,.08)">
    <tr><td style="background:${color};padding:32px;color:#fff">
      <div style="font-size:12px;letter-spacing:2px;opacity:.85">YOU'RE REGISTERED</div>
      <div style="font-size:24px;font-weight:700;margin-top:8px">${esc(event.name)}</div>
      <div style="font-size:14px;margin-top:6px;opacity:.9">Hosted by ${esc(orgName)}</div>
    </td></tr>
    <tr><td style="padding:28px 32px">
      <p style="margin:0 0 16px">Hi ${esc(reg.fullName)}, your seat is confirmed. Keep this email handy.</p>
      <table width="100%" style="font-size:14px;border-collapse:collapse">
        <tr><td style="color:#64748B;padding:6px 0;width:140px">Registration ID</td><td style="font-family:monospace;font-weight:700">${esc(reg.registrationId)}</td></tr>
        <tr><td style="color:#64748B;padding:6px 0">Ticket</td><td>${esc(reg.ticket.name)}</td></tr>
        <tr><td style="color:#64748B;padding:6px 0">When</td><td>${esc(when)} (IST)</td></tr>
        <tr><td style="color:#64748B;padding:6px 0">Where</td><td>${esc(where || 'TBA')}</td></tr>
      </table>
      <div style="text-align:center;margin:28px 0 8px"><img src="${qrImageUrl(reg.registrationId)}" width="180" height="180" alt="QR code"/></div>
      <div style="text-align:center;font-size:12px;color:#64748B">Show this QR code at the entrance</div>
      <div style="text-align:center;margin-top:24px">
        <a href="${ticketUrl(reg.registrationId)}" style="background:${color};color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;display:inline-block">View / download ticket</a>
      </div>
    </td></tr>
    <tr><td style="padding:16px 32px;background:#F8FAFC;font-size:12px;color:#94A3B8;text-align:center">Sent by Eventora on behalf of ${esc(orgName)}</td></tr>
  </table></td></tr></table></body></html>`;
}

/** Never throws: a mail outage must not fail a registration. Returns true if sent. */
export async function sendRegistrationEmail(reg, event, orgName) {
  try {
    await deliver({
      to: reg.email,
      subject: `You're registered: ${event.name} (${reg.registrationId})`,
      html: confirmationHtml(reg, event, orgName),
      text: `Hi ${reg.fullName}, you're registered for ${event.name}. Registration ID: ${reg.registrationId}. Ticket: ${ticketUrl(reg.registrationId)}`,
      attachments: [{ filename: `ticket-${reg.registrationId}-qr.png`, content: await qrBuffer(reg.registrationId) }],
    });
    return true;
  } catch (err) {
    console.error('[mail] Failed to send confirmation:', err.message);
    return false;
  }
}

const OTP_COPY = {
  'verify-email': { subject: 'Your Eventora verification code', lead: 'Use this code to verify your email and finish creating your organization.' },
  'reset-password': { subject: 'Your Eventora password reset code', lead: 'Use this code to reset your password. If you did not ask for this, you can ignore this email.' },
};

function otpHtml(code, purpose, minutes) {
  const copy = OTP_COPY[purpose];
  return `<!doctype html><html><body style="margin:0;background:#FAFAFA;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#171717">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
  <table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border:1px solid #E5E5E5;border-radius:14px">
    <tr><td style="padding:32px">
      <div style="font-size:15px;font-weight:700">Eventora</div>
      <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#404040">${copy.lead}</p>
      <div style="margin:24px 0;padding:18px;background:#F5F5F5;border-radius:10px;text-align:center;font-family:Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:10px">${code}</div>
      <p style="margin:0;font-size:13px;color:#737373">The code expires in ${minutes} minutes. Never share it with anyone.</p>
    </td></tr>
  </table></td></tr></table></body></html>`;
}

/**
 * Sends a one-time code. Unlike the confirmation email this throws, so the API can tell the user
 * the code could not be sent instead of leaving them waiting for an email that never comes.
 */
export async function sendOtpEmail(email, code, purpose, minutes) {
  if (mailProvider() === 'ethereal' || mailProvider() === 'log') {
    // No real email provider: keep the flow testable by printing the code in the server log.
    console.log(`[mail] ${purpose} code for ${email}: ${code} (no email provider configured)`);
  }
  try {
    await deliver({
      to: email,
      subject: OTP_COPY[purpose].subject,
      html: otpHtml(code, purpose, minutes),
      text: `${OTP_COPY[purpose].lead}\n\nYour code: ${code}\n\nIt expires in ${minutes} minutes.`,
    });
  } catch (err) {
    console.error('[mail] Failed to send code:', err.message);
    throw new ApiError(502, 'We could not send the code email right now. Please try again in a minute.');
  }
}
