/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react';
import React from 'react';
import { FeatureFlags } from '../../components/FeatureFlags';
import { useAutoAlign } from '../useAutoAlign';

describe('useAutoAlign', () => {
  it('should default to `true`', () => {
    const { result } = renderHook(() => useAutoAlign());

    expect(result.current).toBe(true);
  });

  it('should default to `true` when the release flag is disabled', () => {
    const { result } = renderHook(() => useAutoAlign(), {
      wrapper: ({ children }) => (
        <FeatureFlags enableV12Release={false}>{children}</FeatureFlags>
      ),
    });

    expect(result.current).toBe(true);
  });

  it('should respect an explicit `false`', () => {
    const { result } = renderHook(() => useAutoAlign(false));

    expect(result.current).toBe(false);
  });

  it('should respect an explicit `true`', () => {
    const { result } = renderHook(() => useAutoAlign(true));

    expect(result.current).toBe(true);
  });
});
