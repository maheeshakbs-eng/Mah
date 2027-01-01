import { FormEvent, useState } from 'react';
import { supabase } from './db';
import { safeUrl } from './links';
import { settings } from './site';

const field = 'w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';

export function Social() {
  const list = [['YouTube', settings.youtube], ['Facebook', settings.facebook], ['Instagram', settings.instagram]].filter(([, u]) => safeUrl(u));
  return <div className="flex flex-wrap gap-2">{list.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="rounded-full border border-current px-5 py-2 font-semibold">{n} ↗</a>)}</div>;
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
    <div className="max-w-xl space-y-4">
      <h1 className="font-display text-5xl font-extrabold">Say hello</h1>
      <Social />
      <form onSubmit={send} className="space-y-3">
        <input name="name" required maxLength={60} aria-label="Name" placeholder="Name" className={field} />
        <input name="email" type="email" required maxLength={120} aria-label="Email" placeholder="Email" className={field} />
        <textarea name="message" required maxLength={3000} rows={5} aria-label="Message" placeholder="Message" className={field} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={busy || !supabase} className="rounded-full bg-black px-6 py-3 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black">Send</button>
      </form>
      <p role="status">{msg}</p>
    </div>
  );
}
