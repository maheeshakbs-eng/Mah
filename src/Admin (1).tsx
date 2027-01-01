import { FormEvent, useEffect, useState } from 'react';
import { supabase } from './db';
import { safeUrl } from './links';

const field = 'w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';
const btn = 'rounded-full bg-black px-4 py-2 text-white disabled:opacity-50 dark:bg-white dark:text-black';
const linkFields = [['youtube_url', 'YouTube URL'], ['facebook_url', 'Facebook URL'], ['instagram_url', 'Instagram URL'], ['tiktok_url', 'TikTok URL']] as const;

async function upload(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error(`${file.name}: use a JPG, PNG or WebP under 5 MB`);
  const path = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
  const { error } = await supabase!.storage.from('photos').upload(path, file);
  if (error) throw error;
  return supabase!.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

export default function Admin() {
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);

  async function load() {
    const ok = (await supabase!.rpc('is_admin')).data === true;
    setAdmin(ok);
    if (!ok) return;
    const [p, c] = await Promise.all([
      supabase!.from('posts').select('*,post_images(id,url)').order('created_at', { ascending: false }),
      supabase!.from('categories').select('id,name').order('name'),
    ]);
    if (p.error || c.error) setMsg((p.error ?? c.error)!.message);
    setList(p.data ?? []); setCats(c.data ?? []);
  }
  useEffect(() => { if (supabase) load(); }, []);

  if (!supabase) return <p>Supabase is not connected. Add the two environment variables and redeploy.</p>;

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await supabase!.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) return setMsg(error.message);
    setMsg('');
    await load();
    if ((await supabase!.rpc('is_admin')).data !== true) setMsg('This account is not an admin.');
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    setBusy(true); setMsg('Saving…');
    try {
      const published = f.get('published') === 'on';
      const row: Record<string, unknown> = {
        title: text('title'), content: text('content'), summary: text('summary'), location: text('location'),
        category_id: text('category_id') || null, published, updated_at: new Date().toISOString(),
        published_at: published ? edit?.published_at ?? new Date().toISOString() : edit?.published_at ?? null,
        other_links: text('other_links').split('\n').map(safeUrl).filter(Boolean),
      };
      for (const [k] of linkFields) {
        if (text(k) && !safeUrl(text(k))) throw new Error(`Links must start with https:// (${k})`);
        row[k] = text(k) || null;
      }
      const cover = f.get('cover') as File;
      if (cover.size) row.cover_url = await upload(cover);
      const more = await Promise.all((f.getAll('images') as File[]).filter((x) => x.size).map(upload));
      if (!edit?.id) row.slug = `${text('title').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'post'}-${crypto.randomUUID().slice(0, 5)}`;
      const q = edit?.id ? supabase!.from('posts').update(row).eq('id', edit.id) : supabase!.from('posts').insert(row);
      const { data, error } = await q.select('id').single();
      if (error) throw error;
      // Keep the saved id so that a retry updates this post instead of adding another.
      setEdit({ ...edit, ...row, id: data.id });
      if (more.length) {
        const res = await supabase!.from('post_images').insert(more.map((url) => ({ post_id: data.id, url })));
        if (res.error) throw res.error;
      }
      setMsg('Saved. Reload the site to see the changes.'); setEdit(null); await load();
    } catch (err: any) { setMsg(err.message); }
    setBusy(false);
  }

  async function remove(table: 'posts' | 'post_images', id: string) {
    if (!window.confirm('Delete this? It cannot be undone.')) return;
    const { error } = await supabase!.from(table).delete().eq('id', id);
    setMsg(error ? error.message : 'Deleted.');
    if (!error) { setEdit(null); await load(); }
  }

  if (!admin) return (
    <form onSubmit={login} className="mx-auto max-w-sm space-y-3">
      <h1 className="font-display text-4xl font-extrabold">Admin login</h1>
      <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
      <input name="password" type="password" required placeholder="Password" aria-label="Password" className={field} />
      <button className={btn}>Sign in</button>
      <p role="status">{msg}</p>
    </form>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex gap-2">
        <button className={btn} onClick={() => setEdit({})}>New post</button>
        <button className={btn} onClick={async () => { await supabase!.auth.signOut(); setAdmin(false); setEdit(null); }}>Sign out</button>
      </div>
      <p role="status">{msg}</p>
      {edit ? (
        <form key={edit.id ?? 'new'} onSubmit={save} className="space-y-3">
          <input name="title" required maxLength={150} defaultValue={edit.title} placeholder="Title" aria-label="Title" className={field} />
          <input name="summary" defaultValue={edit.summary ?? ''} placeholder="Short description" aria-label="Short description" className={field} />
          <textarea name="content" rows={8} defaultValue={edit.content} placeholder="Story" aria-label="Story" className={field} />
          <input name="location" defaultValue={edit.location ?? ''} placeholder="Location" aria-label="Location" className={field} />
          <select name="category_id" defaultValue={edit.category_id ?? ''} aria-label="Category" className={field}>
            <option value="">No category</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="block">Cover photo <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" /></label>
          <label className="block">More photos <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" /></label>
          <div className="flex flex-wrap gap-2">
            {edit.post_images?.map((i: any) => <button type="button" key={i.id} onClick={() => remove('post_images', i.id)}><img src={i.url} alt="" className="h-20 w-20 rounded-xl object-cover" />Remove</button>)}
          </div>
          {linkFields.map(([k, label]) => <input key={k} name={k} type="url" defaultValue={edit[k] ?? ''} placeholder={label} aria-label={label} className={field} />)}
          <textarea name="other_links" defaultValue={edit.other_links?.join('\n')} placeholder="Other links, one per line" aria-label="Other links" className={field} />
          <label className="block"><input name="published" type="checkbox" defaultChecked={edit.published} /> Published</label>
          <button className={btn} disabled={busy}>Save</button>{' '}
          <button type="button" onClick={() => setEdit(null)}>Cancel</button>
        </form>
      ) : list.map((p) => (
        <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900">
          <span>{p.title} ({p.published ? 'Published' : 'Draft'})</span>
          <span className="flex gap-3"><button onClick={() => setEdit(p)}>Edit</button><button onClick={() => remove('posts', p.id)}>Delete</button></span>
        </div>
      ))}
    </div>
  );
}
