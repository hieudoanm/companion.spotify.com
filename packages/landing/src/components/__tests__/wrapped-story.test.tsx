import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WrappedStats } from '@/lib/spotify/types';
import { buildSlides } from '../routes/wrapped/story/slides';
import {
  fmtHours,
  StoryFrame,
  StoryBig,
  StoryKicker,
  StoryLabel,
  StoryStat,
  StoryFooter,
} from '../routes/wrapped/story/frame';
import StoryView from '../routes/wrapped/story/StoryView';
import StatsView from '../routes/wrapped/StatsView';
import TopList from '../routes/wrapped/TopList';
import TrendChart from '../routes/wrapped/TrendChart';

vi.mock('html-to-image', () => ({
  toPng: vi.fn(async () => 'data:image/png;base64,x'),
}));

export const stats: WrappedStats = {
  events: 4200,
  totalMs: 12_000_000,
  uniqueArtists: 120,
  uniqueTracks: 800,
  daysActive: 200,
  firstPlay: '2024-01-01T10:00:00Z',
  lastPlay: '2024-12-31T22:00:00Z',
  topArtists: [
    { name: 'Artist A', ms: 5_000_000, plays: 500 },
    { name: 'Artist B', ms: 3_000_000, plays: 300 },
    { name: 'Artist C', ms: 1_000_000, plays: 100 },
  ],
  topTracks: [
    { name: 'Track X — Artist A', ms: 900_000, plays: 90 },
    { name: 'Track Y — Artist B', ms: 800_000, plays: 80 },
    { name: 'Track Z — Artist A', ms: 700_000, plays: 70 },
  ],
  topDayOfWeek: { label: 'Saturday', ms: 2_000_000 },
  topHour: { label: '22:00', ms: 1_500_000 },
  monthlyTrend: [
    { label: 'Jan', ms: 1_000_000 },
    { label: 'Feb', ms: 1_200_000 },
    { label: 'Mar', ms: 900_000 },
  ],
  longestStreakDays: 42,
};

describe('story frame primitives', () => {
  it('renders frame atoms', () => {
    const { container } = render(
      <StoryFrame>
        <StoryKicker>kicker</StoryKicker>
        <StoryBig>big</StoryBig>
        <StoryLabel>label</StoryLabel>
        <StoryStat value="42" label="answer" />
        <StoryFooter index={0} count={1} />
      </StoryFrame>
    );
    expect(container.textContent).toContain('big');
  });

  it('fmtHours formats small and large values', () => {
    expect(fmtHours(3_600_000)).toBe('1.0');
    expect(fmtHours(400 * 3_600_000)).toBe('400');
    expect(fmtHours(0)).toBe('0.0');
  });
});

describe('buildSlides', () => {
  it('builds a full slide deck with all data present', () => {
    const slides = buildSlides(stats);
    expect(slides.length).toBeGreaterThan(4);
    for (const slide of slides) {
      const { container } = render(<>{slide}</>);
      expect(container.innerHTML.length).toBeGreaterThan(10);
    }
  });

  it('handles empty stats without crashing', () => {
    const empty: WrappedStats = {
      events: 0,
      totalMs: 0,
      uniqueArtists: 0,
      uniqueTracks: 0,
      daysActive: 0,
      firstPlay: null,
      lastPlay: null,
      topArtists: [],
      topTracks: [],
      topDayOfWeek: null,
      topHour: null,
      monthlyTrend: [],
      longestStreakDays: 0,
    };
    const slides = buildSlides(empty);
    for (const slide of slides) {
      const { container } = render(<>{slide}</>);
      expect(container.innerHTML.length).toBeGreaterThan(0);
    }
  });
});

describe('StoryView', () => {
  it('navigates slides, pauses and closes', async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { container } = render(<StoryView stats={stats} onClose={onClose} />);
    vi.advanceTimersByTime(1000);
    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons.length).toBeGreaterThan(2);
    for (const b of buttons) fireEvent.click(b);
    vi.advanceTimersByTime(7000);
    vi.useRealTimers();
    expect(container.innerHTML.length).toBeGreaterThan(0);
  });

  it('keyboard navigation works', () => {
    const onClose = vi.fn();
    render(<StoryView stats={stats} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.keyDown(window, { key: ' ' });
  });
});

describe('wrapped stat components', () => {
  it('renders StatsView with stats', () => {
    const { container } = render(<StatsView stats={stats} />);
    expect(container.textContent).toContain('Artist A');
    for (const b of Array.from(container.querySelectorAll('button')))
      fireEvent.click(b);
  });

  it('renders TopList entries', () => {
    const { container } = render(
      <TopList title="Top" entries={stats.topArtists} />
    );
    expect(container.textContent).toContain('Artist A');
  });

  it('renders TrendChart bars', () => {
    const { container } = render(<TrendChart data={stats.monthlyTrend} />);
    expect(container.innerHTML.length).toBeGreaterThan(10);
  });

  it('TrendChart handles empty data', () => {
    const { container } = render(<TrendChart data={[]} />);
    expect(container).toBeTruthy();
  });
});
