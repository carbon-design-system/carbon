/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Wraps focus inside a set of tabbable elements, without using sentinel nodes.
 *
 * Call this from a `keydown` listener. When `Tab` is pressed on the last
 * element, focus moves to the first. When `Shift+Tab` is pressed on the first
 * element, focus moves to the last. The default action is prevented only when
 * focus is wrapped.
 *
 * @param event The `keydown` event.
 * @param candidates The tabbable elements, in tab order. Elements that can't
 * take focus because they are not rendered (`display: none`) or are
 * `visibility: hidden` (for example, the contents of a closed nested modal)
 * are ignored.
 * @returns `true` if focus was wrapped, `false` otherwise.
 */
export const wrapFocus = (
  event: KeyboardEvent,
  candidates: HTMLElement[]
): boolean => {
  if (event.key !== 'Tab') {
    return false;
  }

  const tabbables = candidates.filter(
    (elem) =>
      elem.getClientRects().length > 0 &&
      getComputedStyle(elem).visibility !== 'hidden'
  );
  if (tabbables.length === 0) {
    return false;
  }

  // The innermost tabbable in the event path is the one that has focus. An
  // outer tabbable that contains it must not be matched instead.
  let index = -1;
  for (const node of event.composedPath()) {
    index = tabbables.indexOf(node as HTMLElement);
    if (index >= 0) {
      break;
    }
  }
  if (index < 0) {
    return false;
  }

  if (event.shiftKey && index === 0) {
    event.preventDefault();
    tabbables[tabbables.length - 1].focus();
    return true;
  }
  if (!event.shiftKey && index === tabbables.length - 1) {
    event.preventDefault();
    tabbables[0].focus();
    return true;
  }
  return false;
};

export default wrapFocus;
