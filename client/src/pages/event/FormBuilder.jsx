import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import {
  AlignLeft, AtSign, Calendar, CheckSquare, ChevronDown, ChevronDownSquare, CircleDot, GripVertical, Hash, Lock, Paperclip, Phone, Plus, Save, Trash2, Type, X,
} from 'lucide-react';
import { Button, Input, Modal, Select, Toggle } from '../../components/ui';
import { SortableList } from '../../components/builder/SortableList';
import { DynamicField } from '../../components/event-page/DynamicField';
import { themeVars } from '../../components/event-page/theme';
import { CORE_KEYS, FIELD_PRESETS, FIELD_TYPES, OPTION_TYPES } from '../../lib/constants';
import { api, getErrorMessage } from '../../lib/api';

const TYPE_ICONS = { Type, AlignLeft, AtSign, Phone, Hash, ChevronDownSquare, CircleDot, CheckSquare, Calendar, Paperclip };
const typeMeta = (t) => FIELD_TYPES.find((x) => x.value === t);
const newKey = () => `f_${Math.random().toString(36).slice(2, 8)}`;

function OptionsEditor({ options, onChange }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (options.includes(v)) return toast.error('That option already exists');
    onChange([...options, v]);
    setDraft('');
  };
  return (
    <div>
      <span className="label">Options</span>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <span key={o} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 py-1 pl-2.5 pr-1 text-xs font-semibold text-brand-700">
            {o}
            <button type="button" onClick={() => onChange(options.filter((x) => x !== o))} className="rounded p-0.5 hover:bg-brand-100" aria-label={`Remove ${o}`}><X className="h-3 w-3" /></button>
          </span>
        ))}
        {!options.length && <span className="text-xs font-semibold text-amber-600">Add at least one option</span>}
      </div>
      <div className="flex gap-2">
        <input className="input" placeholder="Type an option and press Enter" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())} maxLength={100} />
        <Button variant="soft" onClick={add}>Add</Button>
      </div>
    </div>
  );
}

function FieldEditor({ field, onChange }) {
  const core = CORE_KEYS.includes(field.key);
  const v = field.validation || {};
  const setV = (patch) => onChange({ ...field, validation: { ...v, ...patch } });
  const num = (x) => (x === '' ? null : Number(x));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Label" value={field.label} onChange={(e) => onChange({ ...field, label: e.target.value })} maxLength={100} />
        <Select
          label="Field type"
          value={field.type}
          disabled={core}
          options={FIELD_TYPES.map((t) => ({ value: t.value, label: t.label }))}
          onChange={(e) => onChange({ ...field, type: e.target.value, options: OPTION_TYPES.includes(e.target.value) ? field.options?.length ? field.options : ['Option 1', 'Option 2'] : [] })}
        />
      </div>
      {!['radio', 'checkbox', 'file'].includes(field.type) && (
        <Input label="Placeholder" value={field.placeholder || ''} onChange={(e) => onChange({ ...field, placeholder: e.target.value })} maxLength={150} />
      )}
      <Input label="Help text" value={field.helpText || ''} onChange={(e) => onChange({ ...field, helpText: e.target.value })} maxLength={200} hint="Shown under the field" />
      {OPTION_TYPES.includes(field.type) && <OptionsEditor options={field.options || []} onChange={(options) => onChange({ ...field, options })} />}
      {['text', 'textarea'].includes(field.type) && (
        <div className="grid grid-cols-2 gap-3">
          <Input label="Min length" type="number" min={0} value={v.minLength ?? ''} onChange={(e) => setV({ minLength: num(e.target.value) })} />
          <Input label="Max length" type="number" min={1} value={v.maxLength ?? ''} onChange={(e) => setV({ maxLength: num(e.target.value) })} />
        </div>
      )}
      {field.type === 'number' && (
        <div className="grid grid-cols-2 gap-3">
          <Input label="Minimum" type="number" value={v.min ?? ''} onChange={(e) => setV({ min: num(e.target.value) })} />
          <Input label="Maximum" type="number" value={v.max ?? ''} onChange={(e) => setV({ max: num(e.target.value) })} />
        </div>
      )}
      <Toggle
        checked={field.required}
        disabled={field.key === 'fullName' || field.key === 'email'}
        onChange={(required) => onChange({ ...field, required })}
        label="Required"
        description={field.key === 'email' ? 'Always required — confirmations are sent here' : field.key === 'fullName' ? 'Always required — printed on the ticket' : 'Participants must fill this in'}
      />
    </div>
  );
}

