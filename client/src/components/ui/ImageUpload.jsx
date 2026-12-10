import { useRef, useState } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { ImagePlus, Link2, Loader2, Trash2 } from 'lucide-react';
import { assetUrl, getErrorMessage, uploadImage } from '../../lib/api';

const MAX_MB = 5;

/**
 * Upload an image (stored on the server) or paste an image URL.
 * Calls onChange with the stored URL. Used for banners, logos, speaker photos...
 */
export function ImageUpload({ value, onChange, label, hint, aspect = 'aspect-[16/7]', compact = false, hideMeta = false, error }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  async function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file');
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`Image must be under ${MAX_MB} MB`);
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div
        className={clsx(
          'group relative overflow-hidden rounded-xl border-2 border-dashed bg-slate-50 transition',
          error ? 'border-rose-300' : 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/40',
          compact ? 'h-20 w-20' : aspect
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {value ? (
          <>
            <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-900/50 opacity-0 transition group-hover:opacity-100">
              <button type="button" onClick={() => input.current?.click()} className="rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-ink">
                Replace
              </button>
              <button type="button" onClick={() => onChange('')} className="rounded-lg bg-white/95 p-1.5 text-rose-600" aria-label="Remove image">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-ink-muted"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> : <ImagePlus className="h-5 w-5 text-brand-500" />}
            {!compact && (
              <>
                <span className="text-sm font-semibold text-ink-soft">{busy ? 'Uploading…' : hideMeta ? 'Add' : 'Click or drop an image'}</span>
                {!hideMeta && <span className="text-xs">JPG, PNG, WEBP · up to {MAX_MB} MB</span>}
              </>
            )}
          </button>
        )}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
      </div>
      {!compact && !hideMeta && (
        <div className="mt-1.5 flex items-center justify-between">
          <span className={clsx('text-xs', error ? 'font-medium text-rose-600' : 'text-ink-muted')}>{error || hint}</span>
          <button type="button" onClick={() => setShowUrl((s) => !s)} className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline">
            <Link2 className="h-3 w-3" /> Use URL
          </button>
        </div>
      )}
      {showUrl && !compact && !hideMeta && (
        <input
          className="input mt-2"
          placeholder="https://images.example.com/banner.jpg"
          defaultValue={value?.startsWith('http') ? value : ''}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (!v || /^https?:\/\//i.test(v)) onChange(v);
            else toast.error('URL must start with http:// or https://');
          }}
        />
      )}
    </div>
  );
}
