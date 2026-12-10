import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import { PageHeader } from '../components/layout/AppShell';
import { Button, Input, Textarea } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { api, assetUrl, getErrorMessage, getFieldErrors } from '../lib/api';

export default function Profile() {
  const { org, setOrg } = useAuth();
  const [form, setForm] = useState({ name: org.name, phone: org.phone, description: org.description || '', website: org.website || '' });
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (logo) fd.append('logo', logo);
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/me', fd);
      setOrg(data.organization);
      setLogo(null);
      setErrors({});
      toast.success('Organization updated');
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const preview = logo ? URL.createObjectURL(logo) : assetUrl(org.logo);

  return (
    <>
      <PageHeader title="Organization profile" description="Shown on your event pages and confirmation emails." />
      <form onSubmit={save} className="card max-w-2xl space-y-5 p-6">
        <div className="flex items-center gap-4">
          <label className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 hover:border-brand-300">
            {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <span className="text-xs font-semibold text-ink-muted">Logo</span>}
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => setLogo(e.target.files?.[0] || null)} />
          </label>
          <div>
            <p className="font-bold text-ink">{org.email}</p>
            <p className="text-sm text-ink-muted">Login email cannot be changed</p>
          </div>
        </div>
        <Input label="Organization name" value={form.name} onChange={set('name')} error={errors.name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Phone" value={form.phone} onChange={set('phone')} error={errors.phone} />
          <Input label="Website" value={form.website} onChange={set('website')} error={errors.website} placeholder="https://" />
        </div>
        <Textarea label="Description" rows={4} value={form.description} onChange={set('description')} error={errors.description} maxLength={1000} />
        <div className="flex justify-end">
          <Button type="submit" icon={Save} loading={saving}>Save</Button>
        </div>
      </form>
    </>
  );
}
