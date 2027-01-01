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
        <div key={m.id} className="rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900">
          <p className="font-semibold">{m.name} · {new Date(m.created_at).toLocaleDateString('en-GB')}</p>
          <p className="my-2 whitespace-pre-line break-words">{m.message}</p>
          <div className="flex gap-4"><a className="underline" href={`mailto:${encodeURIComponent(m.email)}`}>Reply to {m.email}</a><button className="text-red-600" onClick={() => remove(m.id)}>Delete</button></div>
        </div>
      ))}
    </section>
  );
}
