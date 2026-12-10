import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, CalendarClock, Check, FileText, Image as ImageIcon, Rocket, Ticket, UserRound } from 'lucide-react';
import { PageHeader } from '../components/layout/AppShell';
import { Button } from '../components/ui';
import {
  BasicsStep, MediaStep, OrganizerStep, ScheduleStep, TicketsStep, detailsPayload, emptyEventForm, setPath, ticketsPayload, validateStep,
} from '../components/EventFormSteps';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage, getFieldErrors } from '../lib/api';

const STEPS = [
  { key: 'basics', title: 'Basics', desc: 'Name, category & description', icon: FileText, Component: BasicsStep },
  { key: 'schedule', title: 'Date & venue', desc: 'When and where it happens', icon: CalendarClock, Component: ScheduleStep },
  { key: 'organizer', title: 'Organizer', desc: 'Who is running it, contact info', icon: UserRound, Component: OrganizerStep },
  { key: 'media', title: 'Media', desc: 'Banner, logo, gallery, video', icon: ImageIcon, Component: MediaStep },
  { key: 'tickets', title: 'Tickets', desc: 'Categories, capacity, window', icon: Ticket, Component: TicketsStep },
];

/** Step-by-step event creation (UI/UX requirement: "easy, step-by-step event creation flow"). */
export default function CreateEvent() {
  const { org } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => emptyEventForm(org));
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (path, value) => {
    setForm((f) => setPath(f, path, value));
    if (errors[path]) setErrors(({ [path]: _, ...rest }) => rest);
  };

  const go = (to) => {
    if (to > step) {
      const errs = validateStep(STEPS[step].key, form);
      setErrors(errs);
      if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    }
    setDir(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function create() {
    for (let i = 0; i < STEPS.length; i += 1) {
      const errs = validateStep(STEPS[i].key, form);
      if (Object.keys(errs).length) {
        setErrors(errs);
        setStep(i);
        return toast.error(`Check the "${STEPS[i].title}" step`);
      }
    }
    setSaving(true);
    try {
      const { data } = await api.post('/events', { ...detailsPayload(form), ...ticketsPayload(form) });
      toast.success('Event created! Now make the page yours.');
      navigate(`/dashboard/events/${data.event._id}/landing`);
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const { Component } = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <>
      <PageHeader eyebrow={`Step ${step + 1} of ${STEPS.length}`} title="Create a new event" description="You can change everything later." />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* stepper */}
        <nav className="card h-fit p-3">
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-neutral-100 lg:hidden">
            <motion.div className="h-full bg-brand-500" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {STEPS.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li key={s.key} className="shrink-0">
                  <button onClick={() => (i < step ? go(i) : i === step + 1 ? go(i) : null)} className={clsx('flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition', active ? 'bg-brand-50' : 'hover:bg-neutral-50')}>
                    <span className={clsx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition', done ? 'bg-emerald-600 text-white' : active ? 'bg-neutral-900 text-white shadow-button' : 'bg-white text-ink-muted shadow-input')}>
                      {done ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                    </span>
                    <span className="hidden lg:block">
                      <span className={clsx('block text-sm font-bold', active ? 'text-brand-700' : 'text-ink')}>{s.title}</span>
                      <span className="block text-xs text-ink-muted">{s.desc}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="card overflow-hidden">
          <div className="border-b border-neutral-100 px-6 py-5">
            <h2 className="text-lg font-bold text-ink">{STEPS[step].title}</h2>
            <p className="text-sm text-ink-muted">{STEPS[step].desc}</p>
          </div>
          <div className="relative overflow-hidden px-6 py-6">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={step}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <Component form={form} set={set} errors={errors} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-100 bg-neutral-50/60 px-6 py-4">
            <Button variant="ghost" icon={ArrowLeft} onClick={() => (step ? go(step - 1) : navigate(-1))}>
              {step ? 'Back' : 'Cancel'}
            </Button>
            {last ? (
              <Button icon={Rocket} loading={saving} onClick={create}>
                Create event
              </Button>
            ) : (
              <Button iconRight={ArrowRight} onClick={() => go(step + 1)}>
                Continue
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
