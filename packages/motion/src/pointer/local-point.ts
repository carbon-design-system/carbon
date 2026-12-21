/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

/** A position inside a box, as a fraction of its width and height (0 to 1). */
export interface LocalPoint {
  x: number;
  y: number;
}

/** The part of a `DOMRect` that `localPoint` reads. */
export type LocalRect = Pick<
  DOMRectReadOnly,
  'left' | 'top' | 'width' | 'height'
>;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/**
 * Where a client-space point falls inside `rect`, as a fraction of its width
 * and height, clamped to the box. A point outside the box lands on its
 * nearest edge. An axis with no size reads as the middle (0.5).
 *
 * Pure: it takes the rect as an argument and never reads layout, so callers
 * decide when to measure (hover caches the rect on pointer enter, for example).
 */
export function localPoint(
  rect: LocalRect,
  clientX: number,
  clientY: number
): LocalPoint {
  return {
    x: rect.width ? clamp01((clientX - rect.left) / rect.width) : 0.5,
    y: rect.height ? clamp01((clientY - rect.top) / rect.height) : 0.5,
  };
}
