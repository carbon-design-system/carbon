/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { tabbable } from 'tabbable';

/**
 * Focuses `element`. If it does not take focus, such as the wrapper `<div>` of
 * a `Dropdown`, focuses the first tabbable element inside it. Focus that is
 * already in `container`, for example from `autoFocus`, only moves to `element`
 * itself.
 *
 * @returns Whether focus is in `container` afterwards.
 */
export const focusElementOrDescendant = (
  element: HTMLElement | SVGElement,
  container: HTMLElement
): boolean => {
  const root = container.getRootNode() as Document | ShadowRoot;
  const hasFocus = () => container.contains(root.activeElement);

  element.focus();

  if (!hasFocus()) {
    tabbable(element, { displayCheck: 'none' })[0]?.focus();
  }

  return hasFocus();
};
