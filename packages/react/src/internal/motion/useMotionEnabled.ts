/**
 * Copyright IBM Corp. 2026
 */

import { useCallback } from 'react';
import { useSyncExternalStore } from 'use-sync-external-store/shim';
import { getMotionLevel, observeMotionLevel } from '@carbon/motion';

// Reveal and shared-element surfaces skip their animation at both lower
// levels. The component's CSS still controls any remaining fade.
export function useMotionEnabled(element: Element | null = null): boolean {
  const subscribe = useCallback(
    (notify: () => void) => observeMotionLevel(element, notify),
    [element]
  );
  return useSyncExternalStore(
    subscribe,
    () => getMotionLevel(element) === 'full',
    () => true
  );
}
