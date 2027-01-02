import { useEffect, useState } from 'react';
import { Eye, Heart, Trophy } from 'lucide-react';
import { supabase } from './db';

const ranks = ['bg-amber-400 text-black', 'bg-zinc-300 text-black', 'bg-orange-700 text-white'];

export default function TopPosts() {
  const [list, setList] = useState<{ title: string; views: number; reactions: number }[] | null>(null);
  const [msg, setMsg] = useState('Loading top posts…');

  useEffect(() => {
    supabase!.rpc('admin_analytics').then(({ data, error }) => {
      if (data) setList(data.top); else setMsg(error?.message ?? 'No data.');
    });
  }, []);

  const max = Math.max(1, ...(list ?? []).map((p) => p.views));

  return (
    <section className="rise rounded-[32px] border border-zinc-200 p-4 shadow-lg dark:border-zinc-800">
      <h2 className="mb-3 flex items-center gap-2 font-display text-2xl font-extrabold"><Trophy aria-hidden="true" className="h-6 w-6 text-amber-500" />Top posts</h2>
      {!list && <p role="status">{msg}</p>}
      {list?.length === 0 && <p>No posts yet.</p>}
      <ol className="space-y-2">
        {list?.map((p, i) => (
          <li key={i} className="flex items-center gap-3 rounded-3xl bg-zinc-100 p-3 dark:bg-zinc-900">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${ranks[i] ?? 'bg-white text-black dark:bg-black dark:text-white'}`}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-700">
                <div className="h-full rounded-full bg-gradient-to-r from-pink-600 to-purple-600" style={{ width: `${(p.views / max) * 100}%` }} />
              </div>
            </div>
            <div className="w-14 shrink-0 text-sm font-semibold">
              <p className="flex items-center justify-end gap-1">{p.views}<Eye aria-label="views" className="h-4 w-4" /></p>
              <p className="flex items-center justify-end gap-1">{p.reactions}<Heart aria-label="reactions" className="h-4 w-4 text-pink-600" /></p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
