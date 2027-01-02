import { Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from './db';

const filters = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']] as const;

export default function Comments() {
  const [list, setList] = useState<any[]>([]);
  const [views, setViews] = useState(0);
  const [msg, setMsg] = useState('');
  const [filter, setFilter] = useState<string>('pending');

  async function load() {
    const [c, v] = await Promise.all([
      supabase!.from('comments').select('id,display_name,body,reply,status,posts(title)').order('created_at', { ascending: false }).limit(200),
      supabase!.from('post_views').select('*', { count: 'exact', head: true }),
    ]);
    setMsg((c.error ?? v.error)?.message ?? '');
    setList(c.data ?? []); setViews(v.count ?? 0);
  }
  useEffect(() => { load(); }, []);

  async function act(id: string, status: 'approved' | 'rejected' | null) {
    if (!status && !window.confirm('Delete this comment?')) return;
    const table = supabase!.from('comments');
    // select() returns the changed rows, so a change that the database refused is not reported as done.
    const { data, error } = await (status ? table.update({ status }) : table.delete()).eq('id', id).select('id');
    if (error || !data?.length) return setMsg(error?.message ?? 'Nothing changed. Sign in again and retry.');
    await load();
    setMsg(status ? `Comment ${status} ✓` : 'Comment deleted ✓');
  }

  async function reply(id: string, current: string) {
    const text = window.prompt('Reply as Maheesha (leave empty to remove)', current)?.trim();
    if (text === undefined) return;
    const { error } = await supabase!.from('comments').update({ reply: text || null, status: 'approved' }).eq('id', id);
    if (error) setMsg(error.message); else await load();
  }

  const shown = list.filter((c) => c.status === filter);

  return (
    <section className="space-y-3">
      <p className="font-semibold"><Eye aria-hidden="true" className="inline h-4 w-4" /> Total views: {views}</p>
      <h2 className="font-display text-2xl font-extrabold">Comments</h2>
      {msg && <p role="status">{msg}</p>}
      <div className="flex gap-2 overflow-x-auto">
        {filters.map(([k, label]) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className="whitespace-nowrap rounded-full bg-zinc-100 px-4 py-2 aria-pressed:bg-black aria-pressed:text-white dark:bg-zinc-900 dark:aria-pressed:bg-white dark:aria-pressed:text-black">
            {label} ({list.filter((c) => c.status === k).length})
          </button>
        ))}
      </div>
      {shown.length === 0 && <p>No {filter} comments.</p>}
      {shown.map((c) => (
        <div key={c.id} className="rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 font-bold text-white">{[...c.display_name][0]?.toUpperCase()}</span>
            <div><p className="font-bold">{c.display_name}</p><p className="text-xs text-zinc-500">{c.posts?.title}</p></div>
          </div>
          <p className="my-2 break-words">{c.body}</p>
          {c.reply && <p className="mb-3 ml-6 rounded-2xl border-l-4 border-pink-500 bg-white p-3 text-sm dark:bg-black"><b className="block text-pink-600">Your reply</b>{c.reply}</p>}
          <div className="flex gap-4 font-semibold">
            {c.status !== 'approved' && <button className="text-green-600" onClick={() => act(c.id, 'approved')}>Approve</button>}
            {c.status !== 'rejected' && <button onClick={() => act(c.id, 'rejected')}>{c.status === 'approved' ? 'Hide' : 'Reject'}</button>}
            <button onClick={() => reply(c.id, c.reply ?? '')}>Reply</button>
            <button className="text-red-600" onClick={() => act(c.id, null)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
