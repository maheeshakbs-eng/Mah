import { createClient } from '@supabase/supabase-js';
import { toText } from './rich';
import { art, categories, posts, settings } from './site';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;

// Replaces the sample posts with published posts from the database.
export async function loadPosts() {
  if (!supabase) return;
  const s = (await supabase.from('site_settings').select('*').maybeSingle()).data;
  if (s) Object.assign(settings, { about: s.about, photo: s.photo_url || settings.photo, youtube: s.youtube_url, facebook: s.facebook_url, instagram: s.instagram_url, featured: s.featured_slug });
  const cats = await supabase.from('categories').select('name').order('name');
  if (cats.data) categories.splice(0, categories.length, 'All', ...cats.data.map((c) => c.name), 'Gallery');
  const { data, error } = await supabase.from('posts')
    .select('slug,title,summary,content,location,cover_url,published_at,youtube_url,facebook_url,instagram_url,tiktok_url,other_links,post_images(url),categories(name)')
    .eq('published', true).order('published_at', { ascending: false });
  if (error) { console.error(error.message); return; }
  posts.splice(0, posts.length, ...data.map((p: any) => ({
    slug: p.slug, title: p.title, text: toText(p.content), html: p.content, summary: p.summary ?? '', place: p.location ?? '',
    youtube: p.youtube_url ?? '', images: p.post_images.map((i: any) => i.url),
    links: [['YouTube', p.youtube_url], ['Facebook', p.facebook_url], ['Instagram', p.instagram_url], ['TikTok', p.tiktok_url], ...p.other_links.map((u: string) => ['Link', u])],
    category: p.categories?.name ?? 'Other',
    date: p.published_at ? new Date(p.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '',
    art: p.cover_url ? `url(${JSON.stringify(p.cover_url)}) center/cover` : art[1],
  })));
}
