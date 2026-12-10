import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Download, FileText, Filter, Search, Trash2, UserRound, Users, X } from 'lucide-react';
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, Modal, Skeleton } from '../../components/ui';
import { useApi, useDebounced } from '../../hooks/useApi';
import { api, apiUrl, assetUrl, getErrorMessage } from '../../lib/api';
import { fmtDateTime } from '../../lib/format';

function renderAnswer(v) {
  if (v == null || v === '') return <span className="text-ink-faint">—</span>;
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'object' && v.url) return <a href={assetUrl(v.url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"><FileText className="h-3.5 w-3.5" />{v.name}</a>;
  return String(v);
}

/** Module 9: participant management — search, filter, details, CSV export. */
export default function Participants() {
  const { event, reload: reloadEvent } = useOutletContext();
  const [search, setSearch] = useState('');
  const [ticket, setTicket] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search, 300);

  const params = new URLSearchParams({ page, limit: 15, ...(q && { search: q }), ...(ticket && { ticket }), ...(from && { from }), ...(to && { to }) });
  const { data, loading, error, reload } = useApi(`/events/${event._id}/registrations?${params}`);
  const filtered = Boolean(q || ticket || from || to);
  const exportParams = new URLSearchParams([...params].filter(([k]) => !['page', 'limit'].includes(k)));

  const clear = () => {
    setSearch('');
    setTicket('');
    setFrom('');
    setTo('');
    setPage(1);
  };

  async function remove() {
    setBusy(true);
    try {
      await api.delete(`/events/${event._id}/registrations/${removing._id}`);
      toast.success('Registration removed and seat released');
      setRemoving(null);
      setSelected(null);
      reload();
      reloadEvent();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const extraFields = event.formFields.filter((f) => !['fullName', 'email', 'phone'].includes(f.key));

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input className="input pl-10" placeholder="Search by name, email, phone or registration ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted"><Filter className="h-3.5 w-3.5" /></div>
          <select className="input w-auto py-2" value={ticket} onChange={(e) => { setTicket(e.target.value); setPage(1); }} aria-label="Filter by ticket">
            <option value="">All tickets</option>
            {event.tickets.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <input type="date" className="input w-auto py-2" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} aria-label="Registered from" />
          <span className="text-xs text-ink-faint">to</span>
          <input type="date" className="input w-auto py-2" value={to} min={from} onChange={(e) => { setTo(e.target.value); setPage(1); }} aria-label="Registered to" />
          {filtered && <Button variant="ghost" size="sm" icon={X} onClick={clear}>Clear</Button>}
          <Button variant="dark" icon={Download} href={apiUrl(`/events/${event._id}/registrations/export?${exportParams}`)}>Export CSV</Button>
        </div>
      </div>

      {error ? (
        <div className="p-6"><ErrorState message={error} onRetry={reload} /></div>
      ) : loading && !data ? (
        <div className="space-y-2 p-4">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12" />)}</div>
      ) : !data?.items.length ? (
        <div className="p-6">
          <EmptyState
            icon={filtered ? Search : Users}
            title={filtered ? 'No participants match these filters' : 'No registrations yet'}
            description={filtered ? 'Try clearing a filter or searching for something else.' : 'Once people register on your public page they will appear here.'}
            action={filtered && <Button variant="secondary" onClick={clear}>Clear filters</Button>}
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Participant</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Ticket</th>
                  <th className="px-5 py-3">Registration ID</th>
                  <th className="px-5 py-3">Registered</th>
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50 transition' : 'transition'}>
                {data.items.map((r, i) => (
                  <motion.tr key={r._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} onClick={() => setSelected(r)} className="cursor-pointer border-t border-slate-100 transition hover:bg-brand-50/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-violet-100 text-xs font-bold text-brand-700">
                          {r.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{r.fullName}</p>
                          <p className="truncate text-xs text-ink-muted">{r.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{r.phone || '—'}</td>
                    <td className="px-5 py-3"><Badge tone="blue">{r.ticket.name}</Badge></td>
                    <td className="px-5 py-3 font-mono text-xs text-ink-soft">{r.registrationId}</td>
                    <td className="px-5 py-3 text-ink-muted">{fmtDateTime(r.createdAt)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
            <span className="text-ink-muted">
              {data.total} participant{data.total === 1 ? '' : 's'}{filtered && ' found'}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="icon" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
              <span className="font-semibold text-ink-soft">{data.page} / {data.pages}</span>
              <Button variant="secondary" size="icon" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </>
      )}

      <Modal side open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.fullName} description={selected && `Registered ${fmtDateTime(selected.createdAt)}`}>
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-brand-50 to-violet-50 p-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-600 shadow-soft"><UserRound className="h-6 w-6" /></span>
              <div>
                <p className="font-mono text-sm font-bold text-ink">{selected.registrationId}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <Badge tone="blue">{selected.ticket.name}</Badge>
                  <Badge tone={selected.emailStatus === 'sent' ? 'green' : selected.emailStatus === 'failed' ? 'rose' : 'slate'}>Email {selected.emailStatus}</Badge>
                </div>
              </div>
            </div>
            <dl className="divide-y divide-slate-100">
              {[['Full name', selected.fullName], ['Email', selected.email], ['Phone', selected.phone]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-3 gap-3 py-3 text-sm">
                  <dt className="font-semibold text-ink-muted">{k}</dt>
                  <dd className="col-span-2 break-words text-ink">{renderAnswer(v)}</dd>
                </div>
              ))}
              {extraFields.map((f) => (
                <div key={f.key} className="grid grid-cols-3 gap-3 py-3 text-sm">
                  <dt className="font-semibold text-ink-muted">{f.label}</dt>
                  <dd className="col-span-2 break-words text-ink">{renderAnswer(selected.answers?.[f.key])}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-2">
              <Button variant="secondary" href={`/r/${selected.registrationId}`} className="flex-1">View ticket</Button>
              <Button variant="danger-soft" icon={Trash2} onClick={() => setRemoving(selected)}>Remove</Button>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={remove}
        loading={busy}
        danger
        title="Remove this registration?"
        description={`${removing?.fullName}'s registration will be deleted and their seat released. They will not be notified.`}
        confirmLabel="Remove"
      />
    </div>
  );
}
