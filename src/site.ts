import { useEffect, useState } from 'react';
import { settings } from './site';

export default function Slider() {
  const slides = [...new Set([settings.photo, '/photos/beach.jpg', '/photos/wide.jpg'])];
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [startX, setStartX] = useState(0);
  const go = (n: number) => setAt((n + slides.length) % slides.length);

  // The timer restarts whenever the slide changes, so a manual change gets the full time.
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(at + 1), 4500);
    return () => window.clearTimeout(t);
  }, [at, paused]);

  return (
    <>
      <div className="absolute inset-0" onTouchStart={(e) => setStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1)); }}>
        {slides.map((src, i) => (
          <div key={src} className={`absolute inset-0 bg-cover transition duration-1000 ${i === at ? 'scale-100 opacity-100' : 'scale-110 opacity-0'}`} style={{ backgroundImage: `url(${JSON.stringify(src)})`, backgroundPosition: 'center 28%' }} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
      </div>
      <div className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-black/40 px-3 py-2">
        {slides.map((src, i) => <button key={src} aria-label={`Photo ${i + 1}`} aria-current={i === at} onClick={() => go(i)} className={`h-2.5 rounded-full bg-white transition-all ${i === at ? 'w-7' : 'w-2.5 opacity-60'}`} />)}
        <button aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)} className="ml-1 text-sm text-white">{paused ? '▶' : '❚❚'}</button>
      </div>
    </>
  );
}
