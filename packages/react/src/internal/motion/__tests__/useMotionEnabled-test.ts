/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react';
import { useMotionEnabled } from '../useMotionEnabled';

describe('useMotionEnabled', () => {
  it('follows live level changes on the surface', async () => {
    const element = document.createElement('div');
    document.body.append(element);
    const { result, unmount } = renderHook(() => useMotionEnabled(element));
    for (const level of ['reduced', 'none', 'full']) {
      element.style.setProperty('--cds-motion-level', level);
      await waitFor(() => expect(result.current).toBe(level === 'full'));
    }
    unmount();
    element.remove();
  });
});
