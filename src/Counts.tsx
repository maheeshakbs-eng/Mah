import { Eye, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from './db';

type Row = { slug: string; views: number; reactions: number };
let cache: { at: number; rows: Promise<Row[]> } | null = null;

// One request is shared by all cards and reused for 30 seconds.
function getRows() {
  if (!cache || Date.now() - cache.at > 30000) {
    cache = { at: Date.now(), rows: Promise.resolve(supabase!.rpc('card_counts')).then(({ data }) => (data ?? []) as Row[]) };
  }
  return cache.rows;
}

export default function Counts({ slug }: { slug: string }) {
  const [row, setRow] = useState<Row>();
  useEffect(() => { if (supabase) getRows().then((rows) => setRow(rows.find((r) => r.slug === slug))); }, [slug]);
  if (!row) return null;
  return <span className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-sm"><Eye aria-hidden="true" className="inline h-4 w-4" /> {row.views} · <Heart aria-hidden="true" className="inline h-4 w-4" /> {row.reactions}</span>;
}
