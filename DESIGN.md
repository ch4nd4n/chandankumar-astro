# DESIGN.md

Design system for chandankumar.com. Two visual systems live side by side:

- **Site (warm paper)**: the chrome (`Nav`, `Footer`, `BaseLayout`) and the
  non-content pages. Tokens live in `src/styles/global.css`.
- **Gond**: the content pages (home, blog archive, post, about). Pardhan Gond
  tribal-art palette and type, shared through `src/styles/gond.css`.

Mixing them is deliberate: the chrome stays neutral, the content carries the
art. New content pages use Gond; new chrome uses the site tokens.

## Tokens

### Gond (`.gond` root class, `src/styles/gond.css`)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--g-canvas` | `#F7F2E7` | `#221F1C` | card and tag fill, inset panels |
| `--g-surface` | `#EFE7D6` | `#2B2722` | card surface |
| `--g-ink` | `#1B1917` | `#EFE7D6` | outlines, rules, shadows |
| `--g-text` | `#1B1917` | `#EFE7D6` | body text |
| `--g-muted` | `#5C554E` | `#B5ADA2` | metadata |
| `--g-terracotta` | `#A83A24` | `#EF6B45` | text accent, focus ring, link colour |
| `--g-ochre` | `#E09F24` | `#E09F24` | pigment dot, code header label |
| `--g-forest` | `#2D6A4F` | `#74C69D` | pigment dot, section links |
| `--g-code` | `#1B1917` | `#14120F` | code window body |
| `--g-code-bar` | `#262320` | `#1B1917` | code window header |
| `--g-code-line` | `#3A3531` | `#3A3531` | code window header rule |

Type: `--font-display` Fraunces (headings, titles), `--font-mono` Inconsolata
(meta, tags, labels, buttons), `--font-body` Work Sans (prose).

Dark mode is driven by `[data-theme="dark"]` on `<html>`, set by `Nav` and an
inline script in `BaseLayout`.

### Site (`src/styles/global.css`)

Warm paper palette (`--bg-main`, `--bg-surface`, `--text-primary`,
`--text-muted`, `--border`, `--accent`), Inter via `@fontsource-variable/inter`,
a Major Third type scale (`--text-xs` … `--text-3xl`), 4px spacing scale
(`--space-1` … `--space-32`), zero radii.

## Components

### Reusable

| Piece | Where | Notes |
|---|---|---|
| Gond primitives | `src/styles/gond.css` | `.gond .meta`, `.pigment-dot` + `.dot-*`, `.section-head`, `.card`, `.post-card`, `.post-title`, `.post-excerpt`, `.tag-row` / `.tag`, `.gond-divider`, `.filter-banner`, `.sr-only`. Everything is scoped under `.gond`. |
| `GondPostCard` | `src/components/GondPostCard.astro` | One post as a card. Props: `card`, `headingTag` (`h2` default, `h3` where the page already has an `h2`). |
| Post card data | `src/lib/posts.ts` | `toPostCards()` (excerpt fallback, reading time, UTC date, pigment cycle), `stripMarkdown`, `truncateWords`. |
| `BaseLayout` | `src/layouts/BaseLayout.astro` | `title`, `description`, `noindex`, and a `head` slot for page-level `<link>`s such as the Google Fonts stylesheet. |
| `PostLayout` | `src/layouts/PostLayout.astro` | Post shell: breadcrumb, meta, title, tags, framed cover, sticky TOC, article card, copy buttons, comments card. |

### Page-level (not shared yet)

- `index.astro`: framed hero SVG, latest three `GondPostCard`s, sr-only `h1`.
- `blog/index.astro`: all posts, client-side `?tag=` filter (`#post-list`,
  `#filter-banner`).
- `about.astro`: numbered sections and a social list (`.social-list` /
  `.social-row`).

### Candidates for removal

- `src/components/PostList.astro` and `src/components/PostRow.astro`: no page
  imports them since the Gond card move. Delete unless something else needs them.
- `Icon` is still used by `Nav` and `about`; keep it.

### Comments

`src/components/comments/*` (React island, `client:load`). Its own styles are
in `comments.css`. The post layout wraps it in `.comments-card`.

## Rules

- **Contrast**: body text at least 4.5:1, large text 3:1. Checked with the
  impeccable detector against live pages. Light `--text-muted` is `#6B645C`
  and accent is `#C42222` for this reason.
- **Text size**: no functional text below 11px. Hero captions hide below 600px
  rather than scaling down.
- **Headings**: one `h1` per page, no skipped levels. Home has a sr-only `h1`.
- **Kickers**: no tiny uppercase label directly above a heading. Put metadata
  after the title, or inside the title block if it must sit above.
- **Focus**: `:focus-visible` gets a 2px terracotta outline. Never remove
  outlines without a replacement.
- **Links and buttons**: navigation is `<a>`, actions are `<button>`. Icon-only
  links need `aria-label`. Tappable controls set `touch-action: manipulation`.
- **Transitions**: list properties explicitly. Never `transition: all`.
- **Dates**: stored as `YYYY-MM-DD`, parsed as UTC midnight, and formatted with
  `timeZone: 'UTC'` so readers don't see the previous day.
- **Titles**: `text-wrap: balance` on headings and titles.
- **Long text**: `overflow-wrap: anywhere` on titles that could hold unbroken
  strings.
- **Images**: explicit `width` and `height`, `fetchpriority="high"` for the
  above-the-fold cover.
- **Covers**: SVG, 880×230, Gond palette, no text, under `public/covers/`.
  Each post opts in with `cover: /covers/<slug>.svg` in frontmatter. Validate
  each file as XML before committing it.

## Known deviations (reviewed, kept)

- The cream page background (`#F4EFE6` / `#F7F2E7`) is the khadi-paper colour
  that Gond is built on. The detector flags it as a generic AI surface; that
  flag doesn't apply here.
- Hard offset shadows on the cover frame, cards, and code windows are the Gond
  style. They aren't blur shadows.
- Code blocks use Shiki's light theme with a dark header bar, not a fully dark
  window like the reference. A dark body would need a Shiki theme change for the
  whole site.
- The `bounce-easing` advisory comes from the Astro dev toolbar, not from site
  code.
- The skipped-heading warning on post pages comes from the post's own Markdown,
  which can jump from `h1` straight to `h3`.
