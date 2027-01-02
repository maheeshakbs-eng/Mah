import { CalendarDays, House, Mail, Moon, Sun, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Social } from './Contact';
import { pages } from './site';

export default function Layout() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    try { localStorage.setItem('theme', dark ? 'light' : 'dark'); } catch { /* storage blocked */ }
    setDark(!dark);
  };
  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-4">
      <header className="mb-4 flex items-center justify-between font-semibold">
        <span>Maheesha Amarasinghe</span>
        <button onClick={toggle} role="switch" aria-checked={dark} aria-label="Dark mode" className={`relative h-10 w-[76px] shrink-0 overflow-hidden rounded-full shadow-inner transition-colors duration-500 ${dark ? 'bg-gradient-to-r from-indigo-950 to-purple-800' : 'bg-gradient-to-r from-sky-300 to-amber-200'}`}>
          {[[12, 10], [22, 24], [32, 13]].map(([x, y]) => <span key={x} style={{ left: x, top: y }} className={`absolute h-1 w-1 rounded-full bg-white transition duration-500 ${dark ? 'scale-100 opacity-100 motion-safe:animate-pulse' : 'scale-0 opacity-0'}`} />)}
          <span className={`absolute left-1 top-1 flex h-8 w-8 items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ${dark ? 'translate-x-9 rotate-[360deg] bg-slate-100 text-indigo-900' : 'bg-white text-amber-500'}`}>
            {dark ? <Moon aria-hidden="true" className="h-5 w-5" /> : <Sun aria-hidden="true" className="h-5 w-5" />}
          </span>
        </button>
      </header>
      <main><Outlet /></main>
      {!pathname.startsWith('/admin') && (
        <footer className="mt-16 space-y-4 border-t border-zinc-300 pt-8 text-center dark:border-zinc-800">
          <p className="font-display text-2xl font-extrabold">Maheesha Amarasinghe</p>
          <p lang="si">සංගීතය, මතක සහ හිතට දැනෙන මොහොතවල්</p>
          {pathname !== '/about' && pathname !== '/contact' && <Social />}
          <p className="text-sm">© {new Date().getFullYear()} Maheesha Amarasinghe</p>
        </footer>
      )}
      {!pathname.startsWith('/admin') && (
      <nav className="fixed bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-[32px] bg-zinc-100 p-1.5 shadow-xl dark:bg-zinc-900">
        {pages.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `min-w-[72px] rounded-3xl px-3 py-1.5 text-center text-xs font-semibold ${isActive ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`}><span aria-hidden="true" className="block text-xl">{{ Home: <House className="mx-auto h-5 w-5" />, Events: <CalendarDays className="mx-auto h-5 w-5" />, About: <UserRound className="mx-auto h-5 w-5" />, Contact: <Mail className="mx-auto h-5 w-5" /> }[label]}</span>{label}</NavLink>
        ))}
      </nav>
      )}
    </div>
  );
}
