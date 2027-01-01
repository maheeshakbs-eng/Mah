import { FormEvent, useEffect, useState } from 'react';
import { supabase } from './db';
import { safeUrl } from './links';

const field = 'mt-1 w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';
const links = [['youtube_url', 'YouTube'], ['facebook_url', 'Facebook'], ['instagram_url', 'Instagram']] as const;

export default function Settings({ posts }: { posts: { slug: string; title: string; published: boolean }[] }) {
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase!.from('site_settings').select('*').single().then(({ data, error }) => { setData(data); if (error) setMsg(error.message); });
  }, []);
  if (!data) return <p role="status">{msg || 'Loading…'}</p>;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const row: Record<string, string> = { about: text('about'), featured_slug: text('featured_slug'), photo_url: data.photo_url };
    for (const [k, label] of links) {
      if (text(k) && !safeUrl(text(k))) return setMsg(`${label} link must start with https://`);
      row[k] = text(k);
    }
    setBusy(true); setMsg('Saving…');
    const file = f.get('photo') as File;
    if (file.size) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setBusy(false); return setMsg('Use a JPG, PNG or WebP under 5 MB'); }
      const path = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
      const up = await supabase!.storage.from('photos').upload(path, file);
      if (up.error) { setBusy(false); return setMsg(up.error.message); }
      row.photo_url = supabase!.storage.from('photos').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase!.from('site_settings').update(row).eq('id', true);
    setBusy(false); setData({ ...data, ...row }); setMsg(error?.message ?? 'Saved ✓ Reload the site to see it.');
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <label className="block font-semibold">Featured post
        <select name="featured_slug" defaultValue={data.featured_slug} className={field}>
          <option value="">Latest post (automatic)</option>
          {posts.filter((p) => p.published).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
        </select>
      </label>
      <label className="block font-semibold">About text (leave empty to keep the original)
        <textarea name="about" rows={10} defaultValue={data.about} className={field} />
      </label>
      {data.photo_url && <img src={data.photo_url} alt="Current profile" className="max-h-60 rounded-2xl" />}
      <label className="block font-semibold">Profile photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={field} /></label>
      {links.map(([k, label]) => <label key={k} className="block font-semibold">{label} link<input name={k} type="url" defaultValue={data[k]} placeholder="https://" className={field} /></label>)}
      <button disabled={busy} className="w-full rounded-full bg-black py-3 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black">Save</button>
      <p role="status">{msg}</p>
    </form>
  );
}
