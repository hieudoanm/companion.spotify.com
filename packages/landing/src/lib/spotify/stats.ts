import { DAY_MS } from './parse';
import type { DayBucket, PlayEvent, TopEntry, WrappedStats } from './types';

const top = (
  events: PlayEvent[],
  key: (e: PlayEvent) => string,
  limit: number,
): TopEntry[] => {
  const acc = new Map<string, { ms: number; plays: number }>();
  for (const e of events) {
    const k = key(e);
    const cur = acc.get(k) ?? { ms: 0, plays: 0 };
    cur.ms += e.msPlayed;
    cur.plays += 1;
    acc.set(k, cur);
  }
  return [...acc.entries()]
    .map(([name, v]) => ({ name, ms: v.ms, plays: v.plays }))
    .sort((a, b) => b.ms - a.ms)
    .slice(0, limit);
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const dayBucket = (d: Date) => Math.floor(d.getTime() / DAY_MS);

const longestStreak = (events: PlayEvent[]): number => {
  const days = new Set(events.map((e) => dayBucket(new Date(e.endTime))));
  if (days.size === 0) return 0;
  const sorted = [...days].sort((a, b) => a - b);
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = sorted[i] === sorted[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
};

export const computeStats = (events: PlayEvent[]): WrappedStats => {
  const totalMs = events.reduce((s, e) => s + e.msPlayed, 0);
  const artists = new Set(events.map((e) => e.artist));
  const tracks = new Set(events.map((e) => `${e.artist}::${e.track}`));
  const dates = events.map((e) => new Date(e.endTime));

  const dow = new Map<string, number>();
  const hour = new Map<string, number>();
  const month = new Map<string, number>();
  for (let i = 0; i < events.length; i++) {
    const d = dates[i];
    const m = events[i].msPlayed;
    dow.set(DAYS[d.getDay()], (dow.get(DAYS[d.getDay()]) ?? 0) + m);
    const h = `${String(d.getHours()).padStart(2, '0')}:00`;
    hour.set(h, (hour.get(h) ?? 0) + m);
    month.set(
      `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
      (month.get(`${MONTHS[d.getMonth()]} ${d.getFullYear()}`) ?? 0) + m,
    );
  }
  const topOf = (map: Map<string, number>) => {
    const e = [...map.entries()].sort((a, b) => b[1] - a[1])[0];
    return e ? { label: e[0], ms: e[1] } : null;
  };

  const monthlyTrend: DayBucket[] = [...month.entries()]
    .map(([label, ms]) => ({ label, ms }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return {
    events: events.length,
    totalMs,
    uniqueArtists: artists.size,
    uniqueTracks: tracks.size,
    daysActive: new Set(dates.map(dayBucket)).size,
    firstPlay: dates[0]?.toISOString() ?? null,
    lastPlay: dates[dates.length - 1]?.toISOString() ?? null,
    topArtists: top(events, (e) => e.artist, 10),
    topTracks: top(events, (e) => `${e.artist} — ${e.track}`, 10),
    topDayOfWeek: topOf(dow),
    topHour: topOf(hour),
    monthlyTrend,
    longestStreakDays: longestStreak(events),
  };
};
