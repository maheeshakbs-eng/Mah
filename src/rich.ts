import DOMPurify from 'dompurify';

// Only simple formatting survives. Scripts, links, styles and event handlers are removed.
export const clean = (html: string) => DOMPurify.sanitize(html, { ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'h2', 'p', 'div', 'br', 'ul', 'ol', 'li', 'font'], ALLOWED_ATTR: ['color', 'size'] });

// Older posts are plain text, so keep their line breaks.
export const toHtml = (s: string) => /<(b|strong|i|em|u|h2|p|div|br|ul|ol|li|font)\b/i.test(s) ? clean(s) : s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');

export const toText = (s: string) => new DOMParser().parseFromString(toHtml(s).replace(/<(br|\/p|\/div|\/h2|\/li)[^>]*>/gi, ' $&'), 'text/html').body.textContent ?? '';

export const richClass = 'break-words text-lg [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6';
