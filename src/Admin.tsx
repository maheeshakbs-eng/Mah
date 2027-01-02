import { ArrowUpRight, Copy, PenLine } from 'lucide-react';
import { ChartColumn, FileText, FolderOpen, Inbox, MessageCircle, UserRound } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { supabase } from './db';
import Analytics from './Analytics';
import TopPosts from './TopPosts';
import Categories from './Categories';
import Messages from './Messages';
import Settings from './Settings';
import DropZone from './DropZone';
import RichText from './RichText';
import Comments from './Comments';
import { safeUrl } from './links';

const card = 'rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900';
const field = 'mt-1 w-full rounded-2xl border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-black';
const btn = 'rounded-full bg-black px-5 py-2.5 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black';
const ghost = 'rounded-full border border-current px-4 py-2 disabled:opacity-50';
const danger = 'rounded-full bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50';
const linkFields = [['youtube_url', 'YouTube'], ['facebook_url', 'Facebook'], ['instagram_url', 'Instagram'], ['tiktok_url', 'TikTok']] as const;
const tabs = [['overview', ChartColumn, 'Overview'], ['posts', FileText, 'Posts'], ['categories', FolderOpen, 'Categories'], ['comments', MessageCircle, 'Comments'], ['messages', Inbox, 'Inbox'], ['profile', UserRound, 'Profile']] as const;
type Tab = (typeof tabs)[number][0];
const types = ['image/jpeg', 'image/png', 'image/webp'];
const valid = (f: File) => types.includes(f.type) && f.size <= 5 * 1024 * 1024;
const storagePaths = (urls: (string | null)[]) => urls.map((u) => u?.split('/storage/v1/object/public/photos/')[1]).filter((x): x is string => !!x);

async function upload(file: File) {
  const path = `${crypto.randomUUID()}.${file.type.split('/')[1]}`;
  const { error } = await supabase!.storage.from('photos').upload(path, file);
  if (error) throw error;
  return supabase!.storage.from('photos').getPublicUrl(path).data.publicUrl;
}

type Ask = { title: string; body?: ReactNode; ok: string; red?: boolean; run: () => Promise<void> };

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold">{label}{children}</label>;
}

