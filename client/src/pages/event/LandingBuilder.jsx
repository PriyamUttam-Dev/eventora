import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, GripVertical, LayoutTemplate, Monitor, Palette, Plus, Save, Smartphone, Trash2, Type } from 'lucide-react';
import { Button, ImageUpload, Input, Modal, Textarea } from '../../components/ui';
import { SortableList } from '../../components/builder/SortableList';
import { SECTION_ICONS } from '../../components/builder/sectionIcons';
import { SectionEditor } from '../../components/builder/SectionEditor';
import { DesignPanel } from '../../components/builder/DesignPanel';
import { FramePreview } from '../../components/builder/FramePreview';
import { EventPage } from '../../components/event-page/EventPage';
import { toPreview } from '../../components/event-page/preview';
import { sectionHasContent } from '../../components/event-page/Sections';
import { SECTION_TYPES } from '../../lib/constants';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const PANELS = [
  { key: 'sections', label: 'Sections', icon: LayoutTemplate },
  { key: 'hero', label: 'Header', icon: Type },
  { key: 'design', label: 'Design', icon: Palette },
];

const newId = () => Math.random().toString(36).slice(2, 10);
const move = (arr, from, to) => {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};

/**
 * The no-code landing page builder (Module 4).
 * Left: editor panels. Right: live preview rendered by the SAME component as the
 * public page, inside an iframe so desktop/mobile breakpoints are accurate.
 */
