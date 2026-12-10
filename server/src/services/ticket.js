import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';
import { env } from '../config/env.js';

/** The QR encodes a link to the public verification page for this registration. */
export function ticketUrl(registrationId) {
  return `${env.PUBLIC_APP_URL.replace(/\/$/, '')}/r/${registrationId}`;
}

/** Public PNG of the QR code, used in emails (most email APIs can't send inline cid: images). */
export function qrImageUrl(registrationId) {
  return `${env.PUBLIC_APP_URL.replace(/\/$/, '')}/api/public/registrations/${registrationId}/qr.png`;
}

export function qrDataUrl(registrationId) {
  return QRCode.toDataURL(ticketUrl(registrationId), { margin: 1, width: 360, color: { dark: '#0F172A' } });
}

export function qrBuffer(registrationId) {
  return QRCode.toBuffer(ticketUrl(registrationId), { margin: 1, width: 360 });
}

const fmtDate = (d) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

/** Streams a one-page PDF ticket straight into the HTTP response. */
export async function streamTicketPdf(res, registration, event) {
  const qr = await qrBuffer(registration.registrationId);
  const primary = event.landing?.theme?.primaryColor || '#2F6BFF';

  const doc = new PDFDocument({ size: [420, 640], margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="ticket-${registration.registrationId}.pdf"`);
  doc.pipe(res);

  // Header band
  doc.rect(0, 0, 420, 170).fill(primary);
  doc.fillColor('#FFFFFF').font('Helvetica').fontSize(10).text('EVENT TICKET', 32, 34, { characterSpacing: 2 });
  doc.font('Helvetica-Bold').fontSize(22).text(event.name, 32, 56, { width: 356 });
  doc.font('Helvetica').fontSize(11).text(fmtDate(event.startsAt), 32, 128, { width: 356 });

  // Body
  const label = (t, y) => doc.fillColor('#64748B').font('Helvetica').fontSize(9).text(t.toUpperCase(), 32, y, { characterSpacing: 1 });
  const value = (t, y) => doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text(t, 32, y, { width: 356 });

  label('Attendee', 196);
  value(registration.fullName, 210);
  label('Ticket', 244);
  value(registration.ticket.name, 258);
  label('Venue', 292);
  value(event.mode === 'online' ? 'Online event' : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ') || 'TBA', 306);

  // Perforation
  doc.moveTo(20, 350).lineTo(400, 350).dash(4, { space: 4 }).strokeColor('#CBD5E1').stroke().undash();

  doc.image(qr, 130, 372, { width: 160 });
  doc.fillColor('#0F172A').font('Courier-Bold').fontSize(16).text(registration.registrationId, 0, 546, { align: 'center', width: 420 });
  doc.fillColor('#64748B').font('Helvetica').fontSize(9).text('Show this QR code at the entrance', 0, 570, { align: 'center', width: 420 });
  doc.fontSize(8).text('Powered by Eventora', 0, 606, { align: 'center', width: 420 });

  doc.end();
}
