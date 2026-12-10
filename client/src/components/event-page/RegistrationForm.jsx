import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, getFieldErrors } from '../../lib/api';
import { validateAnswers } from '../../lib/validateAnswers';
import { DynamicField } from './DynamicField';

/**
 * The public registration form, generated from event.formFields.
 * Validates in the browser first (instant feedback), then the server validates again.
 */
export function RegistrationForm({ event, tickets, state, preview }) {
  const navigate = useNavigate();
  const available = tickets.filter((t) => t.remaining > 0);
  const [ticketId, setTicketId] = useState(available.length === 1 ? available[0]._id : '');
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const setValue = (key, v) => {
    setAnswers((a) => ({ ...a, [key]: v }));
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (preview) return toast('This is a preview — registration is disabled here.', { icon: '👀' });

    const files = Object.fromEntries(event.formFields.filter((f) => f.type === 'file' && answers[f.key]).map((f) => [f.key, answers[f.key]]));
    const textAnswers = Object.fromEntries(Object.entries(answers).filter(([k]) => !files[k]));
    const { errors: clientErrors } = validateAnswers(event.formFields, textAnswers, files);
    if (!ticketId) clientErrors.ticketId = 'Please choose a ticket';
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      document.getElementById(clientErrors.ticketId ? 'ticket-picker' : `f-${Object.keys(clientErrors)[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const fd = new FormData();
    fd.append('ticketId', ticketId);
    fd.append('answers', JSON.stringify(textAnswers));
    for (const [key, file] of Object.entries(files)) fd.append(key, file);

    setSubmitting(true);
    try {
      const { data } = await api.post(`/public/events/${event.slug}/register`, fd);
      navigate(`/r/${data.registrationId}?new=1`);
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!state.open && !preview) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ background: 'var(--ev-primary-soft)', color: 'var(--ev-primary)' }}>
          <Lock className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--ev-heading)' }}>Registrations unavailable</h3>
        <p className="mt-2 max-w-sm" style={{ color: 'var(--ev-muted)' }}>{state.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 p-6 sm:p-8">
      <div id="ticket-picker">
        <p className="mb-3 text-sm font-semibold">
          Choose your ticket <span className="text-rose-500">*</span>
        </p>
        <div className="grid gap-3">
          {tickets.map((t) => {
            const soldOut = t.remaining <= 0;
            const active = ticketId === t._id;
            return (
              <motion.button
                key={t._id}
                type="button"
                whileTap={{ scale: soldOut ? 1 : 0.99 }}
                disabled={soldOut}
                onClick={() => {
                  setTicketId(t._id);
                  setErrors(({ ticketId: _, ...r }) => r);
                }}
                className="relative flex items-center justify-between gap-4 px-4 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  background: active ? 'var(--ev-primary-soft)' : 'var(--ev-surface)',
                  border: `1.5px solid ${active ? 'var(--ev-primary)' : 'var(--ev-border)'}`,
                  borderRadius: 'var(--ev-radius-sm)',
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2" style={{ borderColor: active ? 'var(--ev-primary)' : 'var(--ev-border)' }}>
                    <AnimatePresence>{active && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--ev-primary)' }} />}</AnimatePresence>
                  </span>
                  <span>
                    <span className="block font-bold">{t.name}</span>
                    {t.description && <span className="block text-xs" style={{ color: 'var(--ev-muted)' }}>{t.description}</span>}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-extrabold" style={{ color: 'var(--ev-primary)' }}>FREE</span>
                  <span className="block text-xs font-semibold" style={{ color: soldOut ? '#F43F5E' : t.remaining <= 10 ? 'var(--ev-accent)' : 'var(--ev-muted)' }}>
                    {soldOut ? 'Sold out' : `${t.remaining} left`}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
        {errors.ticketId && <p className="mt-2 text-xs font-semibold text-rose-500">{errors.ticketId}</p>}
      </div>

      <div className="h-px" style={{ background: 'var(--ev-border)' }} />

      {event.formFields.map((field) => (
        <DynamicField key={field.key} field={field} value={answers[field.key]} onChange={(v) => setValue(field.key, v)} error={errors[field.key]} disabled={submitting} />
      ))}

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="flex w-full items-center justify-center gap-2 px-6 py-4 text-base font-bold shadow-lg disabled:opacity-70"
        style={{ background: 'var(--ev-primary)', color: 'var(--ev-on-primary)', borderRadius: 'var(--ev-radius-sm)' }}
      >
        {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
        {submitting ? 'Registering…' : preview ? 'Register (disabled in preview)' : 'Complete registration'}
      </motion.button>
      <p className="text-center text-xs" style={{ color: 'var(--ev-muted)' }}>
        You will receive a confirmation email with your QR ticket.
      </p>
    </form>
  );
}
