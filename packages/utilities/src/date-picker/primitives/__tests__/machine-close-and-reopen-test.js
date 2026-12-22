/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '../test-utils/temporal-mock.js';
import { DatePickerStateMachine } from '../machine';
import { DatePickerEvent, DatePickerState } from '../states';

const date = (day) => Temporal.PlainDate.from({ year: 2026, month: 1, day });

/**
 * A range picker with its start picked and the calendar still open.
 *
 * @param {object} context - Initial context overrides
 * @returns {DatePickerStateMachine} The machine, in SELECTING_END
 */
function pickRangeStart(context = {}) {
  const machine = new DatePickerStateMachine({ mode: 'range', ...context });

  machine.send(DatePickerEvent.INPUT_FOCUS, { inputType: 'from' });
  machine.send(DatePickerEvent.CALENDAR_OPEN);
  machine.send(DatePickerEvent.RANGE_START_SELECT, { date: date(1) });
  expect(machine.getState()).toBe(DatePickerState.SELECTING_END);

  return machine;
}

describe('DatePickerStateMachine closing and reopening', () => {
  it('closes the calendar on CALENDAR_CLOSE', () => {
    const machine = new DatePickerStateMachine({ mode: 'single' });

    machine.send(DatePickerEvent.INPUT_FOCUS, { inputType: 'from' });
    machine.send(DatePickerEvent.CALENDAR_OPEN);
    const context = machine.send(DatePickerEvent.CALENDAR_CLOSE);

    expect(machine.getState()).toBe(DatePickerState.FOCUSED);
    expect(context.isOpen).toBe(false);
  });

  it('closes the calendar on CALENDAR_CLOSE while picking a range end', () => {
    const machine = pickRangeStart();
    const context = machine.send(DatePickerEvent.CALENDAR_CLOSE);

    expect(machine.getState()).toBe(DatePickerState.FOCUSED);
    expect(context.isOpen).toBe(false);
    expect(context.startDate.toString()).toBe('2026-01-01');
  });

  it('closes the calendar on an outside click while picking a range end', () => {
    const machine = pickRangeStart();
    const context = machine.send(DatePickerEvent.OUTSIDE_CLICK);

    expect(machine.getState()).toBe(DatePickerState.IDLE);
    expect(context.isOpen).toBe(false);
    expect(context.isFocused).toBe(false);
  });

  it.each([
    ['Escape', DatePickerEvent.ESCAPE_KEY, DatePickerEvent.CALENDAR_OPEN],
    [
      'an outside click',
      DatePickerEvent.OUTSIDE_CLICK,
      DatePickerEvent.CALENDAR_ICON_CLICK,
    ],
  ])(
    'resumes picking the range end when reopened after %s',
    (_, closeEvent, openEvent) => {
      const machine = pickRangeStart();

      machine.send(closeEvent);
      if (openEvent === DatePickerEvent.CALENDAR_OPEN) {
        machine.send(DatePickerEvent.INPUT_FOCUS, { inputType: 'from' });
      }
      const opened = machine.send(openEvent);

      expect(machine.getState()).toBe(DatePickerState.SELECTING_END);
      expect(opened.isOpen).toBe(true);

      const context = machine.send(DatePickerEvent.RANGE_END_SELECT, {
        date: date(5),
      });

      expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
      expect(context.startDate.toString()).toBe('2026-01-01');
      expect(context.endDate.toString()).toBe('2026-01-05');
    }
  );

  it('opens a finished range in CALENDAR_OPEN', () => {
    const machine = new DatePickerStateMachine({
      mode: 'range',
      startDate: date(1),
      endDate: date(5),
    });

    machine.send(DatePickerEvent.CALENDAR_ICON_CLICK);

    expect(machine.getState()).toBe(DatePickerState.CALENDAR_OPEN);
  });

  it.each([
    ['read-only', { isReadonly: true }],
    ['disabled', { isDisabled: true }],
  ])(
    'does not reopen a range with only its start picked once it is %s',
    (_, update) => {
      const focused = pickRangeStart();

      focused.send(DatePickerEvent.ESCAPE_KEY);
      focused.updateContext(update);

      expect(focused.send(DatePickerEvent.CALENDAR_OPEN).isOpen).toBe(false);
      expect(focused.send(DatePickerEvent.CALENDAR_ICON_CLICK).isOpen).toBe(
        false
      );
      expect(focused.getState()).toBe(DatePickerState.FOCUSED);

      const idle = pickRangeStart();

      idle.send(DatePickerEvent.OUTSIDE_CLICK);
      idle.updateContext(update);

      expect(idle.send(DatePickerEvent.CALENDAR_ICON_CLICK).isOpen).toBe(false);
      expect(idle.getState()).toBe(DatePickerState.IDLE);
    }
  );
});
