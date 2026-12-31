/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  staggerStepSmall,
  staggerStepMedium,
  staggerStepLarge,
} from '../js/generated/tokens.js';
import { getMotionSurface } from './surfaces';
import { resolveDuration } from './tokens';

const windowMs = parseFloat(
  resolveDuration(getMotionSurface('disclosure').duration)
);
const rapidMs = parseFloat(
  resolveDuration(getMotionSurface('contextual').duration)
);
type Sequence = {
  items: Set<HTMLElement>;
  changed: number;
  finish?: () => void;
};
const sets = new WeakMap<Element, Sequence>();

/** Distribute starts over a bounded window, even for mixed row heights. */
export function staggerDelays(heights: number[], exit = false) {
  let elapsed = 0;
  const offsets = heights.map((height) => {
    const start = elapsed;
    elapsed += parseFloat(
      height <= 32
        ? staggerStepSmall
        : height <= 64
          ? staggerStepMedium
          : staggerStepLarge
    );
    return start;
  });
  const scale =
    Math.min(1, windowMs / (offsets.at(-1) || 1)) * (exit ? 0.5 : 1);
  return offsets.map((value) => value * scale);
}

/** CSS supplies item motion. An optional completion opts the set into exit. */
export function staggerItems(
  owner: Element,
  items: HTMLElement[],
  onExit?: () => void
) {
  const previous = sets.get(owner);
  const added = items.filter((item) => !previous?.items.has(item));
  if (
    !onExit &&
    previous &&
    !added.length &&
    previous.items.size === items.length
  )
    return;
  const now = performance.now();
  const rapid = previous && now - previous.changed < rapidMs;
  const state: Sequence = { items: new Set(items), changed: now };
  sets.set(owner, state);
  previous?.finish?.();
  const rows = onExit ? items : added;
  const direction = onExit ? 'exit' : 'enter';
  if (
    rapid ||
    !rows.length ||
    getComputedStyle(rows[0])
      .getPropertyValue('--cds-stagger-' + direction)
      .trim() !== '1'
  ) {
    onExit?.();
    return;
  }
  const delays = staggerDelays(
    rows.map((row) => row.offsetHeight),
    !!onExit
  );
  rows.forEach((row, i) => {
    row.style.setProperty('--cds-stagger-delay', delays[i] + 'ms');
    row.dataset.carbonStagger = direction;
  });
  const finish = () => {
    if (!state.finish) return;
    delete state.finish;
    for (const row of rows) {
      row.style.removeProperty('--cds-stagger-delay');
      delete row.dataset.carbonStagger;
    }
    onExit?.();
  };
  state.finish = finish;
  const last = rows[rows.length - 1];
  const animations = last
    .getAnimations()
    .filter(
      (animation) =>
        'animationName' in animation &&
        animation.animationName ===
          getComputedStyle(last)
            .getPropertyValue('--cds-stagger-animation')
            .trim()
    );
  if (!animations.length) finish();
  else Promise.allSettled(animations.map((a) => a.finished)).then(finish);
}
