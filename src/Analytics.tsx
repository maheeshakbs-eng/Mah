import { Eye, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from './db';

const card = 'rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900';

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState('Loading analytics…');

  useEffect(() => {
    supabase!.rpc('admin_analytics').then(({ data, error }) => { setData(data); setMsg(error?.message ?? ''); });
  }, []);

  if (!data) return <p role="status">{msg}</p>;
  const max = Math.max(1, ...data.daily.map((d: any) => d.n));

  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-extrabold">Analytics</h2>
      <div className="grid grid-cols-2 gap-2 text-center">
        {[['Total views', data.views], ['Views today', data.today], ['Visitors', data.visitors], ['Reactions', data.reactions]].map(([k, v]) => <div key={k} className={card}><b className="block text-2xl">{v}</b>{k}</div>)}
      </div>
      <p>{data.pending} comment(s) waiting for approval</p>
      <div className={card}>
        <p className="mb-2 font-semibold">Views, last 14 days</p>
        <div className="flex h-28 items-end gap-1">
          {data.daily.map((d: any) => <div key={d.day} role="img" aria-label={`${d.day}: ${d.n} views`} title={`${d.day}: ${d.n}`} className="flex-1 rounded-t bg-black dark:bg-white" style={{ height: `${Math.max(2, (d.n / max) * 100)}%` }} />)}
        </div>
      </div>
      <div className={card}>
        <p className="font-semibold">Top posts</p>
        {data.top.map((p: any, i: number) => <p key={i} className="flex justify-between gap-3"><span>{p.title}</span><span className="whitespace-nowrap"><Eye aria-hidden="true" className="inline h-4 w-4" /> {p.views} · <Heart aria-hidden="true" className="inline h-4 w-4" /> {p.reactions}</span></p>)}
      </div>
    </section>
  );
}
