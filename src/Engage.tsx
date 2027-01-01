import { FormEvent, useEffect, useState } from 'react';
import { supabase } from './db';

const kinds = [['like', '👍'], ['love', '❤️'], ['haha', '😂'], ['wow', '😮'], ['celebrate', '👏']];
const field = 'w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';

// A random id per browser. It limits repeats but does not prove identity.
let memory = '';
function visitor() {
  try {
    memory = localStorage.getItem('visitor') || memory || crypto.randomUUID();
    localStorage.setItem('visitor', memory);
  } catch { memory ||= crypto.randomUUID(); }
  return memory;
}
const savedName = () => { try { return localStorage.getItem('name') ?? ''; } catch { return ''; } };

export default function Engage({ slug }: { slug: string }) {
  const [stats, setStats] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase!.rpc('post_stats', { p_slug: slug, p_visitor: visitor() });
    if (error) setMsg(error.message); else setStats(data);
  }
  useEffect(() => {
    if (!supabase) return;
    setStats(null);
    supabase.rpc('add_view', { p_slug: slug, p_visitor: visitor() }).then(load);
  }, [slug]);

  if (!supabase) return null;

  async function react(kind: string) {
    setBusy(true);
    const { error } = await supabase!.rpc('toggle_reaction', { p_slug: slug, p_visitor: visitor(), p_kind: kind });
    setMsg(error?.message ?? ''); await load(); setBusy(false);
  }

  async function comment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    if (f.get('website')) return; // honeypot: only bots fill this hidden field
    const name = String(f.get('name')).trim(), body = String(f.get('body')).trim();
    if (!name || !body) return setMsg('Enter your name and a comment.');
    setBusy(true);
    const { error } = await supabase!.rpc('add_comment', { p_slug: slug, p_name: name, p_body: body });
    setBusy(false);
    if (error) return setMsg(error.message);
    try { localStorage.setItem('name', name); } catch { /* storage blocked */ }
    form.reset(); setMsg('Thanks! Your comment will show after approval.');
  }

  return (
    <section className="mt-8 space-y-4">
      <p>👁 {stats?.views ?? '–'} views</p>
      <div className="flex flex-wrap gap-2">
        {kinds.map(([k, icon]) => (
          <button key={k} disabled={busy} aria-label={k} aria-pressed={!!stats?.mine.includes(k)} onClick={() => react(k)} className="rounded-full bg-zinc-100 px-4 py-2 aria-pressed:bg-black aria-pressed:text-white dark:bg-zinc-900 dark:aria-pressed:bg-white dark:aria-pressed:text-black">{icon} {stats?.reactions[k] ?? 0}</button>
        ))}
      </div>
      <h2 className="font-display text-2xl font-extrabold">Comments ({stats?.comments.length ?? 0})</h2>
      {stats?.comments.map((c: any) => <div key={c.id} className="rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900"><b>{c.name}</b><p className="whitespace-pre-line break-words">{c.body}</p>{c.reply && <p className="ml-4 mt-2 border-l-2 border-current pl-3"><b>Maheesha:</b> {c.reply}</p>}</div>)}
      <form onSubmit={comment} className="space-y-3">
        <input name="name" required maxLength={40} defaultValue={savedName()} placeholder="Your name" aria-label="Your name" className={field} />
        <textarea name="body" required maxLength={1000} rows={3} placeholder="Write a comment" aria-label="Comment" className={field} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={busy} className="rounded-full bg-black px-5 py-2.5 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black">Post comment</button>
      </form>
      <p role="status">{msg}</p>
    </section>
  );
}
