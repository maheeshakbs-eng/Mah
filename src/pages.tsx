import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { safeUrl, youtubeId } from './links';
import { art, categories, posts, Post } from './site';

const useTitle = (t: string) => useEffect(() => { document.title = `${t} | Mahesha Amarasinghe`; }, [t]);
const h1 = 'font-display text-5xl font-extrabold leading-none tracking-tight md:text-8xl';
const grid = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3';

function Tile({ post }: { post: Post }) {
  return (
    <Link to={`/story/${post.slug}`} style={{ background: post.art }} className={`flex flex-col justify-end rounded-3xl p-5 text-white min-h-[250px] [text-shadow:0_1px_10px_#000c]`}>
      <span>{post.category}, {post.date}</span>
      <h2 className={`font-display font-extrabold leading-tight text-2xl`}>{post.title}</h2>
    </Link>
  );
}

export function Home() {
  useTitle('Home');
  return (
    <>
      <div style={{ background: `linear-gradient(transparent 60%,#000b),${art[0]}` }} className="flex min-h-[68vh] items-end rounded-[32px] p-5 text-white">
        <h1 className={h1}>Mahesha Amarasinghe</h1>
      </div>
      <p className="my-4">Campus days, friends, trips and the moments worth keeping. Stories shown here are samples.</p>
      <h2 className="mb-4 mt-10 font-display text-3xl font-extrabold">Latest stories</h2>
      <div className={grid}>{posts.map((p) => <Tile key={p.slug} post={p} />)}</div>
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
      <Link to="/events" className="mt-6 inline-block underline">All events</Link>
    </article>
  );
}

export function About() {
  useTitle('About');
  return (
    <>
      <h1 className={h1}>Hi, I’m Mahesha.</h1>
      <div role="img" aria-label="Mahesha on the beach" style={{ background: 'url(/photos/beach.jpg) center 25%/cover' }} className="my-5 min-h-[70vh] rounded-3xl" />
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
