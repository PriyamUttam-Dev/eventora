import clsx from 'clsx';
import { Check } from 'lucide-react';
import { FONTS, PALETTES, RADII, TEMPLATES } from '../../lib/constants';
import { useGoogleFonts } from '../../hooks/useGoogleFont';

/** Tiny wireframe thumbnails so organizers can see what each template looks like. */
function TemplateThumb({ value, color }) {
  if (value === 'spotlight') {
    return (
      <div className="grid h-full grid-cols-2 items-center gap-2 bg-slate-50 p-2.5">
        <div className="space-y-1.5">
          <div className="h-1.5 w-8 rounded-full" style={{ background: color }} />
          <div className="h-2 w-full rounded bg-slate-700" />
          <div className="h-2 w-3/4 rounded bg-slate-700" />
          <div className="mt-2 h-3 w-10 rounded" style={{ background: color }} />
        </div>
        <div className="h-full rounded-md" style={{ background: `linear-gradient(135deg, ${color}, #f59e0b)` }} />
      </div>
    );
  }
  if (value === 'minimal') {
    return (
      <div className="h-full bg-[#FBFAF7] p-2.5">
        <div className="h-1 w-10 rounded-full" style={{ background: color }} />
        <div className="mt-1.5 h-3 w-4/5 rounded bg-slate-800" />
        <div className="mt-2 h-px bg-slate-300" />
        <div className="mt-2 h-8 rounded-md bg-slate-300" />
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-slate-800 p-2.5" style={{ background: `radial-gradient(circle at 20% 30%, ${color}aa, #0f172a 70%)` }}>
      <div className="h-2.5 w-3/4 rounded bg-white/90" />
      <div className="h-1.5 w-1/2 rounded bg-white/50" />
      <div className="mt-1 h-3 w-12 rounded" style={{ background: color }} />
    </div>
  );
}

function ColorInput({ label, value, onChange }) {
  return (
    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-2">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-ink">{label}</span>
        <span className="block font-mono text-[11px] uppercase text-ink-muted">{value}</span>
      </span>
    </label>
  );
}

export function DesignPanel({ landing, onChange }) {
  const theme = landing.theme;
  const setTheme = (patch) => onChange({ ...landing, theme: { ...theme, ...patch } });
  useGoogleFonts(FONTS); // load all so the dropdown previews render in the real typeface

  return (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">Template</h3>
        <div className="grid grid-cols-3 gap-2.5">
          {TEMPLATES.map((t) => (
            <button key={t.value} type="button" onClick={() => onChange({ ...landing, template: t.value })} className={clsx('group overflow-hidden rounded-xl border-2 text-left transition', landing.template === t.value ? 'border-brand-500 shadow-glow' : 'border-slate-200 hover:border-slate-300')} title={t.description}>
              <div className="h-20"><TemplateThumb value={t.value} color={theme.primaryColor} /></div>
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-bold text-ink">{t.label}</span>
                {landing.template === t.value && <Check className="h-3.5 w-3.5 text-brand-500" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">Colour palette</h3>
        <div className="grid grid-cols-3 gap-2">
          {PALETTES.map((p) => (
            <button key={p.name} type="button" onClick={() => setTheme({ primaryColor: p.primaryColor, accentColor: p.accentColor, backgroundColor: p.backgroundColor, textColor: p.textColor })} className="rounded-xl border border-slate-200 p-2 text-left transition hover:border-slate-300 hover:shadow-soft">
              <div className="flex h-6 overflow-hidden rounded-md ring-1 ring-slate-200">
                <span className="flex-1" style={{ background: p.backgroundColor }} />
                <span className="flex-1" style={{ background: p.primaryColor }} />
                <span className="flex-1" style={{ background: p.accentColor }} />
              </div>
              <span className="mt-1.5 block text-[11px] font-semibold text-ink-soft">{p.name}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <ColorInput label="Primary" value={theme.primaryColor} onChange={(v) => setTheme({ primaryColor: v })} />
          <ColorInput label="Accent" value={theme.accentColor} onChange={(v) => setTheme({ accentColor: v })} />
          <ColorInput label="Background" value={theme.backgroundColor} onChange={(v) => setTheme({ backgroundColor: v })} />
          <ColorInput label="Text" value={theme.textColor} onChange={(v) => setTheme({ textColor: v })} />
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">Typography</h3>
        <div className="space-y-3">
          {[['headingFont', 'Headings'], ['bodyFont', 'Body text']].map(([key, label]) => (
            <div key={key}>
              <span className="label">{label}</span>
              <select className="input" value={theme[key]} onChange={(e) => setTheme({ [key]: e.target.value })} style={{ fontFamily: `"${theme[key]}"` }}>
                {FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: `"${f}"` }}>{f}</option>
                ))}
              </select>
            </div>
          ))}
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xl font-bold" style={{ fontFamily: `"${theme.headingFont}"` }}>The quick brown fox</p>
            <p className="mt-1 text-sm text-ink-muted" style={{ fontFamily: `"${theme.bodyFont}"` }}>Jumps over the lazy dog — 0123456789</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold text-ink">Corner style</h3>
        <div className="grid grid-cols-3 gap-2">
          {RADII.map((r) => (
            <button key={r.value} type="button" onClick={() => setTheme({ radius: r.value })} className={clsx('flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition', theme.radius === r.value ? 'border-brand-500 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300')}>
              <span className="h-8 w-12 border-2 border-ink/70 bg-white" style={{ borderRadius: Math.min(r.px, 14) }} />
              <span className="text-xs font-semibold text-ink">{r.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
