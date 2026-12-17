/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '../test-utils/temporal-mock.js';
import { DatePickerStateMachine } from '../machine';
import { DatePickerEvent, DatePickerState } from '../states';

describe('DatePickerStateMachine closeOnSelect', () => {
  function openAndSelect(machine, isoDate) {
    machine.send(DatePickerEvent.INPUT_FOCUS, { inputType: 'from' });
    machine.send(DatePickerEvent.CALENDAR_OPEN);
    machine.send(DatePickerEvent.DATE_SELECT, {
      date: Temporal.PlainDate.from(isoDate),
    });
  }

  function openAndSelectRange(machine, startIso, endIso) {
    machine.send(DatePickerEvent.INPUT_FOCUS, { inputType: 'from' });
    machine.send(DatePickerEvent.CALENDAR_OPEN);
    machine.send(DatePickerEvent.RANGE_START_SELECT, {
      date: Temporal.PlainDate.from(startIso),
    });
    machine.send(DatePickerEvent.RANGE_END_SELECT, {
      date: Temporal.PlainDate.from(endIso),
    });
  }

  it('keeps the calendar open after DATE_SELECT when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-01-01');
  });

  it('allows selecting another date while open after closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');
    machine.send(DatePickerEvent.DATE_SELECT, {
      date: Temporal.PlainDate.from('2026-01-02'),
    });

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-01-02');
  });

  it('allows month navigation and another selection from DATE_SELECTED when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');
    expect(machine.getContext().isOpen).toBe(true);
    const monthBefore = machine.getContext().viewDate?.month;

    machine.send(DatePickerEvent.NEXT_MONTH);

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().viewDate?.month).toBe(monthBefore + 1);

    machine.send(DatePickerEvent.DATE_SELECT, {
      date: Temporal.PlainDate.from('2026-02-15'),
    });

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-02-15');
  });

  it('allows keyboard navigation from DATE_SELECTED when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
      viewDate: Temporal.PlainDate.from('2026-01-01'),
      focusedDate: Temporal.PlainDate.from('2026-01-01'),
    });

    openAndSelect(machine, '2026-01-01');
    machine.send(DatePickerEvent.ARROW_RIGHT);

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().focusedDate?.toString()).toBe('2026-01-02');

    machine.send(DatePickerEvent.PAGE_DOWN);

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().viewDate?.month).toBe(2);
  });

  it('closes on OUTSIDE_CLICK from DATE_SELECTED when the calendar stayed open', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');
    expect(machine.getContext().isOpen).toBe(true);

    machine.send(DatePickerEvent.OUTSIDE_CLICK);

    expect(machine.getState()).toBe(DatePickerState.IDLE);
    expect(machine.getContext().isOpen).toBe(false);
  });

  it('closes on ESCAPE_KEY from DATE_SELECTED when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');
    expect(machine.getContext().isOpen).toBe(true);

    machine.send(DatePickerEvent.ESCAPE_KEY);

    expect(machine.getState()).toBe(DatePickerState.FOCUSED);
    expect(machine.getContext().isOpen).toBe(false);
  });

  it('closes on TAB_KEY from DATE_SELECTED when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: false,
    });

    openAndSelect(machine, '2026-01-01');
    expect(machine.getContext().isOpen).toBe(true);

    machine.send(DatePickerEvent.TAB_KEY);

    expect(machine.getState()).toBe(DatePickerState.IDLE);
    expect(machine.getContext().isOpen).toBe(false);
  });

  it('closes the calendar on DATE_SELECT when closeOnSelect is true', () => {
    const machine = new DatePickerStateMachine({
      mode: 'single',
      closeOnSelect: true,
    });

    openAndSelect(machine, '2026-01-01');

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(false);
    expect(machine.getContext().shouldRestoreFocus).toBe(true);
  });

  it('keeps the calendar open after RANGE_END_SELECT when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'range',
      closeOnSelect: false,
    });

    openAndSelectRange(machine, '2026-01-01', '2026-01-05');

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-01-01');
    expect(machine.getContext().endDate?.toString()).toBe('2026-01-05');
    expect(machine.getContext().shouldRestoreFocus).toBe(false);
  });

  it('allows navigation and a new range after RANGE_END_SELECT when closeOnSelect is false', () => {
    const machine = new DatePickerStateMachine({
      mode: 'range',
      closeOnSelect: false,
    });

    openAndSelectRange(machine, '2026-01-01', '2026-01-05');
    expect(machine.getContext().isOpen).toBe(true);

    const monthBefore = machine.getContext().viewDate?.month;
    machine.send(DatePickerEvent.NEXT_MONTH);

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().viewDate?.month).toBe(monthBefore + 1);

    machine.send(DatePickerEvent.RANGE_START_SELECT, {
      date: Temporal.PlainDate.from('2026-02-10'),
    });

    expect(machine.getState()).toBe(DatePickerState.SELECTING_END);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-02-10');
    expect(machine.getContext().endDate).toBe(null);

    machine.send(DatePickerEvent.RANGE_END_SELECT, {
      date: Temporal.PlainDate.from('2026-02-20'),
    });

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(true);
    expect(machine.getContext().startDate?.toString()).toBe('2026-02-10');
    expect(machine.getContext().endDate?.toString()).toBe('2026-02-20');
  });

  it('closes the calendar on RANGE_END_SELECT when closeOnSelect is true', () => {
    const machine = new DatePickerStateMachine({
      mode: 'range',
      closeOnSelect: true,
    });

    openAndSelectRange(machine, '2026-01-01', '2026-01-05');

    expect(machine.getState()).toBe(DatePickerState.DATE_SELECTED);
    expect(machine.getContext().isOpen).toBe(false);
    expect(machine.getContext().shouldRestoreFocus).toBe(true);
    expect(machine.getContext().restoreFocusTo).toBe('to');
  });
});
