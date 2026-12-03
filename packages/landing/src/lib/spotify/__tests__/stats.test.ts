import { describe, expect, it } from 'vitest';
import { computeStats } from '../stats';
import type { PlayEvent } from '../types';

const ev = (
  endTime: string,
  artist: string,
  track: string,
  msPlayed: number,
): PlayEvent => ({ endTime, artist, track, msPlayed });

describe('computeStats', () => {
  it('returns zeroed stats for no events', () => {
    const s = computeStats([]);
    expect(s.events).toBe(0);
    expect(s.totalMs).toBe(0);
    expect(s.uniqueArtists).toBe(0);
    expect(s.firstPlay).toBeNull();
    expect(s.lastPlay).toBeNull();
    expect(s.topArtists).toEqual([]);
    expect(s.topDayOfWeek).toBeNull();
    expect(s.topHour).toBeNull();
    expect(s.monthlyTrend).toEqual([]);
    expect(s.longestStreakDays).toBe(0);
  });

  it('aggregates totals and unique counts', () => {
    const s = computeStats([
      ev('2024-01-01T10:00:00.000Z', 'A', 't1', 1000),
      ev('2024-01-01T11:00:00.000Z', 'A', 't1', 2000),
      ev('2024-01-02T10:00:00.000Z', 'B', 't2', 500),
    ]);
    expect(s.events).toBe(3);
    expect(s.totalMs).toBe(3500);
    expect(s.uniqueArtists).toBe(2);
    expect(s.uniqueTracks).toBe(2);
    expect(s.daysActive).toBe(2);
  });

  it('ranks top artists and tracks by ms played', () => {
    const s = computeStats([
      ev('2024-01-01T10:00:00.000Z', 'A', 'x', 9000),
      ev('2024-01-01T11:00:00.000Z', 'B', 'y', 1000),
      ev('2024-01-01T12:00:00.000Z', 'B', 'z', 1000),
    ]);
    expect(s.topArtists[0]).toEqual({ name: 'A', ms: 9000, plays: 1 });
    expect(s.topArtists[1].name).toBe('B');
    expect(s.topArtists[1].plays).toBe(2);
    expect(s.topTracks[0].name).toBe('A — x');
  });

  it('tracks first and last play', () => {
    const s = computeStats([
      ev('2024-01-01T10:00:00.000Z', 'A', 't', 1),
      ev('2024-03-05T10:00:00.000Z', 'A', 't', 1),
      ev('2024-06-01T10:00:00.000Z', 'A', 't', 1),
    ]);
    expect(s.firstPlay).toBe('2024-01-01T10:00:00.000Z');
    expect(s.lastPlay).toBe('2024-06-01T10:00:00.000Z');
  });

  it('finds the longest consecutive-day streak', () => {
    const s = computeStats([
      ev('2024-01-01T10:00:00.000Z', 'A', 't', 1),
      ev('2024-01-02T10:00:00.000Z', 'A', 't', 1),
      ev('2024-01-03T10:00:00.000Z', 'A', 't', 1),
      ev('2024-01-10T10:00:00.000Z', 'A', 't', 1),
    ]);
    expect(s.longestStreakDays).toBe(3);
  });

  it('counts a streak across multiple plays on the same day once', () => {
    const s = computeStats([
      ev('2024-01-01T08:00:00.000Z', 'A', 't', 1),
      ev('2024-01-01T20:00:00.000Z', 'A', 't', 1),
      ev('2024-01-02T08:00:00.000Z', 'A', 't', 1),
    ]);
    expect(s.longestStreakDays).toBe(2);
  });

  it('buckets monthly trend sorted by label', () => {
    const s = computeStats([
      ev('2024-03-01T10:00:00.000Z', 'A', 't', 100),
      ev('2024-01-15T10:00:00.000Z', 'A', 't', 300),
      ev('2024-01-20T10:00:00.000Z', 'A', 't', 200),
    ]);
    expect(s.monthlyTrend).toEqual([
      { label: 'Jan 2024', ms: 500 },
      { label: 'Mar 2024', ms: 100 },
    ]);
  });
});
