import { Eye, Heart, Laugh, MessageCircle, PartyPopper, PenLine, Sparkles, ThumbsUp } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { supabase } from './db';
import { settings } from './site';

const kinds = [['like', ThumbsUp], ['love', Heart], ['haha', Laugh], ['wow', Sparkles], ['celebrate', PartyPopper]] as const;
const tones = ['bg-pink-600', 'bg-purple-600', 'bg-blue-600', 'bg-emerald-700', 'bg-orange-700'];
// The same name always gets the same colour.
const tone = (name: string) => tones[[...name].reduce((n, ch) => n + ch.codePointAt(0)!, 0) % tones.length];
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
      <p><Eye aria-hidden="true" className="inline h-4 w-4" /> {stats?.views ?? '–'} views</p>
      <div className="flex flex-wrap gap-2">
        {kinds.map(([k, Icon]) => (
          <button key={k} disabled={busy} aria-label={k} aria-pressed={!!stats?.mine.includes(k)} onClick={() => react(k)} className="rounded-full bg-zinc-100 px-4 py-2 aria-pressed:bg-black aria-pressed:text-white dark:bg-zinc-900 dark:aria-pressed:bg-white dark:aria-pressed:text-black"><Icon aria-hidden="true" className="mr-1 inline h-5 w-5" /> {stats?.reactions[k] ?? 0}</button>
        ))}
      </div>
      <h2 className="pt-4 font-display text-2xl font-extrabold"><MessageCircle aria-hidden="true" className="mr-1 inline h-6 w-6" />Comments <span className="rounded-full bg-pink-600 px-3 py-0.5 text-base text-white">{stats?.comments.length ?? 0}</span></h2>
      {stats?.comments.length === 0 && <p lang="si" className="rounded-3xl border-2 border-dashed border-zinc-300 p-5 text-center dark:border-zinc-700">පළවෙනි comment එක ඔබෙන්</p>}
      <ul className="space-y-5">
        {stats?.comments.map((c: any) => (
          <li key={c.id}>
            <div className="flex gap-3">
              <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white ${tone(c.name)}`}>{[...c.name][0]?.toUpperCase()}</span>
              <div className="min-w-0">
                <div className="rounded-3xl rounded-tl-md bg-zinc-100 px-4 py-3 dark:bg-zinc-900">
                  <p className="text-sm font-bold">{c.name}</p>
                  <p className="whitespace-pre-line break-words">{c.body}</p>
                </div>
                {c.at && <p className="ml-2 mt-1 text-xs text-zinc-500">{new Date(c.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
              </div>
            </div>
            {c.reply && (
              <div className="ml-12 mt-2 flex gap-2 border-l-2 border-pink-500 pl-3">
                <img src={settings.photo} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover object-[center_30%]" />
                <div className="min-w-0 rounded-3xl rounded-tl-md bg-gradient-to-br from-pink-600 to-purple-700 px-4 py-3 text-white">
                  <p className="text-sm font-bold">Maheesha <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs text-pink-700">Author</span></p>
                  <p className="whitespace-pre-line break-words">{c.reply}</p>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={comment} className="space-y-3 rounded-[28px] border border-zinc-200 p-4 shadow-lg dark:border-zinc-800">
        <p className="font-bold"><PenLine aria-hidden="true" className="inline h-4 w-4" /> Leave a comment</p>
        <input name="name" required maxLength={40} defaultValue={savedName()} placeholder="Your name" aria-label="Your name" className={field} />
        <textarea name="body" required maxLength={1000} rows={3} placeholder="Write a comment" aria-label="Comment" className={field} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-pink-600 to-purple-700 py-3 font-semibold text-white disabled:opacity-50">Post comment</button>
      </form>
      <p role="status">{msg}</p>
    </section>
  );
}
