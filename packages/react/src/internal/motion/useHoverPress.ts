/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useEffect, type RefObject } from 'react';
import { attachHoverPress, type HoverPressOptions } from '@carbon/motion';

/**
 * Attaches Hover & Press (`attachHoverPress`, `@carbon/motion`) to an element
 * on mount and cleans up on unmount.
 *
 * This is the whole React side. The behavior is in `@carbon/motion` and the
 * look is in Sass (`motion.hover-press`), so the component re-renders for none
 * of it: pointer movement only writes custom properties on the element.
 *
 * @param ref - The element that is painted
 * @param options - `disabled` (the component's own disabled state), `nested`
 *   (a selector for controls that own their own feedback) and `press`
 *   (`false` for hover only)
 */
export function useHoverPress(
  ref: RefObject<HTMLElement | null>,
  { disabled = false, nested, press }: HoverPressOptions = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (disabled || !el) {
      return;
    }
    return attachHoverPress(el, { nested, press });
  }, [ref, disabled, nested, press]);
}
