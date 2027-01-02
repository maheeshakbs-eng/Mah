import { Camera, Gift, Handshake, Mail, Music, Play, Send, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { supabase } from './db';
import { safeUrl } from './links';
import { settings } from './site';

const field = 'w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';

export function Social() {
  const list = [[Play, 'YouTube', 'Song covers', settings.youtube, 'from-red-600 to-red-900'], [Users, 'Facebook', 'Updates and moments', settings.facebook, 'from-blue-600 to-blue-900'], [Camera, 'Instagram', 'Photos and stories', settings.instagram, 'from-pink-600 to-purple-800']] as const;
  const shown = list.filter((x) => safeUrl(x[3]));
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {shown.map(([Icon, name, about, url, tone]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`rounded-3xl bg-gradient-to-br ${tone} p-4 text-white shadow-lg transition hover:-translate-y-1`}>
          <Icon aria-hidden="true" className="h-8 w-8" />
          <span className="mt-2 block text-lg font-bold">{name} ↗</span>
          <span className="text-sm">{about}</span>
        </a>
      ))}
    </div>
  );
}

export default function Contact() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    if (f.get('website') || !supabase) return;
    setBusy(true);
    const { error } = await supabase.rpc('send_message', { p_name: f.get('name'), p_email: f.get('email'), p_message: f.get('message') });
    setBusy(false);
    if (error) return setMsg(error.message);
    form.reset(); setMsg('Message sent. Thank you!');
  }
  return (
    <div className="space-y-6">
      <header className="rise relative overflow-hidden rounded-[36px] bg-gradient-to-br from-pink-600 via-purple-700 to-indigo-900 p-8 text-center text-white">
        <img src={settings.photo} alt="Maheesha Amarasinghe" className="mx-auto h-32 w-32 rounded-full border-4 border-white object-cover object-[center_30%] shadow-xl" />
        <h1 lang="si" className="mt-4 text-4xl font-bold">ආයුබෝවන්!</h1>
        <p lang="si" className="mx-auto mt-2 max-w-md">ගීතයක්, අදහසක් හෝ සුබ පැතුමක් — මට කියන්න. ඔබේ පණිවිඩය කියවන්න මම ආසයි.</p>
      </header>
      <ul lang="si" className="grid grid-cols-3 gap-2 text-center text-sm">
        {([[Music, 'සංගීතය'], [Handshake, 'එක්ව වැඩ'], [Gift, 'සුබ පැතුම්']] as const).map(([Icon, label]) => <li key={label} className="rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900"><Icon aria-hidden="true" className="mx-auto mb-1 h-6 w-6 text-pink-600" />{label}</li>)}
      </ul>
      <Social />
      <form onSubmit={send} className="mx-auto max-w-xl space-y-3 rounded-[32px] border border-zinc-200 p-5 shadow-xl dark:border-zinc-800">
        <h2 lang="si" className="text-2xl font-bold"><Mail aria-hidden="true" className="mr-2 inline h-6 w-6" />පණිවිඩයක් යවන්න</h2>
        <input name="name" required maxLength={60} aria-label="Name" placeholder="ඔබේ නම" className={field} />
        <input name="email" type="email" required maxLength={120} aria-label="Email" placeholder="Email" className={field} />
        <textarea name="message" required maxLength={3000} rows={5} aria-label="Message" placeholder="ඔබේ පණිවිඩය" className={field} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={busy || !supabase} className="w-full rounded-full bg-gradient-to-r from-pink-600 to-purple-700 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'යවමින්…' : <><Send aria-hidden="true" className="mr-2 inline h-4 w-4" />යවන්න</>}</button>
        <p role="status">{msg}</p>
      </form>
    </div>
  );
}
