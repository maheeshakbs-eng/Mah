import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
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
      <nav className="fixed bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-zinc-100 p-1.5 shadow-xl dark:bg-zinc-900">
        {pages.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-full px-3.5 py-2 ${isActive ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`}>{label}</NavLink>
        ))}
      </nav>
      )}
    </div>
  );
}
