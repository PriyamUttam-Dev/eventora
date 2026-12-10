import { useRef, useState } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { Link2, Trash2 } from 'lucide-react';
import { assetUrl, getErrorMessage, uploadImage } from '../../lib/api';
import { FileUpload } from '../aceternity/file-upload';

const MAX_MB = 5;
const IMAGE_TYPES = { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'] };

/**
 * Upload an image (stored on the server) or paste an image URL.
 * Empty state is the Aceternity file-upload drop zone; once set, it shows the image with replace/remove.
 * Used for banners, logos, speaker photos, gallery images...
 */
export function ImageUpload({ value, onChange, label, hint, aspect = 'aspect-[16/7]', compact = false, hideMeta = false, error }) {
  const replaceInput = useRef(null);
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
      if (replaceInput.current) replaceInput.current.value = '';
    }
  }

  const small = compact || hideMeta;

  return (
    <div>
      {label && <span className="label">{label}</span>}
      {value ? (
        <div className={clsx('group relative overflow-hidden rounded-lg bg-neutral-100 shadow-input', compact ? 'h-20 w-20' : aspect)}>
          <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-neutral-950/50 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => replaceInput.current?.click()}
              className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold text-ink shadow-input"
            >
              {busy ? 'Uploading…' : 'Replace'}
            </button>
            <button type="button" onClick={() => onChange('')} className="rounded-md bg-white p-1.5 text-rose-600 shadow-input" aria-label="Remove image">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <input ref={replaceInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>
      ) : (
        <div className={clsx(compact && 'w-32', error && 'rounded-lg ring-1 ring-rose-300')}>
          <FileUpload
            compact={small}
            busy={busy}
            accept={IMAGE_TYPES}
            maxSize={MAX_MB * 1024 * 1024}
            title={small ? 'Add image' : 'Upload image'}
            subtitle={`Drag & drop or click · JPG, PNG, WEBP up to ${MAX_MB} MB`}
            onFile={handleFile}
            onReject={(msg) => toast.error(msg)}
          />
        </div>
      )}
      {!compact && !hideMeta && (
        <div className="mt-1.5 flex items-center justify-between">
          <span className={clsx('text-xs', error ? 'font-medium text-rose-600' : 'text-ink-muted')}>{error || hint}</span>
          <button type="button" onClick={() => setShowUrl((s) => !s)} className="flex items-center gap-1 text-xs font-semibold text-neutral-700 hover:underline">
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
