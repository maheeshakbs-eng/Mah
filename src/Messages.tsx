import { useEffect, useState } from 'react';
import { supabase } from './db';

export default function Messages() {
  const [list, setList] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  async function load() {
    const { data, error } = await supabase!.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100);
    setMsg(error?.message ?? (data?.length ? '' : 'No messages yet.')); setList(data ?? []);
  }
  useEffect(() => { load(); }, []);
  async function remove(id: string) {
    if (!window.confirm('Delete this message?')) return;
    const { error } = await supabase!.from('contact_messages').delete().eq('id', id);
    if (error) setMsg(error.message); else await load();
  }
  return (
    <section className="space-y-3">
      {msg && <p role="status">{msg}</p>}
      {list.map((m) => (
        <article key={m.id} className="overflow-hidden rounded-3xl border border-zinc-200 shadow-md dark:border-zinc-800">
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-600 to-purple-700 p-4 text-white">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-purple-700">{[...m.name][0]?.toUpperCase()}</span>
            <div className="min-w-0"><p className="font-bold">{m.name}</p><p className="break-all text-xs">{m.email} · {new Date(m.created_at).toLocaleDateString('en-GB')}</p></div>
          </div>
          <p className="whitespace-pre-line break-words p-4">{m.message}</p>
          <div className="flex gap-2 px-4 pb-4 font-semibold">
            <a className="rounded-full bg-black px-4 py-2 text-white dark:bg-white dark:text-black" href={`mailto:${encodeURIComponent(m.email)}`}>↩ Reply</a>
            <button className="rounded-full bg-red-600 px-4 py-2 text-white" onClick={() => remove(m.id)}>Delete</button>
          </div>
        </article>
      ))}
    </section>
  );
}
