import { act, fireEvent, render } from '@testing-library/react';
import { strToU8, zipSync } from 'fflate';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  usePathname: () => '/you/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@companion.spotify.com/wasm', () => ({
  default: vi.fn(async () => Promise.reject(new Error('no wasm in jsdom'))),
  analyze_export: vi.fn(() => {
    throw new Error('no wasm');
  }),
}));

import YouUpload from '../routes/you/YouUpload';
import YouResults from '../routes/you/YouResults';
import HowItWorks from '../routes/you/HowItWorks';
import { clearResult, saveResult } from '@/lib/spotify/result-store';
import { stats } from './wrapped-story.test';

const flush = async () => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 10));
};

const makeZip = (entries: Record<string, string>): File => {
  const zipped = zipSync(
    Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, strToU8(v)]))
  );
  return new File([zipped.buffer as ArrayBuffer], 'export.zip', {
    type: 'application/zip',
  });
};

const GOOD_ZIP = makeZip({
  'MyData/streaming_history.json': JSON.stringify([
    {
      endTime: '2024-05-01 10:00',
      artistName: 'A',
      trackName: 'T',
      msPlayed: 30000,
    },
    {
      endTime: '2024-05-02 11:00',
      artistName: 'B',
      trackName: 'U',
      msPlayed: 20000,
    },
  ]),
  'readme.txt': 'not a history file',
});

beforeEach(() => {
  localStorage.clear();
  clearResult();
  push.mockClear();
  replace.mockClear();
});

describe('YouUpload', () => {
  it('rejects non-zip files', async () => {
    const { container } = render(<YouUpload />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const bad = new File(['x'], 'notes.txt', { type: 'text/plain' });
    await act(async () => {
      fireEvent.change(input, { target: { files: [bad] } });
      await flush();
    });
    expect(container.textContent).toContain('.zip');
  });

  it('rejects oversized files', async () => {
    const { container } = render(<YouUpload />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const big = new File(['x'], 'big.zip', { type: 'application/zip' });
    Object.defineProperty(big, 'size', { value: 201 * 1024 * 1024 });
    await act(async () => {
      fireEvent.change(input, { target: { files: [big] } });
      await flush();
    });
    expect(container.textContent).toContain('too large');
  });

  it('reports zips without streaming history', async () => {
    const { container } = render(<YouUpload />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const emptyZip = makeZip({ 'foo.txt': 'nothing' });
    await act(async () => {
      fireEvent.change(input, { target: { files: [emptyZip] } });
      await flush();
    });
    expect(container.textContent).toMatch(
      /no streaming history|Could not read/i
    );
  });

  it('parses a valid export and navigates to results', async () => {
    const { container } = render(<YouUpload />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(input, { target: { files: [GOOD_ZIP] } });
      await flush();
    });
    expect(push).toHaveBeenCalledWith('/you/results/');
  });

  it('handles drop events and drag state', async () => {
    const { container } = render(<YouUpload />);
    const zone = container.querySelector('button')!;
    fireEvent.dragOver(zone, { preventDefault: () => {} });
    fireEvent.dragLeave(zone);
    await act(async () => {
      fireEvent.drop(zone, { dataTransfer: { files: [GOOD_ZIP] } });
      await flush();
    });
    expect(push).toHaveBeenCalledWith('/you/results/');
  });

  it('handles corrupt zip bytes gracefully', async () => {
    const { container } = render(<YouUpload />);
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const corrupt = new File(
      [new Uint8Array([1, 2, 3, 4]).buffer as ArrayBuffer],
      'bad.zip',
      {
        type: 'application/zip',
      }
    );
    await act(async () => {
      fireEvent.change(input, { target: { files: [corrupt] } });
      await flush();
    });
    expect(container.textContent).toMatch(/Could not read/i);
  });

  it('browse button click delegates to input', () => {
    const { container } = render(<YouUpload />);
    const zone = container.querySelector('button')!;
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {});
    fireEvent.click(zone);
    expect(clickSpy).toHaveBeenCalled();
  });
});

describe('YouResults', () => {
  it('redirects when no stored result', async () => {
    await act(async () => {
      render(<YouResults />);
      await flush();
    });
    expect(replace).toHaveBeenCalledWith('/you/');
  });

  it('renders stored result and resets', async () => {
    saveResult({ stats, fileCount: 3, fileName: 'export.zip' });
    const { container } = render(<YouResults />);
    await act(async () => {
      await flush();
    });
    expect(container.textContent?.length).toBeGreaterThan(10);
    const resetBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.match(/reset|again|new/i)
    );
    if (resetBtn) {
      fireEvent.click(resetBtn);
      expect(push).toHaveBeenCalledWith('/you/');
    }
  });
});

describe('HowItWorks', () => {
  it('renders', () => {
    const { container } = render(<HowItWorks />);
    expect(container.innerHTML.length).toBeGreaterThan(0);
    for (const b of Array.from(container.querySelectorAll('button')))
      fireEvent.click(b);
  });
});
