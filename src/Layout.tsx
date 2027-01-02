import { CalendarDays, House, Mail, UserRound } from 'lucide-react';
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
        <button onClick={toggle} className="rounded-full bg-zinc-100 px-4 py-2 dark:bg-zinc-900">{dark ? 'Light' : 'Dark'}</button>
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
