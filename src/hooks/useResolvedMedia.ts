import { useEffect, useState } from 'react';
import { getMediaAsset } from '../utils/mediaStorage';

export async function resolveMediaUrl(path: string, fallback = ''): Promise<string> {
  if (!path) return fallback;
  if (!path.startsWith('idb://')) {
    return path;
  }
  const key = path.replace('idb://', '');
  try {
    const stored = await getMediaAsset(key);
    return stored ?? fallback;
  } catch {
    return fallback;
  }
}

export function useResolvedMedia(path: string, fallback = ''): string {
  const [resolved, setResolved] = useState<string>(() =>
    path && !path.startsWith('idb://') ? path : fallback
  );

  useEffect(() => {
    let active = true;
    if (!path) {
      setResolved(fallback);
      return;
    }
    if (!path.startsWith('idb://')) {
      setResolved(path);
      return;
    }
    resolveMediaUrl(path, fallback).then((url) => {
      if (active) {
        setResolved(url);
      }
    });
    return () => {
      active = false;
    };
  }, [path, fallback]);

  return resolved;
}
