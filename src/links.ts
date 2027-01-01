export const safeUrl = (s: string) => /^https:\/\/\S+$/i.test(s.trim()) ? s.trim() : '';
export const youtubeId = (s: string) => s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
