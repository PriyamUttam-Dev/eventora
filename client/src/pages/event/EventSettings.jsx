import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Ban, Link2, Lock, LockOpen, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Input } from '../../components/ui';
import { api, getErrorMessage } from '../../lib/api';

export default function EventSettings() {
  const { event, setEvent, runAction, busy } = useOutletContext();
  const navigate = useNavigate();
  const [slug, setSlug] = useState(event.slug);
  const [slugError, setSlugError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function saveSlug() {
    const clean = slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean) || clean.length < 3) return setSlugError('Use 3+ lowercase letters, numbers and single dashes');
    setSaving(true);
    try {
      const { data } = await api.patch(`/events/${event._id}/slug`, { slug: clean });
      setEvent(data.event);
      setSlugError('');
      toast.success('Public URL updated');
    } catch (err) {
      setSlugError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api.delete(`/events/${event._id}`);
      toast.success('Event deleted');
      navigate('/dashboard/events');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <section className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><Link2 className="h-5 w-5 text-brand-500" /> Public URL</h2>
        <p className="mb-4 text-sm text-ink-muted">Changing it breaks links you have already shared.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex flex-1 items-stretch overflow-hidden rounded-xl border border-neutral-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10">
            <span className="flex items-center bg-neutral-50 px-3 text-sm text-ink-muted">{window.location.host}/event/</span>
            <input className="flex-1 px-3 py-2.5 text-sm outline-none" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
          <Button onClick={saveSlug} loading={saving} disabled={slug === event.slug}>Save URL</Button>
        </div>
        {slugError && <p className="mt-2 text-xs font-semibold text-rose-600">{slugError}</p>}
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold text-ink">Registrations</h2>
        <p className="mb-4 text-sm text-ink-muted">Stop new sign-ups without unpublishing the page.</p>
        {event.registrationsClosed ? (
          <Button variant="soft" icon={LockOpen} loading={busy === 'reopen'} disabled={event.status === 'cancelled'} onClick={() => runAction('reopen', 'Registrations reopened')}>Reopen registrations</Button>
        ) : (
          <Button variant="secondary" icon={Lock} loading={busy === 'close'} onClick={() => runAction('close', 'Registrations closed')}>Close registrations</Button>
        )}
      </section>

      <section className="card border-rose-200 p-6">
        <h2 className="text-lg font-bold text-rose-700">Danger zone</h2>
        <div className="mt-4 divide-y divide-neutral-100">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-ink">Cancel event</p>
              <p className="text-sm text-ink-muted">The page stays online with a "cancelled" notice; registrations stop. Data is kept.</p>
            </div>
            <Button variant="danger-soft" icon={Ban} disabled={event.status === 'cancelled'} onClick={() => setConfirm('cancel')}>Cancel event</Button>
          </div>
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-ink">Delete event</p>
              <p className="text-sm text-ink-muted">Permanently removes the event and all {event.registeredCount} registrations.</p>
            </div>
            <Button variant="danger" icon={Trash2} onClick={() => setConfirm('delete')}>Delete event</Button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirm === 'cancel'}
        onClose={() => setConfirm(null)}
        title="Cancel this event?"
        description="Attendees will see that the event is cancelled and no one else can register. This cannot be undone."
        confirmLabel="Yes, cancel event"
        danger
        loading={busy === 'cancel'}
        onConfirm={async () => (await runAction('cancel', 'Event cancelled')) && setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        title={`Delete "${event.name}"?`}
        description={`This permanently deletes the event, its landing page and ${event.registeredCount} registrations. There is no undo.`}
        confirmLabel="Delete forever"
        danger
        loading={deleting}
        onConfirm={remove}
      />
    </div>
  );
}
