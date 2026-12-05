import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage, { metadata as homeMeta } from '../(site)/page';
import { metadata as youMeta } from '../(site)/you/page';
import { metadata as resultsMeta } from '../(site)/you/results/page';
import MePage, { metadata as meMeta } from '../(site)/me/page';
import BlogPage, { metadata as blogMeta } from '../(site)/blog/page';
import PostPage from '../(site)/blog/[slug]/page';

describe('pages', () => {
  it('home page renders hero, features and CTA', () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain('companion.spotify.com');
    expect(html).toContain('Upload once, analyze forever');
    expect(html).toContain('Everything stays in your browser');
  });

  it('home metadata has the default title', () => {
    expect(homeMeta.title).toBe('companion.spotify.com');
  });

  it('you page exposes upload metadata', () => {
    // Client component (useRouter) — metadata only, no render.
    expect(youMeta.title).toBe('Your Wrapped');
  });

  it('results page is noindex', () => {
    expect(resultsMeta.robots).toEqual({ index: false });
  });

  it('me page renders the placeholder', () => {
    const html = renderToStaticMarkup(<MePage />);
    expect(html).toContain('My Wrapped');
    expect(html).toContain('Coming soon');
    expect(meMeta.title).toBe('My Wrapped');
  });

  it('blog index lists posts', () => {
    const html = renderToStaticMarkup(<BlogPage />);
    expect(html).toContain('How it works');
    expect(html).toContain('/blog/spotify-wrapped');
    expect(blogMeta.title).toContain('Blog');
  });

  it('blog post page renders markdown content', async () => {
    const page = await PostPage({
      params: Promise.resolve({ slug: 'spotify-wrapped' }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain('Spotify Wrapped in Rust');
    expect(html).toContain('<h2');
  });
});
