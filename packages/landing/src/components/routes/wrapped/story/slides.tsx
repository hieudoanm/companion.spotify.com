import type { FC, ReactNode } from 'react';
import type { WrappedStats } from '@/lib/spotify/types';
import {
  fmtHours,
  S,
  StoryBig,
  StoryFooter,
  StoryFrame,
  StoryKicker,
  StoryLabel,
  StoryStat,
} from './frame';

const fmtDate = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })
    : '—';

const StoryBar: FC<{
  label: string;
  value: number;
  max: number;
  display: string;
  color?: string;
}> = ({ label, value, max, display, color = S.green }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="w-40 flex-none truncate font-semibold">{label}</span>
    <div
      className="h-3 flex-1 overflow-hidden rounded-full"
      style={{ background: '#0a0a0a' }}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${Math.min((value / max) * 100, 100)}%`,
          background: `linear-gradient(90deg, ${color}, ${S.greenDark})`,
        }}
      />
    </div>
    <span
      className="w-16 flex-none text-right text-xs"
      style={{ color: S.dim }}>
      {display}
    </span>
  </div>
);

const MonthChart: FC<{ stats: WrappedStats }> = ({ stats }) => {
  const max = Math.max(...stats.monthlyTrend.map((m) => m.ms), 1);
  const BAR_H = 190;
  return (
    <div className="flex h-56 items-stretch gap-1.5">
      {stats.monthlyTrend.map((m) => {
        const h = Math.max((m.ms / max) * BAR_H, 4);
        return (
          <div
            key={m.label}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1"
            title={`${m.label}: ${fmtHours(m.ms)}h`}>
            <div className="flex w-full items-end" style={{ height: BAR_H }}>
              <div
                style={{
                  width: '100%',
                  height: h,
                  background: `linear-gradient(180deg, ${S.green}, ${S.greenDark})`,
                  borderRadius: '5px 5px 0 0',
                }}
              />
            </div>
            <span
              className="w-full truncate text-center text-[9px]"
              style={{ color: S.dim }}>
              {m.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const RankedList: FC<{ entries: WrappedStats['topArtists'] }> = ({
  entries,
}) => {
  const max = Math.max(...entries.map((e) => e.ms), 1);
  return (
    <ol className="mt-2 space-y-2">
      {entries.slice(0, 5).map((e, i) => (
        <li key={e.name} className="flex items-center gap-2 text-sm">
          <span
            className="w-5 flex-none text-center font-black"
            style={{ color: i === 0 ? S.green : S.dim }}>
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold">{e.name}</div>
            <div
              className="mt-0.5 h-1.5 overflow-hidden rounded-full"
              style={{ background: '#0a0a0a' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(e.ms / max) * 100}%`,
                  background: i === 0 ? S.green : S.purple,
                }}
              />
            </div>
          </div>
          <span style={{ color: S.dim }}>{fmtHours(e.ms)}h</span>
        </li>
      ))}
    </ol>
  );
};

