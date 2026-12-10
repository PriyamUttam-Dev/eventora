import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button, ImageUpload, Input, Textarea, Toggle } from '../ui';
import { HIGHLIGHT_ICONS, SECTION_TYPES } from '../../lib/constants';
import { HIGHLIGHT_ICON_MAP } from '../event-page/Sections';

const move = (arr, from, to) => {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
};

/** Renders one config-driven input (see SECTION_TYPES in lib/constants.js). */
function ConfigField({ field, value, onChange }) {
  switch (field.type) {
    case 'textarea':
      return <Textarea label={field.label} rows={field.rows || 3} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
    case 'image':
      return (
        <div>
          <span className="label">{field.label}</span>
          <ImageUpload compact value={value} onChange={onChange} />
        </div>
      );
    case 'images':
      return (
        <div>
          <span className="label">{field.label}</span>
          <div className="grid grid-cols-3 gap-2">
            {(value || []).map((src, i) => (
              <ImageUpload key={`${src}-${i}`} aspect="aspect-square" hideMeta value={src} onChange={(v) => onChange(v ? value.map((x, k) => (k === i ? v : x)) : value.filter((_, k) => k !== i))} />
            ))}
            {(value || []).length < 12 && <ImageUpload aspect="aspect-square" hideMeta value="" onChange={(v) => v && onChange([...(value || []), v])} />}
          </div>
        </div>
      );
    case 'toggle':
      return <Toggle checked={value !== false} onChange={onChange} label={field.label} />;
    case 'icon':
      return (
        <div>
          <span className="label">{field.label}</span>
          <div className="flex flex-wrap gap-1.5">
            {HIGHLIGHT_ICONS.map((name) => {
              const Icon = HIGHLIGHT_ICON_MAP[name];
              return (
                <button key={name} type="button" onClick={() => onChange(name)} className={clsx('flex h-8 w-8 items-center justify-center rounded-lg border transition', value === name ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-neutral-200 text-ink-muted hover:border-neutral-300')} aria-label={name}>
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>
      );
    default:
      return <Input label={field.label} value={value || ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
}

/** Generic editor for repeatable rows (speakers, sponsors, FAQs, schedule, highlights). */
function ItemsEditor({ config, items, onChange }) {
  const [open, setOpen] = useState(items.length ? null : -1);
  const update = (i, patch) => onChange(items.map((it, k) => (k === i ? { ...it, ...patch } : it)));
  const titleOf = (it) => it.name || it.title || it.question || it.time || `New ${config.label}`;

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="flex items-center gap-1 pr-1.5">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left">
              <ChevronDown className={clsx('h-4 w-4 shrink-0 text-ink-faint transition', open === i && 'rotate-180')} />
              <span className="truncate text-sm font-semibold text-ink">{titleOf(item)}</span>
            </button>
            <button type="button" className="rounded p-1 text-ink-faint hover:bg-neutral-100 hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" className="rounded p-1 text-ink-faint hover:bg-neutral-100 hover:text-ink disabled:opacity-30" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" className="rounded p-1 text-ink-faint hover:bg-rose-50 hover:text-rose-600" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="space-y-3 border-t border-neutral-100 bg-neutral-50/50 p-3">
                  {config.fields.map((f) => (
                    <ConfigField key={f.key} field={f} value={item[f.key]} onChange={(v) => update(i, { [f.key]: v })} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
      <Button
        variant="soft"
        size="sm"
        icon={Plus}
        onClick={() => {
          onChange([...items, { ...config.blank }]);
          setOpen(items.length);
        }}
      >
        Add {config.label}
      </Button>
    </div>
  );
}

/** Editor body for one landing-page section, driven entirely by SECTION_TYPES config. */
export function SectionEditor({ section, onChange }) {
  const meta = SECTION_TYPES[section.type];
  const data = section.data || {};
  const setData = (patch) => onChange({ ...section, data: { ...data, ...patch } });

  return (
    <div className="space-y-4">
      <Input label="Section heading" value={section.title} onChange={(e) => onChange({ ...section, title: e.target.value })} maxLength={120} />
      {meta.fields?.map((f) => (
        <ConfigField key={f.key} field={f} value={data[f.key]} onChange={(v) => setData({ [f.key]: v })} />
      ))}
      {meta.items && <ItemsEditor config={meta.items} items={data.items || []} onChange={(items) => setData({ items })} />}
      {section.type === 'about' && <p className="text-xs text-ink-muted">Tip: add a promo video URL in Details → Media and it appears here automatically.</p>}
    </div>
  );
}
