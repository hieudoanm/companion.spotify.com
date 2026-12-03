import { beforeEach, describe, expect, it } from 'vitest';
import { clearResult, loadResult, saveResult } from '../result-store';
import type { StoredResult } from '../result-store';

const result: StoredResult = {
  stats: {
    events: 1,
    totalMs: 1000,
    uniqueArtists: 1,
    uniqueTracks: 1,
    daysActive: 1,
    firstPlay: '2024-01-01T00:00:00.000Z',
    lastPlay: '2024-01-01T00:00:00.000Z',
    topArtists: [{ name: 'A', ms: 1000, plays: 1 }],
    topTracks: [{ name: 'A — t', ms: 1000, plays: 1 }],
    topDayOfWeek: null,
    topHour: null,
    monthlyTrend: [],
    longestStreakDays: 1,
  },
  fileCount: 3,
  fileName: 'export.zip',
};

describe('result-store', () => {
  beforeEach(() => sessionStorage.clear());

  it('returns null when nothing is stored', () => {
    expect(loadResult()).toBeNull();
  });

  it('round-trips a stored result', () => {
    saveResult(result);
    expect(loadResult()).toEqual(result);
  });

  it('clearResult removes the stored result', () => {
    saveResult(result);
    clearResult();
    expect(loadResult()).toBeNull();
  });

  it('returns null on corrupted storage', () => {
    sessionStorage.setItem('spotify-wrapped:result', '{broken');
    expect(loadResult()).toBeNull();
  });
});
