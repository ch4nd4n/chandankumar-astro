/**
 * Shared post helpers for list views (home, archive).
 * Turns blog collection entries into the plain card data the Gond cards render.
 */
import type { CollectionEntry } from 'astro:content';

export const DOT_CLASSES = ['dot-terracotta', 'dot-ochre', 'dot-forest'] as const;

/** Plain-text version of Markdown, good enough for excerpts and word counts. */
export function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Cut at a word boundary and add an ellipsis when longer than `max`. */
export function truncateWords(text: string, max = 180): string {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

export interface PostCard {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  dotClass: (typeof DOT_CLASSES)[number];
  readingMinutes: number;
  date: string;
  formatted: string;
}

/** Card data for a list of posts. Dot colours cycle through the Gond pigments. */
export function toPostCards(posts: CollectionEntry<'blog'>[]): PostCard[] {
  return posts.map((post, i) => {
    const plain = stripMarkdown(post.body ?? '');
    const words = plain.split(' ').filter(Boolean).length;
    return {
      slug: post.slug,
      title: post.data.title,
      excerpt: (post.data.excerpt?.trim() || truncateWords(plain)).trim(),
      tags: post.data.tags,
      dotClass: DOT_CLASSES[i % DOT_CLASSES.length],
      readingMinutes: Math.max(1, Math.round(words / 220)),
      date: post.data.date,
      // Dates are YYYY-MM-DD (UTC midnight), so format in UTC.
      formatted: new Intl.DateTimeFormat('en-US', {
        year: 'numeric', month: 'long', day: '2-digit', timeZone: 'UTC',
      }).format(new Date(post.data.date)),
    };
  });
}
