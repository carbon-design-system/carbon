/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { localPoint } from '../src/pointer/local-point';

const rect = { left: 100, top: 50, width: 200, height: 40 };

describe('localPoint', () => {
  it('returns the point as a fraction of the box', () => {
    expect(localPoint(rect, 200, 70)).toEqual({ x: 0.5, y: 0.5 });
    expect(localPoint(rect, 150, 80)).toEqual({ x: 0.25, y: 0.75 });
  });

  it('returns 0 and 1 at the corners', () => {
    expect(localPoint(rect, 100, 50)).toEqual({ x: 0, y: 0 });
    expect(localPoint(rect, 300, 90)).toEqual({ x: 1, y: 1 });
  });

  it('clamps a point outside the box to its nearest edge', () => {
    expect(localPoint(rect, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(localPoint(rect, 1000, 1000)).toEqual({ x: 1, y: 1 });
    expect(localPoint(rect, 200, 1000)).toEqual({ x: 0.5, y: 1 });
  });

  it('reads an axis with no size as the middle', () => {
    expect(localPoint({ ...rect, width: 0 }, 500, 70)).toEqual({
      x: 0.5,
      y: 0.5,
    });
    expect(localPoint({ ...rect, height: 0 }, 200, 500)).toEqual({
      x: 0.5,
      y: 0.5,
    });
  });
});
