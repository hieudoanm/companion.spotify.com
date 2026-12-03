import { strFromU8, unzipSync } from 'fflate';
import type { ParsedExport, PlayEvent } from './types';

const DAY_MS = 86_400_000;

interface StreamingHistoryEntry {
  endTime?: string;
  artistName?: string;
  trackName?: string;
  msPlayed?: number;
}

interface MyDataEntry {
  ts?: number;
  master_metadata_track_name?: string;
  master_metadata_album_artist_name?: string;
  msPlayed?: number;
}

const basename = (path: string) => path.split('/').pop() ?? path;

const isHistoryFile = (name: string) => {
  const lower = name.toLowerCase();
  return (
    lower === 'streaming_history.json' ||
    lower.startsWith('extended_streaming_history') ||
    lower === 'mydata.json'
  );
};

const fromStreamingHistory = (data: unknown): PlayEvent[] => {
  if (!Array.isArray(data)) return [];
  return (data as StreamingHistoryEntry[])
    .filter((e) => e.endTime && e.artistName)
    .map((e) => ({
      endTime: e.endTime as string,
      artist: e.artistName as string,
      track: e.trackName ?? '(unknown track)',
      msPlayed: Math.max(0, e.msPlayed ?? 0),
    }));
};

const fromMyData = (data: unknown): PlayEvent[] => {
  if (!Array.isArray(data)) return [];
  return (data as MyDataEntry[])
    .filter((e) => e.ts && e.master_metadata_track_name)
    .map((e) => {
      const ts = typeof e.ts === 'number' ? e.ts : Number(e.ts);
      // Spotify `ts` is epoch milliseconds in recent exports, seconds in older ones.
      const ms = ts > 1e12 ? ts : ts * 1000;
      return {
        endTime: new Date(ms).toISOString(),
        artist: e.master_metadata_album_artist_name ?? '(unknown artist)',
        track: e.master_metadata_track_name as string,
        msPlayed: Math.max(0, e.msPlayed ?? 0),
      };
    });
};

/** Unzip a Spotify data export and normalize every history event. */
export const parseExport = (zipBytes: Uint8Array): ParsedExport => {
  const files = unzipSync(zipBytes);
  const events: PlayEvent[] = [];
  const seen = new Set<string>();

  for (const [path, bytes] of Object.entries(files)) {
    if (seen.has(path)) continue;
    seen.add(path);
    if (!isHistoryFile(basename(path))) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(strFromU8(bytes));
    } catch {
      continue; // malformed JSON inside the zip — skip the file
    }
    const lower = basename(path).toLowerCase();
    events.push(
      ...(lower === 'mydata.json'
        ? fromMyData(parsed)
        : fromStreamingHistory(parsed)),
    );
  }

  events.sort((a, b) => a.endTime.localeCompare(b.endTime));
  return { events, files: Object.keys(files) };
};

export { DAY_MS };
