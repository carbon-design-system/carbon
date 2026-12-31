/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DatePicker } from './DatePicker';
import { DatePickerInput } from './DatePickerInput';

const mockTemporal = {
  PlainDate: {
    from(input) {
      const date =
        typeof input === 'string'
          ? new Date(`${input}T00:00:00.000Z`)
          : new Date(
              Date.UTC(input.year, input.month - 1, input.day, 0, 0, 0, 0)
            );

      return createPlainDate(date);
    },
    compare(a, b) {
      return a.toString().localeCompare(b.toString());
    },
  },
  Now: {
    plainDateISO() {
      return createPlainDate(new Date('2026-01-01T00:00:00.000Z'));
    },
  },
};

function createPlainDate(date) {
  const normalized = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );

  return {
    year: normalized.getUTCFullYear(),
    month: normalized.getUTCMonth() + 1,
    day: normalized.getUTCDate(),
    daysInMonth: new Date(
      Date.UTC(normalized.getUTCFullYear(), normalized.getUTCMonth() + 1, 0)
    ).getUTCDate(),
    toString() {
      const year = normalized.getUTCFullYear();
      const month = String(normalized.getUTCMonth() + 1).padStart(2, '0');
      const day = String(normalized.getUTCDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    with(dateLike) {
      return createPlainDate(
        new Date(
          Date.UTC(
            dateLike.year ?? normalized.getUTCFullYear(),
            (dateLike.month ?? normalized.getUTCMonth() + 1) - 1,
            dateLike.day ?? normalized.getUTCDate()
          )
        )
      );
    },
    add(duration) {
      const next = new Date(normalized);
      if (duration.years) {
        next.setUTCFullYear(next.getUTCFullYear() + duration.years);
      }
      if (duration.months) {
        next.setUTCMonth(next.getUTCMonth() + duration.months);
      }
      if (duration.days) {
        next.setUTCDate(next.getUTCDate() + duration.days);
      }
      return createPlainDate(next);
    },
    until(other) {
      const otherDate = new Date(`${other.toString()}T00:00:00.000Z`);
      const diffMs = otherDate.getTime() - normalized.getTime();
      return { days: Math.round(diffMs / 86400000) };
    },
  };
}

// Cast to `any` so TS doesn't infer a global `Temporal` declaration from this
// assignment's shape. An inferred declaration here collides with the real
// `Temporal.PlainDate` type used elsewhere and breaks declaration emit
// (TS4078 "private name") for any exported signature that references it.
/** @type {any} */ (globalThis).Temporal = mockTemporal;

describe('DatePicker v12 focus restoration', () => {
  it('returns focus to the input after selecting a date', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker datePickerType="single" closeOnSelect>
        <DatePickerInput id="single-date" labelText="Date input" />
      </DatePicker>
    );

    const dateInput = screen.getByLabelText('Date input');

    await user.click(dateInput);

    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();

    const dateButton = await screen.findByRole('button', {
      name: 'January 1, 2026',
    });

    await user.click(dateButton);

    await waitFor(() => {
      expect(document.activeElement).toBe(dateInput);
      expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
      expect(screen.queryByRole('button', { name: 'January 1, 2026' })).toBe(
        null
      );
    });
  });

  it('returns focus to the end input after selecting a range end date', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker datePickerType="range" closeOnSelect>
        <DatePickerInput id="range-start" labelText="Start date" />
        <DatePickerInput id="range-end" labelText="End date" />
      </DatePicker>
    );

    const startInput = screen.getByLabelText('Start date');
    const endInput = screen.getByLabelText('End date');

    await user.click(startInput);

    const startDateButton = await screen.findByRole('button', {
      name: 'January 1, 2026',
    });
    await user.click(startDateButton);

    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();

    await user.click(endInput);

    const endDateButton = await screen.findByRole('button', {
      name: 'January 2, 2026',
    });
    await user.click(endDateButton);

    await waitFor(() => {
      expect(document.activeElement).toBe(endInput);
      expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
      expect(screen.queryByRole('button', { name: 'January 2, 2026' })).toBe(
        null
      );
    });
  });

  it('reopens the calendar on first tab after selection closes it and moves focus into it on second tab', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <DatePicker datePickerType="single" closeOnSelect>
          <DatePickerInput id="single-date-tab-reopen" labelText="Date input" />
        </DatePicker>
        <button type="button">After date picker</button>
      </div>
    );

    const dateInput = screen.getByLabelText('Date input');

    await user.click(dateInput);

    const dateButton = await screen.findByRole('button', {
      name: 'January 1, 2026',
    });

    await user.click(dateButton);

    await waitFor(() => {
      expect(document.activeElement).toBe(dateInput);
      expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
    });

    await user.keyboard('{Tab}');

    await waitFor(() => {
      expect(document.activeElement).toBe(dateInput);
      expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();
    });

    await user.keyboard('{Tab}');

    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByRole('grid', { name: 'Calendar' })
      );
    });
  });

  it('does not trap focus: Tab from calendar closes the calendar and moves focus out of the date picker', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <div>
        <DatePicker datePickerType="single">
          <DatePickerInput id="single-date-tab-trap" labelText="Date input" />
        </DatePicker>
        <button type="button">After date picker</button>
      </div>
    );

    const dateInput = screen.getByLabelText('Date input');
    const afterButton = screen.getByRole('button', {
      name: 'After date picker',
    });

    // Tab onto the input — calendar opens
    await user.tab();
    expect(document.activeElement).toBe(dateInput);
    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();

    // Tab again — focus moves into the calendar grid
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole('grid', { name: 'Calendar' })
    );

    // Tab once more — the keydown handler activates the exit sentinel (sets
    // tabindex="0").  In jsdom, userEvent.tab() computes the next focusable
    // element before our keydown handler mutates the sentinel's tabindex, so it
    // falls back to body.  Simulate what the real browser does: deliver focus
    // to the sentinel that is now tabbable.
    await user.tab();

    const sentinel = container.querySelector('span[aria-hidden="true"]');
    expect(sentinel).toBeTruthy();
    // At this point the sentinel should have been activated by the keydown handler.
    expect(sentinel.tabIndex).toBe(0);

    // Deliver focus to sentinel — mirrors real browser Tab traversal. Wrapped in
    // `act` because focusing triggers a state-machine transition (a React update).
    act(() => {
      sentinel.focus();
    });

    await waitFor(() => {
      // Calendar must be closed.
      expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
      // Sentinel must have deactivated itself.
      expect(sentinel.tabIndex).toBe(-1);
      // Focus must NOT be on body or the date input.
      expect(document.activeElement).not.toBe(document.body);
      expect(document.activeElement).not.toBe(dateInput);
    });

    // The sentinel is now tabindex="-1" so the next Tab skips it and lands on afterButton.
    await user.tab();

    await waitFor(() => {
      expect(document.activeElement).toBe(afterButton);
    });
  });

  it('exit sentinel is rendered and starts with tabindex="-1"', () => {
    const { container } = render(
      <DatePicker datePickerType="single">
        <DatePickerInput id="sentinel-check" labelText="Date input" />
      </DatePicker>
    );

    // The sentinel is always in the DOM (even when calendar is closed).
    // It should be aria-hidden and have tabIndex -1 by default.
    const sentinel = container.querySelector(
      'span[aria-hidden="true"][tabindex="-1"]'
    );
    expect(sentinel).toBeTruthy();
  });

  describe('DatePicker v12 input click reopens calendar', () => {
    it('reopens the calendar when clicking the input after a date has been selected', async () => {
      const user = userEvent.setup();

      render(
        <DatePicker datePickerType="single" closeOnSelect>
          <DatePickerInput id="single-date-reopen" labelText="Date input" />
        </DatePicker>
      );

      const dateInput = screen.getByLabelText('Date input');

      // Step 1: Click input to open calendar
      await user.click(dateInput);
      expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();

      // Step 2: Select a date — calendar should close
      const dateButton = await screen.findByRole('button', {
        name: 'January 1, 2026',
      });
      await user.click(dateButton);

      await waitFor(() => {
        expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
      });

      // Step 3: Click the input again — calendar should reopen
      // The input already has focus, so only a click event fires (no onFocus)
      await user.click(dateInput);

      await waitFor(() => {
        expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();
      });
    });

    it('reopens the calendar when clicking the range start input after a full range has been selected', async () => {
      const user = userEvent.setup();

      render(
        <DatePicker datePickerType="range" closeOnSelect>
          <DatePickerInput id="range-reopen-start" labelText="Start date" />
          <DatePickerInput id="range-reopen-end" labelText="End date" />
        </DatePicker>
      );

      const startInput = screen.getByLabelText('Start date');

      // Step 1: Open calendar and select start date
      await user.click(startInput);
      const startDateButton = await screen.findByRole('button', {
        name: 'January 1, 2026',
      });
      await user.click(startDateButton);

      // Step 2: Select end date — calendar should close
      const endDateButton = await screen.findByRole('button', {
        name: 'January 2, 2026',
      });
      await user.click(endDateButton);

      await waitFor(() => {
        expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
      });

      // Step 3: Click the start input again — calendar should reopen
      await user.click(startInput);

      await waitFor(() => {
        expect(screen.getByRole('grid', { name: 'Calendar' })).toBeTruthy();
      });
    });
  });
});

