import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { Building2, CalendarDays, Flag, LogOut, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { Badge, Button, Modal, PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { Logo } from '../../components/layout/Logo';
import { useApi } from '../../hooks/useApi';
import { api, getErrorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/format';

/** Module 10 (bonus): platform owner console. */
export default function AdminDashboard() {
  const navigate = useNavigate();
  const me = useApi('/admin/me');
  const overview = useApi('/admin/overview', { enabled: Boolean(me.data) });
  const orgs = useApi('/admin/organizations', { enabled: Boolean(me.data) });
  const events = useApi('/admin/events', { enabled: Boolean(me.data) });
  const [tab, setTab] = useState('orgs');
  const [takedown, setTakedown] = useState(null);
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    document.title = 'Admin · Eventora';
  }, []);

  if (me.loading) return <PageLoader />;
  if (me.error) return <Navigate to="/admin/login" replace />;

  async function toggleOrg(o) {
    setBusyId(o._id);
    try {
      await api.patch(`/admin/organizations/${o._id}`, { isActive: !o.isActive });
      orgs.setData((d) => ({ organizations: d.organizations.map((x) => (x._id === o._id ? { ...x, isActive: !o.isActive } : x)) }));
      overview.reload();
      toast.success(o.isActive ? `${o.name} deactivated` : `${o.name} reactivated`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  async function setEventTakedown(ev, takenDown, why = '') {
    setBusyId(ev._id);
    try {
      const { data } = await api.patch(`/admin/events/${ev._id}/takedown`, { takenDown, reason: why });
      events.setData((d) => ({ events: d.events.map((x) => (x._id === ev._id ? data.event : x)) }));
      overview.reload();
      toast.success(takenDown ? 'Event taken down' : 'Event restored');
      setTakedown(null);
      setReason('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  const o = overview.data;
  const eventList = events.data?.events || [];
  const shownEvents = tab === 'reported' ? eventList.filter((e) => e.reports?.length && !e.moderation?.takenDown) : eventList;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo to="/admin" />
            <Badge tone="violet"><ShieldCheck className="h-3 w-3" /> Admin</Badge>
          </div>
          <Button variant="ghost" icon={LogOut} onClick={async () => { await api.post('/admin/logout'); navigate('/admin/login'); }}>Sign out</Button>
        </div>
      </header>

      <main className="container-page py-8">
        <h1 className="text-2xl font-extrabold text-ink">Platform overview</h1>
        <p className="mb-6 text-sm text-ink-muted">Every organization, event and registration on Eventora.</p>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard index={0} label="Organizations" value={o?.organizations ?? 0} icon={Building2} hint={o && `${o.activeOrganizations} active`} />
          <StatCard index={1} label="Events" value={o?.events ?? 0} icon={CalendarDays} accent="grape" hint={o && `${o.publishedEvents} live`} />
          <StatCard index={2} label="Registrations" value={o?.registrations ?? 0} icon={Users} accent="mint" />
          <StatCard index={3} label="Open reports" value={o?.reported ?? 0} icon={Flag} accent="coral" />
        </div>

        <div className="card mt-6 overflow-hidden">
          <div className="flex gap-1 border-b border-neutral-100 p-2">
            {[['orgs', 'Organizations'], ['events', 'All events'], ['reported', `Reported (${o?.reported ?? 0})`]].map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={clsx('relative rounded-lg px-4 py-2 text-sm font-semibold', tab === k ? 'text-brand-700' : 'text-ink-muted hover:text-ink')}>
                {tab === k && <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-lg bg-brand-50" />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            {tab === 'orgs' ? (
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <tr><th className="px-5 py-3">Organization</th><th className="px-5 py-3">Events</th><th className="px-5 py-3">Registrations</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Status</th><th className="px-5 py-3" /></tr>
                </thead>
                <tbody>
                  {(orgs.data?.organizations || []).map((org) => (
                    <tr key={org._id} className="border-t border-neutral-100">
                      <td className="px-5 py-3"><p className="font-semibold text-ink">{org.name}</p><p className="text-xs text-ink-muted">{org.email}</p></td>
                      <td className="px-5 py-3">{org.eventCount}</td>
                      <td className="px-5 py-3">{org.registrationCount}</td>
                      <td className="px-5 py-3 text-ink-muted">{fmtDate(org.createdAt)}</td>
                      <td className="px-5 py-3">{org.isActive ? <Badge tone="green" dot>Active</Badge> : <Badge tone="rose" dot>Deactivated</Badge>}</td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant={org.isActive ? 'danger-soft' : 'soft'} loading={busyId === org._id} onClick={() => toggleOrg(org)}>
                          {org.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-neutral-50 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <tr><th className="px-5 py-3">Event</th><th className="px-5 py-3">Organization</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Registrations</th><th className="px-5 py-3">Status</th><th className="px-5 py-3" /></tr>
                </thead>
                <tbody>
                  {shownEvents.map((ev) => (
                    <tr key={ev._id} className="border-t border-neutral-100 align-top">
                      <td className="px-5 py-3">
                        <a href={`/event/${ev.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-ink hover:text-brand-600">{ev.name}</a>
                        {ev.reports?.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {ev.reports.slice(-2).map((r, i) => (
                              <p key={i} className="flex items-start gap-1 text-xs text-rose-600"><Flag className="mt-0.5 h-3 w-3 shrink-0" /> {r.reason}</p>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-ink-soft">{ev.organization?.name}</td>
                      <td className="px-5 py-3 text-ink-muted">{fmtDate(ev.startsAt)}</td>
                      <td className="px-5 py-3">{ev.registeredCount}/{ev.maxRegistrations}</td>
                      <td className="px-5 py-3"><StatusBadge status={ev.status} takenDown={ev.moderation?.takenDown} /></td>
                      <td className="px-5 py-3 text-right">
                        {ev.moderation?.takenDown ? (
                          <Button size="sm" variant="soft" loading={busyId === ev._id} onClick={() => setEventTakedown(ev, false)}>Restore</Button>
                        ) : (
                          <Button size="sm" variant="danger-soft" icon={ShieldAlert} onClick={() => setTakedown(ev)}>Take down</Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!shownEvents.length && (
                    <tr><td colSpan={6} className="px-5 py-12 text-center text-ink-muted">{tab === 'reported' ? 'No open reports. 🎉' : 'No events yet.'}</td></tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      <Modal
        open={Boolean(takedown)}
        onClose={() => setTakedown(null)}
        title={`Take down "${takedown?.name}"?`}
        description="The public page goes offline immediately. The organizer sees your reason."
        footer={<Button variant="danger" loading={busyId === takedown?._id} onClick={() => setEventTakedown(takedown, true, reason)}>Take down event</Button>}
      >
        <textarea className="input" rows={3} placeholder="Reason (shown to the organizer)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
      </Modal>
    </div>
  );
}
