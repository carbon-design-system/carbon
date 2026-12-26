/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { selectorTabbable } from './keyboard/navigation';

const getActiveElement = (element: Element) =>
  (element.getRootNode() as Document | ShadowRoot).activeElement;

// Trying is more reliable than guessing from the markup: it also covers
// disabled and hidden elements, and custom elements that delegate focus.
const takesFocus = (element: Element) => {
  const previous = getActiveElement(element);

  (element as HTMLElement | SVGElement).focus();

  const current = getActiveElement(element);
  return current === element || current !== previous;
};

const isInSameRadioGroup = (a: HTMLInputElement, b: HTMLInputElement) =>
  a.name !== '' && a.name === b.name && a.form === b.form;

// The Tab key skips negative tab indices, and in a radio group it goes to the
// checked radio button.
const isTabStop = (element: Element, _: number, elements: Element[]) =>
  !element.matches('[tabindex^="-"]') &&
  !(
    element.matches('input[type="radio"]:not(:checked)') &&
    elements.some(
      (other) =>
        other.matches('input[type="radio"]:checked:enabled') &&
        isInSameRadioGroup(
          element as HTMLInputElement,
          other as HTMLInputElement
        )
    )
  );

/**
 * Focuses `element`. If it does not take focus, such as the wrapper `<div>` of
 * a `Dropdown`, focuses the first element inside it that the Tab key can reach.
 * Focus that is already in `container`, for example from `autoFocus`, only
 * moves to `element` itself.
 *
 * @returns `false` if focus is not in `container` and none of them took it.
 */
export const focusElementOrDescendant = (
  element: Element,
  container: Element
): boolean =>
  takesFocus(element) ||
  container.contains(getActiveElement(element)) ||
  Array.from(element.querySelectorAll(selectorTabbable))
    .filter(isTabStop)
    .some(takesFocus);
