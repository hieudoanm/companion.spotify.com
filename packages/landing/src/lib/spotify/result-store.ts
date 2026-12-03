import { useSyncExternalStore } from 'react';
import type { WrappedStats } from './types';

export interface StoredResult {
  stats: WrappedStats;
  fileCount: number;
  fileName: string;
}

const KEY = 'spotify-wrapped:result';

let snapshot: StoredResult | null | undefined;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const subscribeResult = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

export const getResultSnapshot = (): StoredResult | null => {
  if (snapshot === undefined) snapshot = loadResult();
  return snapshot;
};

export const getServerResultSnapshot = (): StoredResult | null => null;

export const useStoredResult = (): StoredResult | null =>
  useSyncExternalStore(
    subscribeResult,
    getResultSnapshot,
    getServerResultSnapshot,
  );

export const saveResult = (result: StoredResult): void => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(result));
    snapshot = result;
    emit();
  } catch {
    // Storage full or unavailable — results page will redirect back to /you.
  }
};

export const loadResult = (): StoredResult | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredResult) : null;
  } catch {
    return null;
  }
};

export const clearResult = (): void => {
  try {
    sessionStorage.removeItem(KEY);
    snapshot = null;
    emit();
  } catch {
    // ignore
  }
};