export default function Admin() {
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);
  const [cover, setCover] = useState<File[]>([]);
  const [more, setMore] = useState<File[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('new');
  const [tab, setTab] = useState<Tab>('overview');

  async function load() {
    const ok = (await supabase!.rpc('is_admin')).data === true;
    setAdmin(ok);
    if (!ok) return false;
    const [p, c] = await Promise.all([
      supabase!.from('posts').select('*,post_images(id,url)').order('created_at', { ascending: false }),
      supabase!.from('categories').select('id,name').order('name'),
    ]);
    if (p.error || c.error) setMsg((p.error ?? c.error)!.message);
    setList(p.data ?? []); setCats(c.data ?? []);
    return true;
  }
  useEffect(() => { if (supabase) load(); }, []);

  if (!supabase) return <p>Supabase is not connected. Add the two environment variables and redeploy.</p>;

  const open = (post: any) => { setCover([]); setMore([]); setMsg(''); setEdit(post); };

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await supabase!.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) return setMsg(error.message);
    setMsg((await load()) ? '' : 'This account is not an admin.');
  }

  // Runs a confirmed action, shows its result and reloads the list.
  async function run(action: () => Promise<void>) {
    setBusy(true); setMsg('Working…');
    try { await action(); await load(); } catch (err: any) { setMsg(err.message); }
    setBusy(false); setAsk(null);
  }

  function review(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const bad = [...cover, ...more].find((x) => !valid(x));
    if (bad) return setMsg(`${bad.name}: use a JPG, PNG or WebP under 5 MB`);
    const badLink = linkFields.find(([k]) => text(k) && !safeUrl(text(k)));
    if (badLink) return setMsg(`${badLink[1]} link must start with https://`);
    const published = f.get('published') === 'on';
    setMsg('');
    setAsk({
      title: published ? 'Save and publish this post?' : 'Save as draft?',
      ok: 'Yes, save',
      body: (
        <>
          <p className="font-semibold">{text('title')}</p>
          <p>{cover.length + more.length} new photo(s)</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[...cover, ...more].map((x, i) => <img key={i} src={URL.createObjectURL(x)} alt={x.name} className="aspect-square rounded-xl object-cover" />)}
          </div>
        </>
      ),
      run: async () => {
        const row: Record<string, unknown> = {
          title: text('title'), summary: text('summary'), content: text('content'), location: text('location'),
          category_id: text('category_id') || null, published, updated_at: new Date().toISOString(),
          published_at: edit.published_at ?? (published ? new Date().toISOString() : null),
          other_links: text('other_links').split('\n').map(safeUrl).filter(Boolean),
        };
        linkFields.forEach(([k]) => { row[k] = text(k) || null; });
        if (cover[0]) row.cover_url = await upload(cover[0]);
        const urls = await Promise.all(more.map(upload));
        if (!edit.id) row.slug = `${text('title').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'post'}-${crypto.randomUUID().slice(0, 5)}`;
        const q = edit.id ? supabase!.from('posts').update(row).eq('id', edit.id) : supabase!.from('posts').insert(row);
        const { data, error } = await q.select('id').single();
        if (error) throw error;
        setEdit({ ...edit, ...row, id: data.id });
        if (urls.length) {
          const res = await supabase!.from('post_images').insert(urls.map((url) => ({ post_id: data.id, url })));
          if (res.error) throw res.error;
        }
        setEdit(null); setMsg('Saved ✓');
      },
    });
  }

  const removePost = (p: any) => setAsk({
    title: 'Delete this post?', ok: 'Delete', red: true,
    body: <p>“{p.title}” and its photos will be removed. This cannot be undone.</p>,
    run: async () => {
      const { error } = await supabase!.from('posts').delete().eq('id', p.id);
      if (error) throw error;
      const paths = storagePaths([p.cover_url, ...p.post_images.map((i: any) => i.url)]);
      const res = paths.length ? await supabase!.storage.from('photos').remove(paths) : null;
      setEdit(null); setMsg(res?.error ? 'Post deleted, but some photo files remain in Storage.' : 'Post deleted ✓');
    },
  });

  const removePhoto = (img: any) => setAsk({
    title: 'Delete this photo?', ok: 'Delete', red: true,
    body: <img src={img.url} alt="" className="max-h-60 rounded-2xl" />,
    run: async () => {
      const { error } = await supabase!.from('post_images').delete().eq('id', img.id);
      if (error) throw error;
      const paths = storagePaths([img.url]);
      if (paths.length) await supabase!.storage.from('photos').remove(paths);
      setEdit((cur: any) => ({ ...cur, post_images: cur.post_images.filter((i: any) => i.id !== img.id) }));
      setMsg('Photo deleted ✓');
    },
  });

  // A copy starts as a draft and does not share photos, so deleting one never breaks the other.
  const duplicate = (p: any) => run(async () => {
    const { id, created_at, updated_at, post_images, cover_url, slug, published_at, ...rest } = p;
    const { error } = await supabase!.from('posts').insert({ ...rest, title: `${p.title} (copy)`.slice(0, 150), slug: `copy-${crypto.randomUUID().slice(0, 8)}`, published: false });
    if (error) throw error;
    setMsg('Copied to drafts ✓ Add its photos before publishing.');
  });

  const toggle = (p: any) => run(async () => {
    const { error } = await supabase!.from('posts').update({ published: !p.published, published_at: p.published_at ?? new Date().toISOString() }).eq('id', p.id);
    if (error) throw error;
    setMsg(p.published ? 'Moved to drafts ✓' : 'Published ✓');
  });

  if (!admin) return (
    <form onSubmit={login} className={`${card} mx-auto max-w-sm space-y-3`}>
      <h1 className="font-display text-3xl font-extrabold">Admin login</h1>
      <Field label="Email"><input name="email" type="email" required className={field} /></Field>
      <Field label="Password"><input name="password" type="password" required className={field} /></Field>
      <button className={`${btn} w-full`}>Sign in</button>
      <p role="status">{msg}</p>
    </form>
  );

  const shown = list
    .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || p.published === (status === 'Published')))
    .sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : (sort === 'new' ? -1 : 1) * a.created_at.localeCompare(b.created_at));
  const live = list.filter((p) => p.published).length;

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold">{edit ? (edit.id ? 'Edit post' : 'New post') : tabs.find(([k]) => k === tab)![2]}</h1>
        <a href="/" className="ml-auto mr-2 underline">View site</a>
        <button className={ghost} onClick={async () => { await supabase!.auth.signOut(); setAdmin(false); setEdit(null); }}>Sign out</button>
      </div>
      {msg && <p role="status" className={card}>{msg}</p>}
      {edit ? (
        <form key={edit.id ?? 'new'} onSubmit={review} className="space-y-4">
          <button type="button" className={ghost} onClick={() => open(null)}>← Back</button>
          <section className={`${card} space-y-3`}>
            <Field label="Title"><input name="title" required maxLength={150} defaultValue={edit.title} className={field} /></Field>
            <Field label="Short description"><input name="summary" defaultValue={edit.summary ?? ''} className={field} /></Field>
            <div className="text-sm font-semibold">Story<RichText name="content" initial={edit.content ?? ''} /></div>
            <Field label="Location"><input name="location" defaultValue={edit.location ?? ''} className={field} /></Field>
            <Field label="Category">
              <select name="category_id" defaultValue={edit.category_id ?? ''} className={field}>
                <option value="">No category</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </section>
          <section className={`${card} space-y-3`}>
            <DropZone label="Cover photo" files={cover} onFiles={setCover} />
            {(cover[0] || edit.cover_url) && <img src={cover[0] ? URL.createObjectURL(cover[0]) : edit.cover_url} alt="Cover preview" className="max-h-64 w-full rounded-2xl object-cover" />}
            <DropZone label="More photos" multiple files={more} onFiles={setMore} />
            <div className="grid grid-cols-3 gap-2">
              {edit.post_images?.map((i: any) => (
                <div key={i.id}>
                  <img src={i.url} alt="" className="aspect-square w-full rounded-xl object-cover" />
                  <button type="button" className="mt-1 text-sm text-red-600" onClick={() => removePhoto(i)}>Delete</button>
                </div>
              ))}
              {more.map((x, i) => <img key={i} src={URL.createObjectURL(x)} alt={x.name} className="aspect-square rounded-xl object-cover" />)}
            </div>
          </section>
          <section className={`${card} space-y-3`}>
            {linkFields.map(([k, label]) => <Field key={k} label={`${label} link`}><input name={k} type="url" defaultValue={edit[k] ?? ''} placeholder="https://" className={field} /></Field>)}
            <Field label="Other links (one per line)"><textarea name="other_links" defaultValue={edit.other_links?.join('\n')} className={field} /></Field>
          </section>
          <label className={`${card} flex items-center gap-3 font-semibold`}><input name="published" type="checkbox" defaultChecked={edit.published} className="h-5 w-5" /> Publish on the website</label>
          <button className={`${btn} w-full`} disabled={busy}>Save post</button>
          {edit.id && <button type="button" className={`${danger} w-full`} onClick={() => removePost(edit)}>Delete post</button>}
        </form>
      ) : (
        <>
          {tab === 'overview' && (
            <>
          <TopPosts />
          <header className="rise overflow-hidden rounded-[32px] bg-gradient-to-br from-pink-600 via-purple-700 to-indigo-900 p-6 text-white shadow-xl">
                <p className="text-sm">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <h2 className="mt-1 font-display text-3xl font-extrabold">{['Good morning', 'Good afternoon', 'Good evening'][new Date().getHours() < 12 ? 0 : new Date().getHours() < 17 ? 1 : 2]}, Maheesha</h2>
                <button className="mt-4 flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-black" onClick={() => { setTab('posts'); open({}); }}><PenLine aria-hidden="true" className="h-4 w-4" />Write a new story</button>
              </header>
              <div className="grid grid-cols-3 gap-2 text-center text-white">
                {([['Posts', list.length, 'bg-blue-700'], ['Published', live, 'bg-emerald-700'], ['Drafts', list.length - live, 'bg-orange-700']] as const).map(([k, v, tone]) => <button key={k} onClick={() => { setStatus(k === 'Posts' ? 'All' : k); setTab('posts'); }} className={`rise rounded-3xl p-4 ${tone}`}><b className="block text-3xl">{v}</b>{k}</button>)}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {tabs.slice(2).map(([k, Icon, label]) => (
                  <button key={k} onClick={() => setTab(k)} className={`${card} flex items-center gap-3 font-semibold transition hover:-translate-y-1`}><Icon aria-hidden="true" className="h-6 w-6 text-pink-600" />{label}</button>
                ))}
                <a href="/" className={`${card} col-span-2 flex items-center justify-center gap-2 font-semibold`}>Open website<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
              </div>
              <Analytics />
            </>
          )}
          {tab === 'categories' && <Categories cats={cats} onChange={load} />}
          {tab === 'comments' && <Comments />}
          {tab === 'messages' && <Messages />}
          {tab === 'profile' && <Settings posts={list} />}
          {tab === 'posts' && (
            <>
          <button className={`${btn} w-full`} onClick={() => open({})}>+ New post</button>
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Published', 'Drafts'].map((x) => <button key={x} aria-pressed={status === x} onClick={() => setStatus(x)} className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold aria-pressed:bg-pink-600 aria-pressed:text-white dark:bg-zinc-900">{x}</button>)}
            <select aria-label="Sort posts" value={sort} onChange={(e) => setSort(e.target.value)} className="ml-auto rounded-full bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-900">
              <option value="new">Newest</option><option value="old">Oldest</option><option value="title">Title</option>
            </select>
          </div>
          <input aria-label="Search posts" placeholder="Search posts" value={search} onChange={(e) => setSearch(e.target.value)} className={field} />
          {shown.length === 0 && <p>No posts found.</p>}
          {shown.map((p) => (
            <article key={p.id} className={`${card} space-y-3`}>
              <div className="flex gap-3">
                {p.cover_url && <img src={p.cover_url} alt="" className="h-20 w-20 rounded-2xl object-cover" />}
                <div><h2 className="font-semibold">{p.title}</h2><span className="text-sm">{p.published ? 'Published' : 'Draft'}</span></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className={ghost} onClick={() => open(p)}>Edit</button>
                <button className={ghost} disabled={busy} onClick={() => toggle(p)}>{p.published ? 'Unpublish' : 'Publish'}</button>
                {p.published && <a className={ghost} href={`/story/${p.slug}`}>View</a>}
                <button className={ghost} disabled={busy} onClick={() => duplicate(p)}><Copy aria-hidden="true" className="mr-1 inline h-4 w-4" />Duplicate</button>
                <button className={danger} onClick={() => removePost(p)}>Delete</button>
              </div>
            </article>
          ))}
            </>
          )}
        </>
      )}
      <nav aria-label="Admin menu" className="fixed inset-x-3 bottom-3 z-40 mx-auto grid max-w-md grid-cols-3 gap-1 rounded-3xl bg-zinc-100 p-1.5 shadow-xl dark:bg-zinc-900">
        {tabs.map(([k, Icon, label]) => (
          <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => { setTab(k); open(null); window.scrollTo(0, 0); }} className="rounded-2xl py-2 text-xs font-semibold aria-[current=page]:bg-black aria-[current=page]:text-white dark:aria-[current=page]:bg-white dark:aria-[current=page]:text-black">
            <Icon aria-hidden="true" className="mx-auto h-5 w-5" />{label}
          </button>
        ))}
      </nav>
      {ask && (
        <div role="dialog" aria-modal="true" aria-label={ask.title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[85vh] w-full max-w-sm space-y-3 overflow-y-auto rounded-3xl bg-white p-5 dark:bg-zinc-900">
            <h2 className="text-xl font-bold">{ask.title}</h2>
            {ask.body}
            <div className="flex justify-end gap-2">
              <button className={ghost} disabled={busy} onClick={() => setAsk(null)}>Cancel</button>
              <button className={ask.red ? danger : btn} disabled={busy} onClick={() => run(ask.run)}>{busy ? 'Please wait…' : ask.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
