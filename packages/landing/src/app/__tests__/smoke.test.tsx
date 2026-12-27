import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

async function renderPage(
  page: unknown,
  props: Record<string, unknown>
): Promise<string> {
  const result = await (page as (p: unknown) => unknown)(props);
  return renderToStaticMarkup(result as ReactElement);
}

describe('(site)/blog/[slug] page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/blog/[slug]/page');
    const params =
      typeof mod.generateStaticParams === 'function'
        ? await mod.generateStaticParams()
        : [{}];
    const first = params[0] ?? {};
    const props = {
      params: Promise.resolve(first),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
  it('generates metadata', async () => {
    const mod = await import('../(site)/blog/[slug]/page');
    const params = await mod.generateStaticParams();
    const meta = await mod.generateMetadata({
      params: Promise.resolve(params[0] ?? {}),
    });
    expect(meta).toBeTruthy();
  });
});

describe('(site)/blog page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/blog/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('(site)/downloads page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/downloads/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('(site)/me page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/me/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('(site) page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('(site)/you page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/you/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('(site)/you/results page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../(site)/you/results/page');
    const props = {
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});
