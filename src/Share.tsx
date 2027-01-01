import { useState } from 'react';

const btn = 'rounded-full px-5 py-2.5 font-semibold text-white';

export default function Share({ title }: { title: string }) {
  const [msg, setMsg] = useState('');
  const url = window.location.href;
  async function copy() {
    try { await navigator.clipboard.writeText(url); setMsg('Link copied ✓'); } catch { setMsg(url); }
  }
  return (
    <div className="mt-6">
      <p className="mb-2 font-semibold">Share this story</p>
      <div className="flex flex-wrap gap-2">
        <a className={`${btn} bg-green-700`} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}>WhatsApp</a>
        <a className={`${btn} bg-blue-700`} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}>Facebook</a>
        <button className={`${btn} bg-zinc-700`} onClick={copy}>Copy link</button>
      </div>
      <p role="status" className="mt-2 break-all text-sm">{msg}</p>
    </div>
  );
}
