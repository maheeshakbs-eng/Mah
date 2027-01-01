import { useEffect, useState } from 'react';
import { supabase } from './db';

export default function Comments() {
  const [list, setList] = useState<any[]>([]);
  const [views, setViews] = useState(0);
  const [msg, setMsg] = useState('');

  async function load() {
    const [c, v] = await Promise.all([
      supabase!.from('comments').select('id,display_name,body,status,posts(title)').order('created_at', { ascending: false }).limit(50),
      supabase!.from('post_views').select('*', { count: 'exact', head: true }),
    ]);
    setMsg((c.error ?? v.error)?.message ?? '');
    setList(c.data ?? []); setViews(v.count ?? 0);
  }
  useEffect(() => { load(); }, []);

  async function act(id: string, status: 'approved' | 'rejected' | null) {
    if (!status && !window.confirm('Delete this comment?')) return;
    const table = supabase!.from('comments');
    const { error } = await (status ? table.update({ status }) : table.delete()).eq('id', id);
    if (error) setMsg(error.message); else await load();
  }

  return (
    <section className="space-y-3">
      <p className="font-semibold">👁 Total views: {views}</p>
      <h2 className="font-display text-2xl font-extrabold">Comments</h2>
      {msg && <p role="status">{msg}</p>}
      {list.map((c) => (
        <div key={c.id} className="rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900">
          <p className="text-sm">{c.display_name} on “{c.posts?.title}” · {c.status}</p>
          <p className="my-2 break-words">{c.body}</p>
          <div className="flex gap-4 font-semibold">
            <button onClick={() => act(c.id, 'approved')}>Approve</button>
            <button onClick={() => act(c.id, 'rejected')}>Reject</button>
            <button className="text-red-600" onClick={() => act(c.id, null)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
