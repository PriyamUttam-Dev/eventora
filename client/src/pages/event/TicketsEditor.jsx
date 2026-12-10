import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Info, Save } from 'lucide-react';
import { Button } from '../../components/ui';
import { TicketsStep, eventToForm, setPath, ticketsPayload, validateStep } from '../../components/EventFormSteps';
import { api, getErrorMessage } from '../../lib/api';

export default function TicketsEditor() {
  const { event, setEvent, reload } = useOutletContext();
  const [form, setForm] = useState(() => eventToForm(event));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (path, value) => setForm((f) => setPath(f, path, value));

  async function save() {
    const errs = validateStep('tickets', form);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please fix the highlighted fields');
    setSaving(true);
    try {
      const { data } = await api.put(`/events/${event._id}/tickets`, ticketsPayload(form));
      setEvent(data.event);
      setForm(eventToForm(data.event));
      reload();
      toast.success('Tickets updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="card p-6">
        <h2 className="text-lg font-bold text-ink">Ticket categories & capacity</h2>
        <p className="mb-6 text-sm text-ink-muted">All tickets are free. Categories control who can register and how many.</p>
        <TicketsStep form={form} set={set} errors={errors} />
        <div className="mt-6 flex justify-end">
          <Button icon={Save} loading={saving} onClick={save}>Save tickets</Button>
        </div>
      </div>
      <aside className="card h-fit space-y-3 p-5 text-sm text-ink-soft">
        <p className="flex items-center gap-2 font-bold text-ink"><Info className="h-4 w-4 text-brand-500" /> How capacity works</p>
        <p>A registration needs a seat in its <strong>category</strong> and under the <strong>event-wide limit</strong>. Whichever runs out first stops sign-ups.</p>
        <p>Registrations stop automatically when seats run out or the closing time passes.</p>
        <p>Categories with registrations can't be deleted — turn them off instead so existing attendees keep their ticket.</p>
      </aside>
    </div>
  );
}
