import { FormEvent, useState } from 'react';
import { supabase } from './db';

type Cat = { id: string; name: string };

// These characters would break category links; All and Gallery are built-in views.
const problem = (name: string) =>
  !name || name.length > 40 || /[&#?%]/.test(name) || ['all', 'gallery'].includes(name.toLowerCase())
    ? 'Use 1–40 characters, without & # ? %, and not “All” or “Gallery”.' : '';

export default function Categories({ cats, onChange }: { cats: Cat[]; onChange: () => unknown }) {
  const [msg, setMsg] = useState('');

  async function done(error: { message: string } | null) {
    setMsg(error?.message ?? 'Saved ✓');
    if (!error) await onChange();
  }

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, name = String(new FormData(form).get('name')).trim();
    if (problem(name)) return setMsg(problem(name));
    const { error } = await supabase!.from('categories').insert({ name });
    if (!error) form.reset();
    await done(error);
  }

  async function rename(c: Cat) {
    const name = window.prompt('New name', c.name)?.trim();
    if (name === undefined || name === c.name) return;
    if (problem(name)) return setMsg(problem(name));
    await done((await supabase!.from('categories').update({ name }).eq('id', c.id)).error);
  }

  async function remove(c: Cat) {
    if (!window.confirm(`Delete “${c.name}”? Its posts stay, with no category.`)) return;
    await done((await supabase!.from('categories').delete().eq('id', c.id)).error);
  }

  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-extrabold">Categories</h2>
      <form onSubmit={add} className="flex gap-2">
        <input name="name" required maxLength={40} placeholder="New category" aria-label="New category" className="min-w-0 flex-1 rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900" />
        <button className="rounded-full bg-black px-5 font-semibold text-white dark:bg-white dark:text-black">Add</button>
      </form>
      {msg && <p role="status">{msg}</p>}
      {cats.map((c) => (
        <div key={c.id} className="flex justify-between gap-3 rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900">
          <span>{c.name}</span>
          <span className="flex gap-3"><button onClick={() => rename(c)}>Rename</button><button className="text-red-600" onClick={() => remove(c)}>Delete</button></span>
        </div>
      ))}
    </section>
  );
}
