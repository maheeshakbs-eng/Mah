import { useState } from 'react';
import { Check, Link2, MessageCircle, Share2, Users } from 'lucide-react';

const item = 'rise flex flex-col items-center gap-1 rounded-3xl p-3 text-xs font-semibold text-white transition hover:-translate-y-1 active:scale-95';

export default function Share({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');
  const url = window.location.href;

  async function share() {
    // Phones show their own share sheet. Other browsers show the buttons below.
    if (!navigator.share) return setOpen(!open);
    try { await navigator.share({ title, url }); } catch (e) { if ((e as Error).name !== 'AbortError') setOpen(true); }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true); window.setTimeout(() => setCopied(false), 2000);
    } catch { setMsg(url); }
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="flex gap-2">
        <button onClick={share} className="group flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-purple-700 py-3 font-semibold text-white shadow-lg transition active:scale-95">
          <Share2 aria-hidden="true" className="h-5 w-5 transition duration-300 group-hover:rotate-12 group-hover:scale-125" /> Share this story
        </button>
        <button aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full border border-current px-4 font-semibold">{open ? 'Less' : 'More'}</button>
      </div>
      {open && (
        <div className="grid grid-cols-3 gap-2">
          <a className={`${item} bg-green-700`} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}><MessageCircle aria-hidden="true" className="h-6 w-6" />WhatsApp</a>
          <a className={`${item} bg-blue-700`} style={{ animationDelay: '80ms' }} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}><Users aria-hidden="true" className="h-6 w-6" />Facebook</a>
          <button className={`${item} ${copied ? 'bg-emerald-600' : 'bg-zinc-700'}`} style={{ animationDelay: '160ms' }} onClick={copy}>{copied ? <Check aria-hidden="true" className="h-6 w-6" /> : <Link2 aria-hidden="true" className="h-6 w-6" />}{copied ? 'Copied' : 'Copy link'}</button>
        </div>
      )}
      <p role="status" className="break-all text-sm">{msg}</p>
    </div>
  );
}