export const buildSlides = (stats: WrappedStats): ReactNode[] => {
  const count = 7;
  const slides: ReactNode[] = [];
  const topArtist = stats.topArtists[0];
  const topTrack = stats.topTracks[0];
  const artistShare =
    topArtist && stats.totalMs > 0 ? topArtist.ms / stats.totalMs : 0;
  const peakMonth = stats.monthlyTrend.reduce(
    (a, m) => (m.ms > (a?.ms ?? 0) ? m : a),
    null as WrappedStats['monthlyTrend'][number] | null
  );
  const trackMax = Math.max(...stats.topTracks.map((t) => t.ms), 1);

  // 1 — Intro
  slides.push(
    <StoryFrame key="intro">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <StoryKicker>Spotify Wrapped</StoryKicker>
        <StoryBig size={120}>{fmtHours(stats.totalMs)}</StoryBig>
        <p className="mt-2 text-xl" style={{ color: S.dim }}>
          hours listened
        </p>
        <div
          className="mt-10 rounded-3xl px-10 py-6"
          style={{ background: S.panel }}>
          <StoryBig size={56}>{stats.events.toLocaleString()}</StoryBig>
          <StoryLabel>plays</StoryLabel>
        </div>
        <p className="mt-8 text-sm" style={{ color: S.dim }}>
          {fmtDate(stats.firstPlay)} → {fmtDate(stats.lastPlay)} ·{' '}
          {stats.daysActive} active days
        </p>
      </div>
      <StoryFooter index={0} count={count} />
    </StoryFrame>
  );

  // 2 — Top artist
  slides.push(
    <StoryFrame key="artist">
      <StoryKicker>Your top artist</StoryKicker>
      <div className="flex flex-1 flex-col justify-center">
        <div
          className="mt-6 rounded-3xl p-6"
          style={{
            background: `linear-gradient(135deg, ${S.greenDark}, ${S.green})`,
          }}>
          <StoryLabel>Most played</StoryLabel>
          <div className="mt-2 text-3xl leading-tight font-black">
            {topArtist?.name ?? '—'}
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black">
              {topArtist ? fmtHours(topArtist.ms) : '0'}
            </span>
            <span className="text-sm font-semibold">hours</span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <StoryStat label="Unique artists" value={stats.uniqueArtists} />
          <StoryStat label="Unique tracks" value={stats.uniqueTracks} />
          <StoryStat
            label="Artist share"
            value={`${Math.round(artistShare * 100)}%`}
            accent={S.gold}
          />
        </div>
        {topTrack && (
          <p className="mt-5 text-sm" style={{ color: S.dim }}>
            Top track:{' '}
            <span className="font-bold" style={{ color: S.text }}>
              {topTrack.name}
            </span>{' '}
            · {fmtHours(topTrack.ms)}h
          </p>
        )}
      </div>
      <StoryFooter index={1} count={count} />
    </StoryFrame>
  );

  // 3 — Top tracks
  slides.push(
    <StoryFrame key="tracks">
      <StoryKicker>Tracks on repeat</StoryKicker>
      <div className="mt-4 flex flex-1 flex-col justify-center">
        <div className="space-y-2.5">
          {stats.topTracks.slice(0, 5).map((t, i) => (
            <StoryBar
              key={t.name}
              label={`${i + 1}. ${t.name}`}
              value={t.ms}
              max={trackMax}
              display={`${fmtHours(t.ms)}h`}
              color={i === 0 ? S.green : i === 1 ? S.purple : S.dim}
            />
          ))}
          {stats.topTracks.length === 0 && (
            <p style={{ color: S.dim }}>No track data.</p>
          )}
        </div>
        <p className="mt-4 text-sm" style={{ color: S.dim }}>
          {stats.topTracks[0]?.plays.toLocaleString() ?? 0} plays of your #1
          track
        </p>
      </div>
      <StoryFooter index={2} count={count} />
    </StoryFrame>
  );

  // 4 — Habits
  slides.push(
    <StoryFrame key="habits">
      <StoryKicker>Listening habits</StoryKicker>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <StoryStat
          label="Favorite day"
          value={stats.topDayOfWeek?.label ?? '—'}
        />
        <StoryStat label="Peak hour" value={stats.topHour?.label ?? '—'} />
        <StoryStat
          label="Longest streak"
          value={`${stats.longestStreakDays}d`}
          accent={S.gold}
        />
        <StoryStat label="Active days" value={stats.daysActive} />
      </div>
      <div className="mt-5 rounded-2xl p-4" style={{ background: S.panel }}>
        <StoryLabel>Most active month</StoryLabel>
        <div className="mt-1 text-xl leading-snug font-black">
          {peakMonth?.label ?? '—'}
        </div>
        <p className="mt-1 text-sm" style={{ color: S.dim }}>
          {peakMonth ? `${fmtHours(peakMonth.ms)}h listened` : ''}
        </p>
      </div>
      <StoryFooter index={3} count={count} />
    </StoryFrame>
  );

  // 5 — Monthly trend
  slides.push(
    <StoryFrame key="trend">
      <StoryKicker>When you listened</StoryKicker>
      <div className="mt-4 flex flex-1 flex-col justify-center">
        <MonthChart stats={stats} />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <StoryStat
            label="Total"
            value={`${fmtHours(
              stats.monthlyTrend.reduce((a, m) => a + m.ms, 0)
            )}h`}
          />
          <StoryStat
            label="Avg / month"
            value={`${fmtHours(
              stats.monthlyTrend.reduce((a, m) => a + m.ms, 0) /
                Math.max(stats.monthlyTrend.length, 1)
            )}h`}
          />
          <StoryStat
            label="Peak month"
            value={peakMonth?.label ?? '—'}
            accent={S.gold}
          />
        </div>
      </div>
      <StoryFooter index={4} count={count} />
    </StoryFrame>
  );

  // 6 — Top artists list
  slides.push(
    <StoryFrame key="artists">
      <StoryKicker>Your rotation</StoryKicker>
      <div className="mt-4 flex flex-1 flex-col justify-center">
        <div className="rounded-2xl p-4" style={{ background: S.panel }}>
          <StoryLabel>Top artists</StoryLabel>
          <RankedList entries={stats.topArtists} />
        </div>
      </div>
      <StoryFooter index={5} count={count} />
    </StoryFrame>
  );

  // 7 — Outro
  slides.push(
    <StoryFrame key="outro">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <StoryKicker>That&apos;s your Wrapped</StoryKicker>
        <StoryBig size={80}>companion.spotify.com</StoryBig>
        {topArtist && (
          <p className="mt-6 text-lg" style={{ color: S.dim }}>
            Signature artist:{' '}
            <span className="font-bold" style={{ color: S.text }}>
              {topArtist.name}
            </span>
          </p>
        )}
        <p className="mt-10 text-sm" style={{ color: S.dim }}>
          Share your year — tap download on any slide.
        </p>
      </div>
      <StoryFooter index={6} count={count} />
    </StoryFrame>
  );

  return slides;
};
