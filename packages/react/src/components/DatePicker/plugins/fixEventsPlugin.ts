/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Plugin } from 'flatpickr/dist/types/options';
import { match, keys } from '../../../internal/keyboard';
import { setDateAsFocusLeaves } from './rangePlugin';

interface FixEventsPluginConfig {
  inputFrom: HTMLInputElement;
  inputTo?: HTMLInputElement | null;
  container?: HTMLElement | null;
  readOnly?: boolean;
}

type FixEventsPlugin = (config: FixEventsPluginConfig) => Plugin;

export const fixEventsPlugin: FixEventsPlugin = (config) => (fp) => {
  const { inputFrom, inputTo, container, readOnly } = config;
  // Avoid closing when mousedown starts inside but click lands outside after
  // scroll or blur (e.g., scrollable modal masks).
  let mouseDownInside = false;

  const isEventInside = (event: MouseEvent) => {
    const path = event.composedPath();
    const { target } = event;

    if (!(target instanceof Node)) return false;

    return Boolean(
      (container && (path.includes(container) || container.contains(target))) ||
        path.includes(fp.calendarContainer) ||
        fp.calendarContainer.contains(target) ||
        (inputFrom &&
          (path.includes(inputFrom) || inputFrom.contains(target))) ||
        (inputTo && (path.includes(inputTo) || inputTo.contains(target)))
    );
  };

  /**
   * Handles `click` outside to close calendar
   */
  const handleClickOutside = (event: MouseEvent) => {
    if (mouseDownInside) {
      mouseDownInside = false;
      return;
    }
    if (!fp.isOpen || isEventInside(event)) {
      mouseDownInside = false;
      return;
    }
    mouseDownInside = false;
    fp.close();
  };

  /**
   * Tracks the initial mouse target to avoid closing on click after scroll.
   */
  const handleMouseDown = (event: MouseEvent) => {
    mouseDownInside = isEventInside(event);
  };

  /**
   * Handles `keydown` event.
   */
  const handleKeydown = (event: KeyboardEvent) => {
    const { target } = event;
    if (inputFrom === target || inputTo === target) {
      if (match(event, keys.Enter)) {
        mouseDownInside = false;
        fp.setDate(
          inputTo ? [inputFrom.value, inputTo.value] : [inputFrom.value],
          true,
          fp.config.dateFormat
        );
        event.stopPropagation();
        if (inputTo === target && fp.config.closeOnSelect) {
          requestAnimationFrame(() => {
            fp.close();
          });
        }
      } else if (match(event, keys.ArrowDown)) {
        event.preventDefault();
        // A read-only picker has no calendar to open
        if (!readOnly) {
          fp.open();
        }
      } else if (match(event, keys.Escape)) {
        // Close only the calendar, so that a modal around it stays open. The
        // browser closes a native dialog unless the keydown is prevented
        if (fp.isOpen) {
          fp.close();
          event.stopPropagation();
          event.preventDefault();
        }
      } else if (!fp.config.allowInput && !match(event, keys.Tab)) {
        // We override the default behaviour of Flatpickr, ideally when allowInput is set to false,
        // the Delete/Backspace button clears all of the date, which we don't want, hence
        // we stop event bubbling and the default Flatpickr's onChange behaviour here itself
        event.stopPropagation();
        event.preventDefault();
      }
    }
  };

  const parseDateWithFormat = (dateStr: string) =>
    fp.parseDate(dateStr, fp.config.dateFormat);

  const isValidDate = (date?: Date) => date?.toString() !== 'Invalid Date';

  /**
   * Handles `blur` event.
   *
   * For whatever reason, manual changes within the `to` input do not update the
   * calendar on blur. If a manual change is made within the input, this block will
   * set the date again, triggering the calendar to update.
   */
  const handleBlur = (event: FocusEvent) => {
    const { target, relatedTarget } = event;

    if (!inputTo) return;

    // Into the calendar, focus goes back to the `to` input, as setting the
    // dates redraws the day it went to
    const setDate = (dates: string[]) =>
      relatedTarget instanceof Node &&
      fp.calendarContainer.contains(relatedTarget)
        ? fp.setDate(dates, true, fp.config.dateFormat)
        : setDateAsFocusLeaves(fp, dates, fp.config.dateFormat);

    // Only fall into this logic if the event is on the `to` input and there is a
    // `to` date selected
    if (inputTo === target && fp.selectedDates[1]) {
      // Using getTime() enables the ability to more readily compare the date currently
      // selected in the calendar and the date currently in the value of the input
      const withoutTime = (date?: Date) => date?.setHours(0, 0, 0, 0);
      const selectedToDate = withoutTime(new Date(fp.selectedDates[1]));
      const currentValueToDate = withoutTime(
        parseDateWithFormat(inputTo.value)
      );

      // The date should only be set if both dates are valid dates, and they don't match.
      // When they don't match, this indicates that the date selected in the calendar is stale,
      // and the current value in the input should be set for the calendar to update.
      if (
        selectedToDate &&
        currentValueToDate &&
        selectedToDate !== currentValueToDate
      ) {
        // Update the calendar with the value of the `to` date input
        setDate([inputFrom.value, inputTo.value]);
      }
    }

    // save end date in calendar immediately after it's been written down
    if (inputTo === target && fp.selectedDates.length === 1 && inputTo.value) {
      if (isValidDate(parseDateWithFormat(inputTo.value))) {
        setDate([inputFrom.value, inputTo.value]);
      }
    }
  };

  /**
   * Releases event listeners used in this Flatpickr plugin.
   */
  const release = () => {
    const { inputFrom, inputTo } = config;
    if (inputTo) {
      inputTo.removeEventListener('keydown', handleKeydown, true);
      inputTo.removeEventListener('blur', handleBlur, true);
    }
    inputFrom.removeEventListener('keydown', handleKeydown, true);
    document.removeEventListener('mousedown', handleMouseDown, true);
    document.removeEventListener('click', handleClickOutside, true);
  };

  /**
   * Sets up event listeners used for this Flatpickr plugin.
   */
  const init = () => {
    release();
    const { inputFrom, inputTo } = config;
    inputFrom.addEventListener('keydown', handleKeydown, true);
    if (inputTo) {
      inputTo.addEventListener('keydown', handleKeydown, true);
      inputTo.addEventListener('blur', handleBlur, true);
    }
    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('click', handleClickOutside, true);
  };

  /**
   * Registers this Flatpickr plugin.
   */
  const register = () => {
    fp.loadedPlugins.push('carbonFlatpickrFixEventsPlugin');
  };

  return {
    onReady: [register, init],
    onDestroy: [release],
  };
};