/** Module 5: dynamic registration form builder. */
export default function FormBuilder() {
  const { event, setEvent } = useOutletContext();
  const [fields, setFields] = useState(() => structuredClone(event.formFields));
  const [openKey, setOpenKey] = useState(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sample, setSample] = useState({});
  const dirty = useMemo(() => JSON.stringify(fields) !== JSON.stringify(event.formFields), [fields, event.formFields]);

  const update = (f) => setFields((list) => list.map((x) => (x.key === f.key ? f : x)));

  function add(base) {
    const f = { key: newKey(), label: base.label, type: base.type, required: false, placeholder: base.placeholder || '', helpText: '', options: base.options || (OPTION_TYPES.includes(base.type) ? ['Option 1', 'Option 2'] : []), validation: base.validation || {} };
    setFields((list) => [...list, f]);
    setOpenKey(f.key);
    setAdding(false);
  }

  async function save() {
    const bad = fields.find((f) => !f.label.trim() || (OPTION_TYPES.includes(f.type) && !f.options?.length));
    if (bad) {
      setOpenKey(bad.key);
      return toast.error(!bad.label.trim() ? 'Every field needs a label' : `"${bad.label}" needs at least one option`);
    }
    setSaving(true);
    try {
      const { data } = await api.put(`/events/${event._id}/form`, { fields });
      setEvent((e) => ({ ...e, formFields: data.formFields }));
      setFields(structuredClone(data.formFields));
      toast.success('Registration form saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_440px]">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-ink">Form fields</h2>
            <p className="text-xs text-ink-muted">{fields.length} fields · drag to reorder</p>
          </div>
          <div className="flex items-center gap-2">
            {dirty && <span className="hidden text-xs font-semibold text-amber-600 sm:block">Unsaved</span>}
            <Button size="sm" icon={Save} loading={saving} disabled={!dirty} onClick={save}>Save form</Button>
          </div>
        </div>
        <div className="p-4">
          <SortableList
            items={fields}
            getId={(f) => f.key}
            onReorder={setFields}
            renderItem={(f, _i, handle, isDragging) => {
              const meta = typeMeta(f.type);
              const Icon = TYPE_ICONS[meta?.icon] || Type;
              const open = openKey === f.key;
              const core = CORE_KEYS.includes(f.key);
              return (
                <div className={clsx('mb-2 overflow-hidden rounded-xl border bg-white transition', isDragging ? 'border-brand-300 shadow-lift' : 'border-neutral-200')}>
                  <div className="flex items-center gap-1 pr-2">
                    <button {...handle} className="cursor-grab touch-none px-2 py-3.5 text-ink-faint hover:text-ink" aria-label="Drag to reorder"><GripVertical className="h-4 w-4" /></button>
                    <button onClick={() => setOpenKey(open ? null : f.key)} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-ink-soft"><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {f.label || 'Untitled field'} {f.required && <span className="text-rose-500">*</span>}
                        </span>
                        <span className="text-[11px] text-ink-muted">{meta?.label}{f.required ? ' · required' : ' · optional'}</span>
                      </span>
                      <ChevronDown className={clsx('ml-auto h-4 w-4 shrink-0 text-ink-faint transition', open && 'rotate-180')} />
                    </button>
                    {core ? (
                      <span className="rounded p-1.5 text-ink-faint" title="Core field — cannot be removed"><Lock className="h-3.5 w-3.5" /></span>
                    ) : (
                      <button className="rounded p-1.5 text-ink-faint hover:bg-rose-50 hover:text-rose-600" onClick={() => setFields(fields.filter((x) => x.key !== f.key))} aria-label="Remove field"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="border-t border-neutral-100 bg-neutral-50/40 p-4"><FieldEditor field={f} onChange={update} /></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }}
          />
          <Button variant="secondary" icon={Plus} className="mt-2 w-full border-dashed" onClick={() => setAdding(true)} disabled={fields.length >= 40}>Add field</Button>
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="card overflow-hidden">
          <div className="border-b border-neutral-100 px-5 py-3">
            <p className="text-sm font-bold text-ink">Live preview</p>
            <p className="text-xs text-ink-muted">Exactly how participants will see it, in your page theme.</p>
          </div>
          <div className="scrollbar-thin max-h-[70vh] space-y-5 overflow-y-auto p-5" style={themeVars(event.landing?.theme)}>
            {fields.map((f) => (
              <DynamicField key={f.key} field={f} value={sample[f.key]} onChange={(v) => setSample((s) => ({ ...s, [f.key]: v }))} />
            ))}
          </div>
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a field" size="lg">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Field types</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {FIELD_TYPES.map((t) => {
            const Icon = TYPE_ICONS[t.icon];
            return (
              <button key={t.value} onClick={() => add({ label: t.label, type: t.value })} className="flex items-center gap-2.5 rounded-xl border border-neutral-200 p-3 text-left text-sm font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50/40">
                <Icon className="h-4 w-4 text-brand-500" /> {t.label}
              </button>
            );
          })}
        </div>
        <h3 className="mb-2 mt-6 text-xs font-bold uppercase tracking-wider text-ink-muted">Common questions</h3>
        <div className="flex flex-wrap gap-2">
          {FIELD_PRESETS.map((p) => (
            <button key={p.label} onClick={() => add(p)} className="rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
              + {p.label}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
