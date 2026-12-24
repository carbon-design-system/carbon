/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import baseRangePlugin, {
  type Config,
} from 'flatpickr/dist/plugins/rangePlugin';
import type { Instance } from 'flatpickr/dist/types/instance';
import type { Hook } from 'flatpickr/dist/types/options';
import { isEmptyDateValue } from '../utils';

const settingAsFocusLeaves = new WeakSet<Instance>();

/**
 * Sets dates as focus leaves the date picker. Flatpickr's range plugin would
 * otherwise focus the end `<input>` again, which reopens the calendar.
 */
export const setDateAsFocusLeaves = (
  fp: Instance,
  dates: Parameters<Instance['setDate']>[0],
  format?: string
) => {
  settingAsFocusLeaves.add(fp);
  try {
    fp.setDate(dates, true, format);
  } finally {
    settingAsFocusLeaves.delete(fp);
  }
};

/**
 * @param config Plugin configuration.
 * @returns An extension of Flatpickr `rangePlugin` that does the following:
 *   * Better ensures the calendar dropdown is always aligned to the `<input>` for the starting date.
 *     Workaround for: https://github.com/flatpickr/flatpickr/issues/1944
 *   * A logic to ensure `fp.setDate()` call won't end up with "startDate to endDate" set to the first `<input>`
 *   * Doesn't focus the end `<input>` again after `setDateAsFocusLeaves()`
 *   * Keeps the end `<input>` out of other calendars' `ignoredFocusElements`
 */
export const rangePlugin = (config: Config = {}) => {
  const factory = baseRangePlugin(Object.assign({ position: 'left' }, config));
  return (fp: Instance) => {
    const { setDate: origSetDate } = fp;

    const init = () => {
      // By default, all calendars share this array, and Flatpickr's range plugin
      // adds the end `<input>` to it
      fp.config.ignoredFocusElements = [...fp.config.ignoredFocusElements];

      fp.setDate = (dates, triggerChange, format) => {
        origSetDate(dates, triggerChange, format);
        // If `triggerChange` is `true`, `onValueUpdate` Flatpickr event is fired
        // where Flatpickr's range plugin takes care of fixing the first `<input>`
        if (!triggerChange && Array.isArray(dates) && dates.length === 2) {
          const { formatDate, _input: inputFrom } = fp;
          const { input: inputTo } = config;
          const inputToElement =
            typeof inputTo === 'string'
              ? document.querySelector(inputTo)
              : inputTo;

          [inputFrom, inputToElement].forEach((input, i) => {
            if (input && input instanceof HTMLInputElement) {
              input.value = isEmptyDateValue(dates[i])
                ? ''
                : formatDate(new Date(dates[i]), fp.config.dateFormat);
            }
          });
        }
      };
    };

    const origRangePlugin = factory(fp);
    const { onReady: origOnReady, onChange: origOnChange } = origRangePlugin;

    return Object.assign(origRangePlugin, {
      onReady: [init, origOnReady],
      onChange: (...args: Parameters<Hook>) => {
        // Once no dates are left it still runs, to reset, and focuses the end
        // `<input>` again
        if (!settingAsFocusLeaves.has(fp) || !fp.selectedDates.length) {
          (origOnChange as Hook)(...args);
        }
      },
      onPreCalendarPosition: () => {},
    });
  };
};
