import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { qrBuffer, ticketUrl } from './ticket.js';

let transporterPromise = null;

/**
 * Picks a transport once and reuses it:
 *  1. Real SMTP if SMTP_HOST is set (Gmail app password, Mailtrap, SendGrid SMTP, Resend SMTP...)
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
      });
    }
    if (!env.isTest) {
      try {
        const account = await nodemailer.createTestAccount();
        console.log(`[mail] Using Ethereal sandbox inbox: ${account.user}`);
        return nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: { user: account.user, pass: account.pass },
        });
      } catch {
        console.warn('[mail] Could not create Ethereal account, emails will only be logged');
      }
    }
    return nodemailer.createTransport({ jsonTransport: true });
  })();
  return transporterPromise;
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
      <div style="text-align:center;margin:28px 0 8px"><img src="cid:ticket-qr" width="180" height="180" alt="QR code"/></div>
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
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: env.MAIL_FROM,
      to: reg.email,
      subject: `You're registered: ${event.name} (${reg.registrationId})`,
      html: confirmationHtml(reg, event, orgName),
      text: `Hi ${reg.fullName}, you're registered for ${event.name}. Registration ID: ${reg.registrationId}. Ticket: ${ticketUrl(reg.registrationId)}`,
      attachments: [{ filename: 'ticket-qr.png', content: await qrBuffer(reg.registrationId), cid: 'ticket-qr' }],
    });
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log(`[mail] Confirmation for ${reg.registrationId}: ${preview}`);
    return true;
  } catch (err) {
    console.error('[mail] Failed to send confirmation:', err.message);
    return false;
  }
}
