import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { Button } from '../../components/ui';
import { BasicsStep, MediaStep, OrganizerStep, ScheduleStep, detailsPayload, eventToForm, setPath, validateStep } from '../../components/EventFormSteps';
import { api, getErrorMessage, getFieldErrors } from '../../lib/api';

const PARTS = [
  { key: 'basics', title: 'Basic details', Component: BasicsStep },
  { key: 'schedule', title: 'Date, time & venue', Component: ScheduleStep },
  { key: 'organizer', title: 'Organizer & contact', Component: OrganizerStep },
  { key: 'media', title: 'Media', Component: MediaStep },
];

/** Edit event details — reuses the same step components as the creation wizard. */
export default function EventDetails() {
  const { event, setEvent } = useOutletContext();
  const [form, setForm] = useState(() => eventToForm(event));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (path, value) => setForm((f) => setPath(f, path, value));

  async function save() {
    const errs = PARTS.reduce((acc, p) => ({ ...acc, ...validateStep(p.key, form) }), {});
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    setSaving(true);
    try {
      const { data } = await api.patch(`/events/${event._id}`, detailsPayload(form));
      setEvent(data.event);
      toast.success('Event details saved');
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 pb-24">
      {PARTS.map(({ key, title, Component }) => (
        <section key={key} className="card p-6">
          <h2 className="mb-5 text-lg font-bold text-ink">{title}</h2>
          <Component form={form} set={set} errors={errors} />
        </section>
      ))}
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button size="lg" icon={Save} loading={saving} onClick={save} className="shadow-lift">
          Save changes
        </Button>
      </div>
    </div>
  );
}