describe('DatePicker v12 keyboard', () => {
  it('moves on with Tab from a simple picker, which opens no calendar', async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();

    render(
      <div>
        <DatePicker datePickerType="simple" onOpen={onOpen}>
          <DatePickerInput id="simple-tab" labelText="Date input" />
        </DatePicker>
        <button type="button">After date picker</button>
      </div>
    );

    await user.click(screen.getByLabelText('Date input'));

    expect(onOpen).not.toHaveBeenCalled();

    await user.keyboard('{Tab}');

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'After date picker' })
    );
  });

  it('moves on with Tab from a read-only picker', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <DatePicker datePickerType="single" readOnly>
          <DatePickerInput id="read-only-tab" labelText="Date input" />
        </DatePicker>
        <button type="button">After date picker</button>
      </div>
    );

    await user.click(screen.getByLabelText('Date input'));
    await user.keyboard('{Tab}');

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'After date picker' })
    );
  });

  it('moves on with Tab once readOnly is set while the input has focus', async () => {
    const user = userEvent.setup();
    const picker = (readOnly) => (
      <div>
        <DatePicker datePickerType="single" readOnly={readOnly}>
          <DatePickerInput id="late-read-only-tab" labelText="Date input" />
        </DatePicker>
        <button type="button">After date picker</button>
      </div>
    );
    const { rerender } = render(picker(false));

    await user.click(screen.getByLabelText('Date input'));
    await user.keyboard('{Escape}');
    rerender(picker(true));
    await user.keyboard('{Tab}');

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'After date picker' })
    );
  });

  it('returns focus to the input when Escape closes the calendar from inside it', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker datePickerType="single">
        <DatePickerInput id="single-escape" labelText="Date input" />
      </DatePicker>
    );

    const dateInput = screen.getByLabelText('Date input');

    await user.click(dateInput);
    await user.keyboard('{Tab}');

    expect(document.activeElement).toBe(
      screen.getByRole('grid', { name: 'Calendar' })
    );

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
    expect(document.activeElement).toBe(dateInput);
  });

  it('returns focus to the end input when Escape closes a calendar opened from it', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker datePickerType="range">
        <DatePickerInput id="range-escape-start" labelText="Start date" />
        <DatePickerInput id="range-escape-end" labelText="End date" />
      </DatePicker>
    );

    const endInput = screen.getByLabelText('End date');

    await user.click(endInput);
    await user.keyboard('{Tab}');

    expect(document.activeElement).toBe(
      screen.getByRole('grid', { name: 'Calendar' })
    );

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('grid', { name: 'Calendar' })).toBe(null);
    expect(document.activeElement).toBe(endInput);
  });
});
