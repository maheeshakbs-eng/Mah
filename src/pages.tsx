import { CalendarDays, Clock, GraduationCap, MapPin, Mic, Music, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { richClass, toHtml } from './rich';
import Share from './Share';
import Slider from './Slider';
import Counts from './Counts';
import Engage from './Engage';
import { safeUrl, youtubeId } from './links';
import { Social } from './Contact';
import { settings, art, categories, posts, Post } from './site';

const useTitle = (t: string) => useEffect(() => { document.title = `${t} | Maheesha Amarasinghe`; }, [t]);
const h1 = 'font-display text-5xl font-extrabold leading-none tracking-tight md:text-8xl';
const grid = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3';

function Tile({ post, wide, delay = 0 }: { post: Post; wide?: boolean; delay?: number }) {
  return (
    <Link to={`/story/${post.slug}`} style={{ animationDelay: `${delay}ms` }} className={`rise group relative flex flex-col justify-end overflow-hidden rounded-[28px] p-5 text-white shadow-lg ${wide ? 'min-h-[420px] sm:col-span-2 lg:col-span-3' : 'min-h-[300px]'}`}>
      <span style={{ background: post.art }} className="absolute inset-0 transition duration-700 group-hover:scale-110" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      {wide && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-semibold text-black">{post.slug === settings.featured ? 'Featured' : 'Latest'}</span>}
      <Counts slug={post.slug} />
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
  const latest = posts.find((x) => x.slug === settings.featured) ?? posts[0];
  const rest = posts.filter((x) => x !== latest);
  const shown = rest.slice(0, count - 1);
  return (
    <>
      <section className="rise relative flex min-h-[82vh] items-end overflow-hidden rounded-[36px] p-6 text-white md:p-12">
        <Slider />
        <div className="relative">
          <div className="mb-4 h-32 w-32 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-orange-400 p-1 shadow-2xl md:h-44 md:w-44">
            <img src={settings.photo} alt="Maheesha Amarasinghe" className="h-full w-full rounded-full border-4 border-white object-cover object-[center_30%]" />
          </div>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-none tracking-tight [-webkit-text-stroke:1px_white] [text-shadow:0_4px_20px_#000c] sm:text-6xl md:text-8xl">Maheesha<br />Amarasinghe</h1>
          <p lang="si" className="mt-3 max-w-md text-lg">ගී හඬක්, කැම්පස් මතක සහ හිතට දැනෙන මොහොතවල්. මගේ කතාවේ පිටු පෙරළන්න ඔබටත් ආරාධනා!</p>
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
  // Same category first, then the newest of the rest.
  const related = [...posts.filter((x) => x.slug !== post.slug)].sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category)).slice(0, 3);
  const extra = post as Post & { summary?: string; html?: string; youtube?: string; images?: string[]; links?: string[][] };
  return (
    <article className="mx-auto max-w-2xl">
      <header className="rise relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[36px] p-6 text-white shadow-xl">
        <span className="absolute inset-0" style={{ background: post.art }} />
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <span className="relative self-start rounded-full bg-pink-600 px-4 py-1 text-sm font-semibold">{post.category}</span>
        <h1 className="relative mt-3 break-words font-display text-4xl font-extrabold md:text-5xl">{post.title}</h1>
      </header>
      <div className="my-4 flex flex-wrap gap-2 text-sm font-semibold">
        {post.date && <span className="rounded-full bg-zinc-100 px-4 py-2 dark:bg-zinc-900"><CalendarDays aria-hidden="true" className="inline h-4 w-4" /> {post.date}</span>}
        {post.place && <span className="rounded-full bg-zinc-100 px-4 py-2 dark:bg-zinc-900"><MapPin aria-hidden="true" className="inline h-4 w-4" /> {post.place}</span>}
        <span className="rounded-full bg-zinc-100 px-4 py-2 dark:bg-zinc-900"><Clock aria-hidden="true" className="inline h-4 w-4" /> {Math.max(1, Math.round(post.text.split(/\s+/).length / 200))} min read</span>
      </div>
      {extra.summary && <p className="my-5 rounded-3xl border-l-4 border-pink-500 bg-pink-500/10 p-5 text-xl font-semibold">{extra.summary}</p>}
      <div className="rounded-[32px] border border-zinc-200 p-5 leading-loose shadow-sm first-letter:text-pink-600 dark:border-zinc-800 md:p-8">
        <div className={`${richClass} [&>*]:mb-3`} dangerouslySetInnerHTML={{ __html: toHtml(extra.html ?? post.text) }} />
      </div>
      {youtubeId(extra.youtube ?? '') && <iframe title="YouTube video" allowFullScreen className="mt-5 aspect-video w-full rounded-3xl" src={`https://www.youtube-nocookie.com/embed/${youtubeId(extra.youtube!)}`} />}
      {extra.images?.map((src) => <img key={src} src={src} alt={post.title} loading="lazy" className="mt-3 w-full rounded-3xl" />)}
      <p className="mt-5 flex flex-wrap gap-4">{extra.links?.filter(([, u]) => u && safeUrl(u)).map(([name, u]) => <a key={name + u} href={u} target="_blank" rel="noopener noreferrer" className="underline">{name} ↗</a>)}</p>
      <Share key={`share-${post.slug}`} title={post.title} />
      <Engage key={post.slug} slug={post.slug} />
      {related.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 font-display text-2xl font-extrabold">More stories</h2>
          <div className="grid gap-3">{related.map((p) => <Tile key={p.slug} post={p} />)}</div>
        </>
      )}
      <Link to="/events" className="mt-6 inline-block underline">All events</Link>
    </article>
  );
}

const bio = [
  'මම කැලණිය විශ්වවිද්‍යාලයේ මහජන සම්බන්ධතා හා මාධ්‍ය කළමනාකරණය පිළිබඳ උපාධිය හදාරන උපාධි අපේක්ෂිකාවක් වෙමි.',
  'සංගීතය සහ ගායනය කෙරෙහි මා තුළ විශේෂ ආශාවක් පවතී. සිංහල ගීත ගායනා කිරීමටත්, මා විසින් ගායනා කරන ගීත ආවරණ (Song Covers) මගේ YouTube නාලිකාව හරහා අන් අය සමඟ බෙදාගැනීමටත් මම කැමැත්තෙමි.',
  'සමාජ මාධ්‍ය ද මගේ නිර්මාණශීලී ගමනේ වැදගත් කොටසකි. Facebook, Instagram සහ YouTube වැනි සමාජ මාධ්‍ය වේදිකා භාවිත කරමින් මගේ අදහස් ප්‍රකාශ කිරීමටත්, රුචිකත්වයන් බෙදාගැනීමටත්, අනෙකුත් පුද්ගලයන් සමඟ සම්බන්ධතා ගොඩනඟා ගැනීමටත් මම කටයුතු කරමි.',
  'මෙම බ්ලොග් අඩවිය හරහා මගේ සංගීතමය රුචිකත්වයන්, නිර්මාණශීලී අත්දැකීම්, පෞද්ගලික අදහස් සහ මා දිරිමත් කරන දේවල් පිළිබඳව ඔබ සමඟ බෙදාගැනීමට බලාපොරොත්තු වෙමි.',
];
const interests = [[GraduationCap, 'කැලණිය විශ්වවිද්‍යාලය'], [Mic, 'සිංහල ගීත ගායනය'], [Music, 'Song Covers'], [Smartphone, 'නිර්මාණශීලී අන්තර්ගත']] as const;

export function About() {
  useTitle('About');
  return (
    <div lang="si" className="grid gap-6 md:grid-cols-2 md:items-start">
      <img src={settings.photo} alt="මහීෂා අමරසිංහ" className="rise aspect-[4/5] w-full rounded-[36px] object-cover object-[center_30%] shadow-xl md:sticky md:top-4" />
      <div className="rise space-y-4">
        <h1 className="text-4xl font-bold md:text-5xl">ආයුබෝවන්!<br />මම මහීෂා අමරසිංහ.</h1>
        <ul className="grid grid-cols-2 gap-2">
          {interests.map(([Icon, label]) => <li key={label} className="rounded-3xl bg-zinc-100 p-4 dark:bg-zinc-900"><Icon aria-hidden="true" className="mb-2 h-6 w-6 text-pink-600" />{label}</li>)}
        </ul>
        {(settings.about ? settings.about.split(/\n\s*\n/) : bio).map((t) => <p key={t} className="text-lg">{t}</p>)}
        <Social />
        <Link to="/events" className="inline-block rounded-full bg-black px-6 py-3 font-semibold text-white dark:bg-white dark:text-black">මගේ කතා බලන්න →</Link>
      </div>
    </div>
  );
}

export function NotFound() {
  return <><h1 className={h1}>Page not found</h1><Link to="/" className="mt-6 inline-block underline">Go to the homepage</Link></>;
}
