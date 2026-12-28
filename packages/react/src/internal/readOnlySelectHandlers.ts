/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type {
  ChangeEvent,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  SyntheticEvent,
} from 'react';

// The keys that open a select's list.
const selectAccessKeys = ['ArrowDown', 'ArrowUp', ' '];

// The option each read-only select had before focus, a key or a press could
// change it.
const selectedIndexes = new WeakMap<HTMLSelectElement, number>();

const record = ({ currentTarget }: SyntheticEvent<HTMLSelectElement>) => {
  selectedIndexes.set(currentTarget, currentTarget.selectedIndex);
};

// The option a form reset selects: the default one, or else the first enabled.
const resetIndex = (select: HTMLSelectElement) => {
  const options = Array.from(select.options);
  const index = options.findIndex((option) => option.defaultSelected);
  return index === -1 ? options.findIndex((option) => !option.disabled) : index;
};

/**
 * Event handlers for a read-only `<select>`: it takes focus but doesn't open,
 * and a change any other way, such as type-ahead, is undone without calling
 * `onChange`.
 */
export const readOnlySelectHandlers = {
  onFocusCapture: (event: FocusEvent<HTMLSelectElement>) => record(event),
  onMouseDown: (event: MouseEvent<HTMLSelectElement>) => {
    // NOTE: does not prevent click
    record(event);
    event.preventDefault();
    // focus on the element as per readonly input behavior
    event.currentTarget.focus();
  },
  onKeyDown: (event: KeyboardEvent<HTMLSelectElement>) => {
    record(event);
    if (selectAccessKeys.includes(event.key)) {
      event.preventDefault();
    }
  },
  onChange: ({ currentTarget }: ChangeEvent<HTMLSelectElement>) => {
    currentTarget.selectedIndex =
      selectedIndexes.get(currentTarget) ?? resetIndex(currentTarget);
  },
};
