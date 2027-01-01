'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FC } from 'react';
import init, { analyze_export } from '@companion.spotify.com/wasm';
import { PiFileZip, PiUploadSimple } from 'react-icons/pi';
import { parseExport } from '@/lib/spotify/parse';
import { computeStats } from '@/lib/spotify/stats';
import { saveResult } from '@/lib/spotify/result-store';
import type { StoredResult } from '@/lib/spotify/result-store';
import type { WrappedStats } from '@/lib/spotify/types';

const MAX_BYTES = 200 * 1024 * 1024; // Spotify exports can be large

let wasmReady: Promise<unknown> | null = null;
const ensureWasm = () => (wasmReady ??= init());

const readAsBytes = (file: File): Promise<Uint8Array> =>
  file.arrayBuffer().then((buf) => new Uint8Array(buf));

interface WasmAnalysis {
  stats: WrappedStats;
  fileCount: number;
}

/** Primary path: Rust core compiled to wasm. Falls back to the TS port. */
const analyze = async (bytes: Uint8Array): Promise<WasmAnalysis> => {
  try {
    await ensureWasm();
    const json = analyze_export(bytes, new Date().getTimezoneOffset());
    return JSON.parse(json) as WasmAnalysis;
  } catch {
    const parsed = parseExport(bytes);
    if (parsed.events.length === 0) {
      throw new Error('no streaming history found');
    }
    return {
      stats: computeStats(parsed.events),
      fileCount: parsed.files.length,
    };
  }
};

const YouUpload: FC = () => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      if (!/\.zip$/i.test(file.name) && !file.type.includes('zip')) {
        setError('Please drop your Spotify export as a .zip file.');
        return;
      }
      if (file.size > MAX_BYTES) {
        setError('That file is too large (max 200 MB).');
        return;
      }
      setBusy(true);
      try {
        const result: StoredResult = {
          ...(await analyze(await readAsBytes(file))),
          fileName: file.name,
        };
        if (result.stats.events === 0) {
          setError(
            'No streaming history found. Make sure this is the ZIP from Spotify → Settings → Privacy → Request your data.'
          );
          return;
        }
        saveResult(result);
        router.push('/you/results/');
      } catch {
        setError('Could not read that ZIP — is it the Spotify data export?');
      } finally {
        setBusy(false);
      }
    },
    [router]
  );

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) void handleFile(f);
    e.target.value = '';
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-base-content m-0 text-3xl font-bold tracking-tight md:text-4xl">
          Your Wrapped
        </h1>
        <p className="text-base-content/60 mt-3">
          Drop the ZIP from{' '}
          <em>spotify.com/account/privacy → Request your data</em>. It is parsed
          locally and never leaves this tab.
        </p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`card rounded-box flex w-full cursor-pointer flex-col items-center gap-3 border-2 border-dashed px-6 py-14 transition-colors ${
          dragging
            ? 'border-primary bg-primary/10'
            : 'border-primary/40 hover:bg-base-200'
        }`}>
        <PiFileZip className="text-primary h-12 w-12" />
        <span className="text-base-content text-lg font-semibold">
          {busy ? 'Analyzing…' : 'Drop your export ZIP here'}
        </span>
        <span className="text-base-content/50 inline-flex items-center gap-1.5 text-sm">
          <PiUploadSimple className="h-4 w-4" /> or click to browse
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".zip,application/zip"
          className="hidden"
          onChange={onInput}
        />
      </button>

      {error && (
        <div role="alert" className="alert alert-error mt-4 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default YouUpload;