export default function LandingBuilder() {
  const { event, setEvent } = useOutletContext();
  const { org } = useAuth();
  const [landing, setLanding] = useState(() => structuredClone(event.landing));
  const [panel, setPanel] = useState('sections');
  const [openId, setOpenId] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = useMemo(() => JSON.stringify(landing) !== JSON.stringify(event.landing), [landing, event.landing]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const sections = landing.sections;
  const setSections = (next) => setLanding((l) => ({ ...l, sections: typeof next === 'function' ? next(l.sections) : next }));
  const updateSection = (s) => setSections((list) => list.map((x) => (x.id === s.id ? s : x)));

  function addSection(type) {
    const meta = SECTION_TYPES[type];
    const s = { id: newId(), type, title: meta.label, visible: true, data: structuredClone(meta.defaults) };
    setSections((list) => [...list, s]);
    setOpenId(s.id);
    setAdding(false);
    setPanel('sections');
  }

  async function save() {
    setSaving(true);
    try {
      const { data } = await api.put(`/events/${event._id}/landing`, landing);
      setEvent((e) => ({ ...e, landing: data.landing }));
      setLanding(structuredClone(data.landing));
      toast.success('Landing page saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const preview = toPreview({ ...event, landing }, org);

  return (
    <div className="grid gap-5 xl:grid-cols-[430px_1fr]">
      {/* ---------------- editor ---------------- */}
      <div className="card flex flex-col overflow-hidden xl:h-[calc(100vh-150px)] xl:min-h-[640px]">
        <div className="flex border-b border-neutral-100 p-1.5">
          {PANELS.map((p) => (
            <button key={p.key} onClick={() => setPanel(p.key)} className={clsx('relative flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition', panel === p.key ? 'text-brand-700' : 'text-ink-muted hover:text-ink')}>
              {panel === p.key && <motion.span layoutId="builder-panel" className="absolute inset-0 rounded-lg bg-brand-50" />}
              <p.icon className="relative h-4 w-4" />
              <span className="relative">{p.label}</span>
            </button>
          ))}
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            <motion.div key={panel} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              {panel === 'sections' && (
                <div className="space-y-2">
                  <p className="mb-3 text-xs text-ink-muted">Drag <GripVertical className="inline h-3 w-3" /> or use the arrows to reorder. Empty sections are hidden on the public page.</p>
                  <SortableList
                    items={sections}
                    getId={(s) => s.id}
                    onReorder={setSections}
                    renderItem={(s, i, handle, isDragging) => {
                      const meta = SECTION_TYPES[s.type];
                      const Icon = SECTION_ICONS[meta.icon] || LayoutTemplate;
                      const open = openId === s.id;
                      const empty = !sectionHasContent(s, event);
                      return (
                        <div className={clsx('mb-2 overflow-hidden rounded-xl border bg-white transition', isDragging ? 'border-brand-300 shadow-lift' : 'border-neutral-200', s.visible === false && 'opacity-60')}>
                          <div className="flex items-center gap-1 pr-1.5">
                            <button {...handle} className="cursor-grab touch-none px-2 py-3 text-ink-faint hover:text-ink active:cursor-grabbing" aria-label="Drag to reorder">
                              <GripVertical className="h-4 w-4" />
                            </button>
                            <button onClick={() => setOpenId(open ? null : s.id)} className="flex min-w-0 flex-1 items-center gap-2.5 py-2.5 text-left">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon className="h-4 w-4" /></span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-ink">{s.title || meta.label}</span>
                                <span className={clsx('block text-[11px]', empty ? 'font-semibold text-amber-600' : 'text-ink-muted')}>{empty ? 'Empty — add content' : meta.label}</span>
                              </span>
                              <ChevronDown className={clsx('ml-auto h-4 w-4 shrink-0 text-ink-faint transition', open && 'rotate-180')} />
                            </button>
                            <button className="rounded p-1.5 text-ink-faint hover:bg-neutral-100 hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => setSections(move(sections, i, i - 1))} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                            <button className="rounded p-1.5 text-ink-faint hover:bg-neutral-100 hover:text-ink disabled:opacity-30" disabled={i === sections.length - 1} onClick={() => setSections(move(sections, i, i + 1))} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                            <button className="rounded p-1.5 text-ink-faint hover:bg-neutral-100 hover:text-ink" onClick={() => updateSection({ ...s, visible: s.visible === false })} aria-label={s.visible === false ? 'Show section' : 'Hide section'} title={s.visible === false ? 'Hidden' : 'Visible'}>
                              {s.visible === false ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                            <button className="rounded p-1.5 text-ink-faint hover:bg-rose-50 hover:text-rose-600" onClick={() => setSections(sections.filter((x) => x.id !== s.id))} aria-label="Delete section"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                          <AnimatePresence initial={false}>
                            {open && (
                              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                                <div className="border-t border-neutral-100 bg-neutral-50/40 p-4">
                                  <SectionEditor section={s} onChange={updateSection} />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }}
                  />
                  <Button variant="secondary" icon={Plus} className="w-full border-dashed" onClick={() => setAdding(true)}>Add section</Button>
                </div>
              )}

              {panel === 'hero' && (
                <div className="space-y-4">
                  <Input label="Page heading" value={landing.hero.heading} onChange={(e) => setLanding({ ...landing, hero: { ...landing.hero, heading: e.target.value } })} maxLength={160} />
                  <Textarea label="Sub-heading" rows={3} value={landing.hero.subheading} onChange={(e) => setLanding({ ...landing, hero: { ...landing.hero, subheading: e.target.value } })} maxLength={400} />
                  <Input label="Button label" value={landing.hero.ctaLabel} onChange={(e) => setLanding({ ...landing, hero: { ...landing.hero, ctaLabel: e.target.value } })} maxLength={40} />
                  <ImageUpload label="Header banner" value={landing.hero.bannerImage} onChange={(v) => setLanding({ ...landing, hero: { ...landing.hero, bannerImage: v } })} hint="Falls back to the event banner when empty" />
                  <div>
                    <span className="label">Banner darkness · {landing.hero.overlay}%</span>
                    <input type="range" min={0} max={90} value={landing.hero.overlay} onChange={(e) => setLanding({ ...landing, hero: { ...landing.hero, overlay: Number(e.target.value) } })} className="w-full accent-brand-500" />
                    <p className="text-xs text-ink-muted">Used by the Aurora template to keep text readable.</p>
                  </div>
                </div>
              )}

              {panel === 'design' && <DesignPanel landing={landing} onChange={setLanding} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50/70 px-4 py-3">
          <span className={clsx('flex items-center gap-1.5 text-xs font-semibold', dirty ? 'text-amber-600' : 'text-emerald-600')}>
            <span className={clsx('h-2 w-2 rounded-full', dirty ? 'animate-pulse bg-amber-500' : 'bg-emerald-500')} />
            {dirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <div className="flex gap-2">
            {dirty && <Button variant="ghost" size="sm" onClick={() => setLanding(structuredClone(event.landing))}>Discard</Button>}
            <Button size="sm" icon={Save} loading={saving} disabled={!dirty} onClick={save}>Save</Button>
          </div>
        </div>
      </div>

      {/* ---------------- live preview ---------------- */}
      <div className="card flex flex-col overflow-hidden bg-neutral-100 xl:h-[calc(100vh-150px)] xl:min-h-[640px]">
        <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2"><span className="absolute h-2 w-2 animate-ping rounded-full bg-emerald-400" /><span className="h-2 w-2 rounded-full bg-emerald-500" /></span>
            <span className="text-sm font-bold text-ink">Live preview</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-neutral-100 p-0.5">
              {[['desktop', Monitor], ['mobile', Smartphone]].map(([d, I]) => (
                <button key={d} onClick={() => setDevice(d)} className={clsx('rounded-md p-1.5 transition', device === d ? 'bg-white text-ink shadow-sm' : 'text-ink-muted')} aria-label={`${d} preview`}>
                  <I className="h-4 w-4" />
                </button>
              ))}
            </div>
            <Button size="sm" variant="secondary" icon={Eye} to={`/dashboard/events/${event._id}/preview`} target="_blank" title={dirty ? 'Save first to see your latest changes' : undefined}>
              Full screen
            </Button>
          </div>
        </div>
        <div className="h-[70vh] flex-1 xl:h-auto">
          <FramePreview device={device}>
            <EventPage event={preview.event} landing={landing} tickets={preview.tickets} state={preview.state} preview embedded />
          </FramePreview>
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a section" description="Pick a block to add to the bottom of your page." size="lg">
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(SECTION_TYPES).map(([type, meta]) => {
            const Icon = SECTION_ICONS[meta.icon] || LayoutTemplate;
            const exists = sections.some((s) => s.type === type);
            return (
              <motion.button key={type} whileHover={{ y: -2 }} onClick={() => addSection(type)} className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4 text-left transition hover:border-brand-300 hover:shadow-soft">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
                <span>
                  <span className="block text-sm font-bold text-ink">{meta.label}</span>
                  <span className="block text-xs text-ink-muted">{meta.description}</span>
                  {exists && <span className="mt-1 block text-[11px] font-semibold text-amber-600">Already on the page</span>}
                </span>
              </motion.button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
