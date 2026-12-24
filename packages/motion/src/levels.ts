/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

export type MotionLevel = 'full' | 'reduced' | 'none';

const preference = '(prefers-reduced-motion: reduce)';

/** Read the nearest inherited override, including through shadow roots. */
export function getMotionLevel(element?: Element | null): MotionLevel {
  if (typeof window === 'undefined') {
    return 'full';
  }
  const target = element ?? document.documentElement;
  const view = target.ownerDocument.defaultView;
  const level = view
    ?.getComputedStyle(target)
    .getPropertyValue('--cds-motion-level')
    .trim();
  if (level === 'full' || level === 'reduced' || level === 'none') {
    return level;
  }
  return view?.matchMedia?.(preference).matches ? 'reduced' : 'full';
}

/** Subscribe only for behaviors that need to make a JS decision. */
export function observeMotionLevel(
  element: Element | null,
  onChange: () => void
): () => void {
  const target = element ?? document.documentElement;
  const media = target.ownerDocument.defaultView?.matchMedia?.(preference);
  let current = getMotionLevel(target);
  const update = () => {
    const next = getMotionLevel(target);
    if (current !== next) {
      current = next;
      onChange();
    }
  };
  media?.addEventListener('change', update);
  const observer = new MutationObserver(update);
  // Watch ancestors only. A document-wide subtree observer would also run
  // for every unrelated component update and animation.
  let node: Element | null = target;
  while (node) {
    observer.observe(node, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-carbon-motion'],
    });
    const root = node.getRootNode();
    node =
      node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return () => {
    observer.disconnect();
    media?.removeEventListener('change', update);
  };
}
