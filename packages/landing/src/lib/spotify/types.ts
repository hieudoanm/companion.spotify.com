/** One normalized streaming event from any Spotify export format. */
export interface PlayEvent {
  /** ISO timestamp of when the play ended. */
  endTime: string;
  artist: string;
  track: string;
  albumArtist?: string;
  msPlayed: number;
}

export interface TopEntry {
  name: string;
  ms: number;
  plays: number;
}

export interface DayBucket {
  label: string;
  ms: number;
}

export interface WrappedStats {
  events: number;
  totalMs: number;
  uniqueArtists: number;
  uniqueTracks: number;
  daysActive: number;
  firstPlay: string | null;
  lastPlay: string | null;
  topArtists: TopEntry[];
  topTracks: TopEntry[];
  topDayOfWeek: { label: string; ms: number } | null;
  topHour: { label: string; ms: number } | null;
  monthlyTrend: DayBucket[];
  longestStreakDays: number;
}

export interface ParsedExport {
  events: PlayEvent[];
  files: string[];
}
