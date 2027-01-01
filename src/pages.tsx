import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Engage from './Engage';
import { safeUrl, youtubeId } from './links';
import { art, categories, posts, Post } from './site';

const useTitle = (t: string) => useEffect(() => { document.title = `${t} | Maheesha Amarasinghe`; }, [t]);
const h1 = 'font-display text-5xl font-extrabold leading-none tracking-tight md:text-8xl';
const grid = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3';

function Tile({ post, wide, delay = 0 }: { post: Post; wide?: boolean; delay?: number }) {
  return (
    <Link to={`/story/${post.slug}`} style={{ animationDelay: `${delay}ms` }} className={`rise group relative flex flex-col justify-end overflow-hidden rounded-[28px] p-5 text-white shadow-lg ${wide ? 'min-h-[420px] sm:col-span-2 lg:col-span-3' : 'min-h-[300px]'}`}>
      <span style={{ background: post.art }} className="absolute inset-0 transition duration-700 group-hover:scale-110" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      {wide && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-semibold text-black">Latest</span>}
      <span className="relative text-sm">{post.category}, {post.date}</span>
      <h3 className={`relative font-display font-extrabold leading-tight ${wide ? 'text-4xl md:text-6xl' : 'text-2xl'}`}>{post.title}</h3>
      {wide && <p className="relative mt-2 line-clamp-2 max-w-xl">{post.text}</p>}
      <span className="relative mt-3 text-sm font-semibold">Read story →</span>
    </Link>
  );
}

export function Home() {
  useTitle('Home');
  const [count, setCount] = useState(10);
  const [latest, ...rest] = posts;
  const shown = rest.slice(0, count - 1);
  return (
    <>
      <section className="rise relative flex min-h-[82vh] items-end overflow-hidden rounded-[36px] p-6 text-white md:p-12">
        <div className="zoom absolute inset-0" style={{ background: 'url(/photos/smile.jpg) center 28%/cover' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        <div className="relative">
          <h1 className={h1}>Maheesha<br />Amarasinghe</h1>
          <p className="mt-3 max-w-md text-lg">Campus days, friends, trips and the moments worth keeping.</p>
          <div className="mt-5 flex gap-3">
            <a href="#latest" className="rounded-full bg-white px-5 py-3 font-semibold text-black">Latest stories</a>
            <Link to="/about" className="rounded-full border border-white px-5 py-3 font-semibold">About me</Link>
          </div>
        </div>
      </section>
      <nav aria-label="Categories" className="my-5 flex gap-2 overflow-x-auto">
        {categories.slice(1).map((c) => <Link key={c} to={`/events?category=${c}`} className="whitespace-nowrap rounded-full border border-current px-5 py-2.5 font-semibold">{c}</Link>)}
      </nav>
      <h2 id="latest" className="mb-4 mt-8 scroll-mt-4 font-display text-4xl font-extrabold">Latest stories</h2>
      {!latest && <p>No stories have been published yet.</p>}
      <div className={grid}>
        {latest && <Tile post={latest} wide />}
        {shown.map((p, i) => <Tile key={p.slug} post={p} delay={(i % 9) * 70} />)}
      </div>
      {count < posts.length && (
        <button onClick={() => setCount(count + 10)} className="mx-auto mt-8 block rounded-full bg-black px-8 py-3 font-semibold text-white dark:bg-white dark:text-black">Load more</button>
      )}
    </>
  );
}

export function Events() {
  useTitle('Events');
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') ?? 'All';
  return (
    <>
      <h1 className={h1}>Events</h1>
      <div className="flex gap-2 overflow-x-auto py-4">
        {categories.map((c) => (
          <button key={c} aria-pressed={c === cat} onClick={() => setParams(c === 'All' ? {} : { category: c })} className="whitespace-nowrap rounded-full bg-zinc-100 px-4 py-2 aria-pressed:bg-black aria-pressed:text-white dark:bg-zinc-900 dark:aria-pressed:bg-white dark:aria-pressed:text-black">{c}</button>
        ))}
      </div>
      {cat === 'Gallery' ? (
        <div className="columns-2 gap-3 md:columns-3">
          {posts.map((p, i) => <Link key={p.slug} to={`/story/${p.slug}`} style={{ background: p.art, height: 170 + (i % 3) * 60 }} className="mb-3 flex break-inside-avoid items-end rounded-3xl p-4 text-white">{p.place}</Link>)}
        </div>
      ) : (
        <div className={grid}>{posts.filter((p) => cat === 'All' || p.category === cat).map((p) => <Tile key={p.slug} post={p} />)}</div>
      )}
    </>
  );
}

export function Story() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  useTitle(post?.title ?? 'Story not found');
  if (!post) return <NotFound />;
  const extra = post as Post & { youtube?: string; images?: string[]; links?: string[][] };
  return (
    <article className="mx-auto max-w-2xl">
      <div style={{ background: post.art }} className="min-h-[320px] rounded-3xl" />
      <h1 className="mt-6 font-display text-4xl font-extrabold">{post.title}</h1>
      <p className="my-3">{post.place}, {post.date}</p>
      <p className="whitespace-pre-line text-lg">{post.text}</p>
      {youtubeId(extra.youtube ?? '') && <iframe title="YouTube video" allowFullScreen className="mt-5 aspect-video w-full rounded-3xl" src={`https://www.youtube-nocookie.com/embed/${youtubeId(extra.youtube!)}`} />}
      {extra.images?.map((src) => <img key={src} src={src} alt={post.title} loading="lazy" className="mt-3 w-full rounded-3xl" />)}
      <p className="mt-5 flex flex-wrap gap-4">{extra.links?.filter(([, u]) => u && safeUrl(u)).map(([name, u]) => <a key={name + u} href={u} target="_blank" rel="noopener noreferrer" className="underline">{name} ↗</a>)}</p>
      <Engage slug={post.slug} />
      <Link to="/events" className="mt-6 inline-block underline">All events</Link>
    </article>
  );
}

export function About() {
  useTitle('About');
  return (
    <>
      <h1 className={h1}>Hi, I’m Maheesha.</h1>
      <div role="img" aria-label="Maheesha on the beach" style={{ background: 'url(/photos/beach.jpg) center 25%/cover' }} className="my-5 min-h-[70vh] rounded-3xl" />
      <p>Sample bio: I collect campus days, friends’ birthdays and road trips, and write them down before I forget.</p>
    </>
  );
}

export function Contact() {
  useTitle('Contact');
  const field = 'mb-3 w-full rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-900';
  return (
    <div className="max-w-xl">
      <h1 className={h1}>Say hello</h1>
      <p className="my-4">Messages can’t be sent yet. This form starts working when the database is connected.</p>
      <fieldset disabled>
        <input aria-label="Name" placeholder="Name" className={field} />
        <input aria-label="Email" type="email" placeholder="Email" className={field} />
        <textarea aria-label="Message" placeholder="Message" rows={5} className={field} />
      </fieldset>
    </div>
  );
}

export function NotFound() {
  return <><h1 className={h1}>Page not found</h1><Link to="/" className="mt-6 inline-block underline">Go to the homepage</Link></>;
}
