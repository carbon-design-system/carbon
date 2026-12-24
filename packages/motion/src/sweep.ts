/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

// A logical size transition reports its physical property name in browsers.
function markSweep(event: Event) {
  const { currentTarget, target, propertyName, type } =
    event as TransitionEvent;
  if (
    currentTarget !== target ||
    !['height', 'block-size', 'mask-position', 'mask-position-y'].includes(
      propertyName
    )
  ) {
    return;
  }
  (target as Element).toggleAttribute(
    'data-carbon-sweeping',
    type === 'transitionrun'
  );
}

/** Use directly as a ref. Identical listeners on the same node are deduplicated. */
export function observeViewSweep(element?: Element | null) {
  for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) {
    element?.addEventListener(type, markSweep);
  }
}
