import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { parseExport } from '../parse';

const zipOf = (files: Record<string, string>): Uint8Array => {
  const entries: Record<string, Uint8Array> = {};
  for (const [name, content] of Object.entries(files)) {
    entries[name] = strToU8(content);
  }
  return zipSync(entries);
};

const streamingHistory = JSON.stringify([
  {
    endTime: '2024-01-02T10:00:00.000Z',
    artistName: 'Artist A',
    trackName: 'Song 1',
    msPlayed: 180000,
  },
  {
    endTime: '2024-01-01T10:00:00.000Z',
    artistName: 'Artist B',
    trackName: 'Song 2',
    msPlayed: 60000,
  },
  { endTime: '2024-01-03T10:00:00.000Z' }, // missing artist → dropped
]);

describe('parseExport', () => {
  it('parses StreamingHistory*.json and sorts events by endTime', () => {
    const zip = zipOf({
      'Spotify/Streaming_History.json': streamingHistory,
      'Spotify/Other.json': '{}',
    });
    const { events, files } = parseExport(zip);
    expect(events).toHaveLength(2);
    expect(events[0].endTime).toBe('2024-01-01T10:00:00.000Z');
    expect(events[1].artist).toBe('Artist A');
    expect(events[1].msPlayed).toBe(180000);
    expect(files).toContain('Spotify/Streaming_History.json');
  });

  it('matches extended_streaming_history files in subdirectories', () => {
    const zip = zipOf({
      'Spotify/Extended Streaming History/extended_streaming_history_0.json':
        streamingHistory,
    });
    const { events } = parseExport(zip);
    expect(events).toHaveLength(2);
  });

  it('parses MyData.json with epoch-ms and epoch-s timestamps', () => {
    const zip = zipOf({
      'MyData.json': JSON.stringify([
        {
          ts: 1704067200000, // 2024-01-01T00:00:00Z in ms
          master_metadata_track_name: 'Track',
          master_metadata_album_artist_name: 'Artist',
          msPlayed: 1000,
        },
        {
          ts: 1704153600, // same instant in seconds
          master_metadata_track_name: 'Track2',
          msPlayed: 2000,
        },
      ]),
    });
    const { events } = parseExport(zip);
    expect(events).toHaveLength(2);
    expect(events[0].endTime).toBe('2024-01-01T00:00:00.000Z');
    expect(events[1].endTime).toBe('2024-01-02T00:00:00.000Z');
    expect(events[1].artist).toBe('(unknown artist)');
  });

  it('skips malformed JSON and non-history files', () => {
    const zip = zipOf({
      'Spotify/Streaming_History.json': 'not json{{{',
      'Spotify/Library.json': '[1,2,3]',
    });
    const { events } = parseExport(zip);
    expect(events).toEqual([]);
  });

  it('clamps negative msPlayed to zero', () => {
    const zip = zipOf({
      'Streaming_History.json': JSON.stringify([
        {
          endTime: '2024-01-01T00:00:00.000Z',
          artistName: 'A',
          trackName: 't',
          msPlayed: -50,
        },
      ]),
    });
    expect(parseExport(zip).events[0].msPlayed).toBe(0);
  });
});
