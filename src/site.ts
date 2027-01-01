export const pages = [['/', 'Home'], ['/events', 'Events'], ['/about', 'About'], ['/contact', 'Contact']] as const;
export const categories = ['All', 'Campus', 'Birthdays', 'Travel', 'Memories', 'Gallery'];
export const art = [
  'linear-gradient(160deg,#ff9a62,#c2376b 55%,#2b1055)', 'linear-gradient(160deg,#5ee7df,#1e6f8f 55%,#06202b)',
  'linear-gradient(160deg,#f6d365,#d9480f 60%,#3b0d02)', 'linear-gradient(160deg,#a18cd1,#4a2c9d 60%,#110a2e)',
  'linear-gradient(160deg,#9be15d,#0f7b5f 60%,#032820)',
];
// Sample content. Supabase data replaces this in Stage 3.
art[0] = 'url(/photos/smile.jpg) center 30%/cover';
art[2] = 'url(/photos/beach.jpg) center 25%/cover';
art[4] = 'url(/photos/wide.jpg) center/cover';
export const posts = [
  ['campus-musical', 'A night at the campus musical', 'Campus', 'University grounds', '12 Dec 2026', 'We went for one song and stayed until the lights came up. Half of us lost our voices.'],
  ['surprise-birthday', 'Nimal’s surprise birthday', 'Birthdays', 'Kandy', '28 Nov 2026', 'Twenty minutes of hiding in a dark room, one very confused birthday boy and a cake that barely survived.'],
  ['ella-sunrise', 'Sunrise in Ella', 'Travel', 'Ella', '9 Oct 2026', 'A 4 a.m. start, a cold climb and a view that made everyone stop complaining.'],
  ['last-lecture', 'Last lecture of the semester', 'Memories', 'Faculty hall', '30 Sep 2026', 'Nobody wanted to leave first, so we took far too many group photos.'],
  ['beach-day', 'Beach day with the batch', 'Travel', 'Mirissa', '17 Aug 2026', 'Sunburn, king coconuts and a cricket match with rules we made up as we went.'],
].map(([slug, title, category, place, date, text], i) => ({ slug, title, category, place, date, text, art: art[i] }));
export type Post = (typeof posts)[number];
export const settings = { about: '', photo: '/photos/smile.jpg', youtube: '', facebook: '', instagram: '', featured: '' };
