/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { selectorTabbable } from './keyboard/navigation';

/**
 * Focuses `element`. If it does not take focus, such as the wrapper `<div>` of
 * a `Dropdown`, focuses the first tabbable element inside it that does.
 *
 * @returns `false` if none of them took focus.
 */
export const focusElementOrDescendant = (element: Element): boolean =>
  [element, ...element.querySelectorAll(selectorTabbable)].some((candidate) => {
    // Trying is more reliable than guessing from the markup: it also covers
    // disabled and hidden elements, and custom elements that delegate focus.
    const root = candidate.getRootNode() as Document | ShadowRoot;
    const previous = root.activeElement;

    (candidate as HTMLElement | SVGElement).focus();

    return root.activeElement === candidate || root.activeElement !== previous;
  });
