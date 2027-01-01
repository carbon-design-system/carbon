/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { createRef, useState } from 'react';
import DatePicker from './DatePicker';
import DatePickerInput from '../DatePickerInput';
import { act, render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AILabel } from '../AILabel';
import Modal from '../Modal';
import { FormContext } from '../FluidForm';

const prefix = 'cds';

describe('DatePicker', () => {
  it('should warn without throwing for interactive content in DatePickerInput labelText', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(() => {
      render(
        <DatePickerInput
          id="date-picker-input-id"
          labelText={
            <>
              Date Picker label <button type="button">Help</button>
            </>
          }
        />
      );
    }).not.toThrow();

    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        'Warning: The DatePickerInput component `labelText` prop must have no interactive content'
      )
    );

    spy.mockRestore();
  });

  it('should allow non-interactive content in DatePickerInput labelText', () => {
    expect(() => {
      render(
        <DatePickerInput
          id="date-picker-input-id"
          labelText={
            <>
              Date Picker label <span>additional label content</span>
            </>
          }
        />
      );
    }).not.toThrow();
  });

  it('should add extra classes that are passed via className', () => {
    render(
      <DatePicker
        onChange={() => {}}
        className="custom-class"
        dateFormat="m/d/Y"
        data-testid="datePicker-1">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );

    expect(screen.getByTestId('datePicker-1')).toHaveClass('custom-class');
  });

  it('should add the correct class when type "simple" is passed as a prop', () => {
    render(
      <DatePicker
        onChange={() => {}}
        dateFormat="m/d/Y"
        datePickerType="simple">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
      </DatePicker>
    );

    expect(
      document.querySelector(`.${prefix}--date-picker--simple`)
    ).toBeInTheDocument();
  });

  it('should add the correct class when type "single" is passed as a prop', () => {
    render(
      <DatePicker
        onChange={() => {}}
        dateFormat="m/d/Y"
        datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
      </DatePicker>
    );

    expect(
      document.querySelector(`.${prefix}--date-picker--single`)
    ).toBeInTheDocument();
  });

  it('should add the correct class when type "range" is passed as a prop', () => {
    render(
      <DatePicker onChange={() => {}} dateFormat="m/d/Y" datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );

    expect(
      document.querySelector(`.${prefix}--date-picker--range`)
    ).toBeInTheDocument();
  });

  it('should add the date format as expected', () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        value="01/01/2022"
        dateFormat="Y/m/d">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="yyyy/mm/dd"
          labelText="Date Picker label"
        />
      </DatePicker>
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '2022/01/01'
    );
  });

  it('has the value as expected', () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        value="01/03/2018">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-value"
        />
      </DatePicker>
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/03/2018'
    );
  });

  it('should accept a `ref` for the outermost element', () => {
    const ref = jest.fn();
    const { container } = render(<DatePicker ref={ref} />);

    expect(ref).toHaveBeenCalledWith(container.firstChild);
  });

  it('should update the flatpickr instance when `disable`, `enable`, and `inline` props change', () => {
    const ref = createRef();
    const disable = ['01/20/2025'];
    const enable = ['01/21/2025'];
    const { rerender } = render(
      <DatePicker ref={ref} datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    const setSpy = jest.spyOn(ref.current.calendar, 'set');

    setSpy.mockClear();

    rerender(
      <DatePicker
        ref={ref}
        datePickerType="single"
        disable={disable}
        enable={enable}
        inline>
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    expect(setSpy).toHaveBeenCalledWith('disable', disable);
    expect(setSpy).toHaveBeenCalledWith('enable', enable);
    expect(setSpy).toHaveBeenCalledWith('inline', true);
  });

  it('should respect decorator prop', () => {
    render(
      <DatePickerInput
        id="date-picker-input-id-start"
        placeholder="mm/dd/yyyy"
        labelText="Date Picker label"
        data-testid="input-value"
        decorator={<AILabel />}
      />
    );

    expect(screen.getByRole('button')).toHaveClass(
      `${prefix}--ai-label__button`
    );
  });

  it('should respect deprecated slug prop', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <DatePickerInput
        id="date-picker-input-id-start"
        placeholder="mm/dd/yyyy"
        labelText="Date Picker label"
        data-testid="input-value"
        slug={<AILabel />}
      />
    );

    expect(screen.getByRole('button')).toHaveClass(
      `${prefix}--ai-label__button`
    );
    spy.mockRestore();
  });

  describe('accessibility', () => {
    it('associates helper text with the input using aria-describedby', () => {
      render(
        <DatePickerInput
          id="date-picker-input-helper"
          labelText="Date Picker label"
          helperText="Helpful text"
        />
      );

      const input = screen.getByLabelText('Date Picker label');
      const helperText = screen.getByText('Helpful text');

      expect(input).toHaveAttribute('aria-describedby', helperText.id);
    });

    it('associates invalid text with the input and marks input as invalid', () => {
      render(
        <DatePickerInput
          id="date-picker-input-invalid"
          labelText="Date Picker label"
          invalid
          invalidText="Invalid date"
        />
      );

      const input = screen.getByLabelText('Date Picker label');
      const invalidText = screen.getByText('Invalid date');

      expect(input).toHaveAttribute('aria-describedby', invalidText.id);
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('associates warning text with the input using aria-describedby', () => {
      render(
        <DatePickerInput
          id="date-picker-input-warn"
          labelText="Date Picker label"
          warn
          warnText="Warning message"
        />
      );

      const input = screen.getByLabelText('Date Picker label');
      const warnText = screen.getByText('Warning message');

      expect(input).toHaveAttribute('aria-describedby', warnText.id);
    });
  });

  it('should respect parseDate prop', async () => {
    const parseDate = jest.fn();
    parseDate.mockReturnValue(new Date('1989/01/20'));
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        parseDate={parseDate}>
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-value"
        />
      </DatePicker>
    );
    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '01/20/1989{enter}'
    );
    expect(parseDate).toHaveBeenCalled();
  });

  it('should call onChange when a complete valid date is typed', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker onChange={onChange} datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    const input = screen.getByLabelText('Date Picker label');
    await userEvent.type(input, '01/20/1989');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0][0]).toEqual(new Date('1989/01/20'));
    expect(onChange.mock.calls[0][1]).toBe('01/20/1989');

    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should call onChange when a previously typed date is typed after selecting another date', async () => {
    const onChange = jest.fn();
    const ref = createRef();
    render(
      <DatePicker ref={ref} onChange={onChange} datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    const input = screen.getByLabelText('Date Picker label');
    await userEvent.type(input, '01/23/1989');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1]).toBe('01/23/1989');

    ref.current.calendar.setDate('01/24/1989', true, 'm/d/Y');

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][1]).toBe('01/24/1989');

    fireEvent.input(input, {
      target: {
        value: '01/23/1989',
      },
    });

    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange.mock.calls[2][0][0]).toEqual(new Date('1989/01/23'));
    expect(onChange.mock.calls[2][1]).toBe('01/23/1989');
  });

  it('should call onChange when a complete valid custom format date is typed', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        onChange={onChange}
        datePickerType="single"
        dateFormat="d.m.Y">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="dd.mm.yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '20.01.1989'
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0][0]).toEqual(new Date('1989/01/20'));
    expect(onChange.mock.calls[0][1]).toBe('20.01.1989');
  });

  it('should call onChange when a complete valid variable-width custom format date is typed', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        onChange={onChange}
        datePickerType="single"
        dateFormat="n/j/Y">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="m/d/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '1/2/1989'
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0][0]).toEqual(new Date('1989/01/02'));
    expect(onChange.mock.calls[0][1]).toBe('1/2/1989');
  });

  it('should not call onChange for invalid typed custom format dates', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        onChange={onChange}
        datePickerType="single"
        dateFormat="d/m/Y">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="dd/mm/yyyy"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '34/34/3434'
    );

    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ['disable', { disable: ['01/20/1989'] }],
    ['enable', { enable: ['01/21/1989'] }],
    ['minDate', { minDate: '01/21/1989' }],
    ['maxDate', { maxDate: '01/19/1989' }],
  ])(
    'should not call onChange when a typed date is rejected by `%s`',
    async (_propName, datePickerProps) => {
      const onChange = jest.fn();
      render(
        <DatePicker
          {...datePickerProps}
          onChange={onChange}
          datePickerType="single">
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
          />
        </DatePicker>
      );

      await userEvent.type(
        screen.getByLabelText('Date Picker label'),
        '01/20/1989'
      );

      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('invalid date month/day is correctly parsed when using the default format', async () => {
    render(
      <DatePicker onChange={() => {}} datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-value"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');

    // Invalid month
    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '99/20/1989{enter}'
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/20/1989'
    );
    await userEvent.clear(screen.getByLabelText('Date Picker label'));

    // Invalid day
    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '01/99/1989{enter}'
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/01/1989'
    );
    await userEvent.clear(screen.getByLabelText('Date Picker label'));

    // Invalid month and day
    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '99/99/1989{enter}'
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/01/1989'
    );
    await userEvent.clear(screen.getByLabelText('Date Picker label'));

    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');
  });

  it('invalid date month/day is parsed by flatpickr when using a custom format', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        dateFormat="d/m/Y">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-value"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '34/34/3434{enter}'
    );
    // More on how this value is calculated by flatpickr:
    // https://github.com/carbon-design-system/carbon/issues/15432#issuecomment-1967447677
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '03/10/3436'
    );
    await userEvent.clear(screen.getByLabelText('Date Picker label'));
  });

  it('the input is cleared when given a completely invalid date', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <DatePicker onChange={() => {}} datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-value"
        />
      </DatePicker>
    );

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      'a1/0a/a999{enter}'
    );
    expect(warn).toHaveBeenCalled();
    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');
    warn.mockRestore();
  });

  it('should not show any error text when both invalid and warn are false in fluid mode', () => {
    render(
      <FormContext.Provider value={{ isFluid: true }}>
        <DatePicker datePickerType="single" invalid={false} warn={false}>
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            invalidText="Invalid date"
            warnText="Warning message"
          />
        </DatePicker>
      </FormContext.Provider>
    );
    expect(screen.queryByText('Invalid date')).not.toBeInTheDocument();
    expect(screen.queryByText('Warning message')).not.toBeInTheDocument();
  });

  describe('Invalid and Warning States with Disabled/ReadOnly', () => {
    it('should not show invalid state when disabled', () => {
      render(
        <DatePicker datePickerType="single">
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            invalid={true}
            invalidText="Invalid date"
            disabled={true}
          />
        </DatePicker>
      );

      expect(screen.queryByText('Invalid date')).not.toBeInTheDocument();
      expect(
        document.querySelector(`.${prefix}--date-picker__icon--invalid`)
      ).not.toBeInTheDocument();
    });

    it('should not show warning state when disabled', () => {
      render(
        <DatePicker datePickerType="single">
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            warn={true}
            warnText="Warning message"
            disabled={true}
          />
        </DatePicker>
      );

      expect(screen.queryByText('Warning message')).not.toBeInTheDocument();
      expect(
        document.querySelector(`.${prefix}--date-picker__icon--warn`)
      ).not.toBeInTheDocument();
    });

    it('should not show invalid state when readOnly', () => {
      render(
        <DatePicker datePickerType="single" readOnly={true}>
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            invalid={true}
            invalidText="Invalid date"
          />
        </DatePicker>
      );

      expect(screen.queryByText('Invalid date')).not.toBeInTheDocument();
      expect(
        document.querySelector(`.${prefix}--date-picker__icon--invalid`)
      ).not.toBeInTheDocument();
    });

    it('should not show warning state when readOnly', () => {
      render(
        <DatePicker datePickerType="single" readOnly={true}>
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            warn={true}
            warnText="Warning message"
          />
        </DatePicker>
      );

      expect(screen.queryByText('Warning message')).not.toBeInTheDocument();
      expect(
        document.querySelector(`.${prefix}--date-picker__icon--warn`)
      ).not.toBeInTheDocument();
    });

    it('should preserve invalid state from DatePickerInput when DatePicker is not invalid', () => {
      render(
        <DatePicker datePickerType="single">
          <DatePickerInput
            id="date-picker-input-id-start"
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            invalid
            invalidText="Invalid date"
          />
        </DatePicker>
      );

      expect(screen.getByText('Invalid date')).toBeInTheDocument();
      expect(screen.getByLabelText('Date Picker label')).toHaveAttribute(
        'data-invalid',
        'true'
      );
    });
  });
});

describe('Simple date picker', () => {
  it('should not initialize a calendar', () => {
    render(
      <DatePicker
        onChange={() => {}}
        dateFormat="m/d/Y"
        datePickerType="simple">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
      </DatePicker>
    );

    expect(screen.queryByRole('application')).not.toBeInTheDocument();
  });

  it('should set the native input as readOnly', () => {
    render(
      <DatePicker datePickerType="simple" readOnly>
        <DatePickerInput
          id="date-picker-input-id-simple"
          labelText="Deadline"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Deadline')).toHaveAttribute('readonly');
  });

  it('should update the input value when a controlled simple date value changes', () => {
    const { rerender } = render(
      <DatePicker datePickerType="simple" value="01/14/2025">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Start date')).toHaveValue('01/14/2025');

    rerender(
      <DatePicker datePickerType="simple" value="02/14/2025">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Start date')).toHaveValue('02/14/2025');
  });

  it('should remove the calendar if changed from another type to simple', () => {
    const { rerender } = render(
      <DatePicker datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.getByRole('application')).toBeInTheDocument();
    rerender(
      <DatePicker datePickerType="simple">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
  });

  describe('react.lazy', () => {
    let cleanup;
    let render;
    let screen;
    let waitForElementToBeRemoved;
    let LazyDatePicker;
    let LazyDatePickerInput;

    beforeEach(() => {
      jest.resetModules();
      cleanup = require('@testing-library/react/pure').cleanup;
      render = require('@testing-library/react/pure').render;
      screen = require('@testing-library/react/pure').screen;
      waitForElementToBeRemoved =
        require('@testing-library/react/pure').waitForElementToBeRemoved;
    });

    afterEach(() => {
      cleanup();
    });

    it('should initialize a calendar when using react.lazy', async () => {
      LazyDatePicker = React.lazy(() => import('./DatePicker'));
      LazyDatePickerInput = React.lazy(() => import('../DatePickerInput'));

      render(
        <React.Suspense fallback="Loading">
          <LazyDatePicker datePickerType="single">
            <LazyDatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-simple"
            />
          </LazyDatePicker>
        </React.Suspense>
      );

      await waitForElementToBeRemoved(() => screen.queryByText('Loading'));

      const labeledElement = await screen.findByLabelText(
        'Date Picker label',
        {},
        { timeout: 5000 }
      );
      expect(labeledElement).toBeInTheDocument();

      const input = screen.getByRole('textbox');

      expect(screen.getByRole('application')).not.toHaveClass('open');
      await userEvent.click(input);
      expect(screen.getByRole('application')).toHaveClass('open');
    });
  });
});

describe('Single date picker', () => {
  it('should not initialize a calendar without an input', () => {
    render(<DatePicker datePickerType="single" />);

    expect(screen.queryByRole('application')).not.toBeInTheDocument();
  });

  it('should initialize a calendar', () => {
    render(
      <DatePicker
        onChange={() => {}}
        dateFormat="m/d/Y"
        datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('should include the weekday in the calendar day aria-label', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        value="04/15/2026">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));

    expect(
      screen.getByLabelText('Wednesday, April 15, 2026')
    ).toBeInTheDocument();
  });

  it('should update the calendar classnames when open', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        dateFormat="m/d/Y"
        datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
      </DatePicker>
    );

    const input = document.querySelector(`.${prefix}--date-picker__input`);

    expect(screen.getByRole('application')).not.toHaveClass('open');
    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');
  });

  it('should add the calendar if changed from simple type to single', () => {
    const { rerender } = render(
      <DatePicker datePickerType="simple">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    rerender(
      <DatePicker datePickerType="single">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('should support controlled value', async () => {
    const DatePickerExample = () => {
      const [date, setDate] = useState();
      return (
        <>
          <DatePicker
            datePickerType="single"
            value={date}
            onChange={(value) => {
              setDate(value);
            }}>
            <DatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-simple"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => {
              setDate('');
            }}>
            clear
          </button>
        </>
      );
    };

    render(<DatePickerExample />);
    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');

    await userEvent.type(
      screen.getByLabelText('Date Picker label'),
      '01/20/1989{enter}'
    );
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/20/1989'
    );

    await userEvent.click(screen.getByText('clear'));
    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');
  });

  it('should update the visible month when controlled value changes while calendar is open', async () => {
    const ref = createRef();
    const DatePickerExample = () => {
      const [date, setDate] = useState('03/16/2026');
      return (
        <>
          <DatePicker
            ref={ref}
            datePickerType="single"
            value={date}
            onChange={() => {}}>
            <DatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-controlled-month"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => {
              setDate('01/01/2026');
            }}>
            set January
          </button>
        </>
      );
    };

    render(<DatePickerExample />);
    const input = screen.getByLabelText('Date Picker label');

    await userEvent.click(input);
    await userEvent.click(screen.getByText('set January'));

    const monthElement = document.querySelector(
      '.flatpickr-current-month .cur-month'
    );

    expect(input).toHaveValue('01/01/2026');
    expect(ref.current.calendar.currentMonth).toBe(0);
    expect(ref.current.calendar.currentYear).toBe(2026);
    expect(monthElement).toHaveTextContent('January');
  });

  it('should not call onChange when controlled value changes externally', async () => {
    const onChange = jest.fn();
    const DatePickerExample = () => {
      const [date, setDate] = useState('03/16/2026');
      return (
        <>
          <DatePicker datePickerType="single" value={date} onChange={onChange}>
            <DatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-controlled-on-change"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => {
              setDate('01/01/2026');
            }}>
            set January
          </button>
        </>
      );
    };

    render(<DatePickerExample />);

    await userEvent.click(screen.getByLabelText('Date Picker label'));
    await userEvent.click(screen.getByText('set January'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should navigate from the externally controlled month after controlled value changes', async () => {
    const ref = createRef();
    const DatePickerExample = () => {
      const [date, setDate] = useState('03/16/2026');
      return (
        <>
          <DatePicker
            ref={ref}
            datePickerType="single"
            value={date}
            onChange={() => {}}>
            <DatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-controlled-navigation"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => {
              setDate('01/01/2026');
            }}>
            set January
          </button>
        </>
      );
    };

    render(<DatePickerExample />);

    await userEvent.click(screen.getByLabelText('Date Picker label'));
    await userEvent.click(screen.getByText('set January'));

    const nextMonthButton = document.querySelector('.flatpickr-next-month');
    await userEvent.click(nextMonthButton);

    const monthElement = document.querySelector(
      '.flatpickr-current-month .cur-month'
    );

    expect(ref.current.calendar.currentMonth).toBe(1);
    expect(ref.current.calendar.currentYear).toBe(2026);
    expect(monthElement).toHaveTextContent('February');
  });

  it('should clear calendar when value is set to null', async () => {
    const DatePickerExample = () => {
      const [date, setDate] = useState('01/20/1989');
      return (
        <>
          <DatePicker
            datePickerType="single"
            value={date}
            onChange={(value) => {
              setDate(value);
            }}>
            <DatePickerInput
              placeholder="mm/dd/yyyy"
              labelText="Date Picker label"
              id="date-picker-simple"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => {
              setDate(null);
            }}>
            clear
          </button>
        </>
      );
    };

    render(<DatePickerExample />);
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/20/1989'
    );

    await userEvent.click(screen.getByText('clear'));
    expect(screen.getByLabelText('Date Picker label')).toHaveValue('');
  });

  it('should respect closeOnSelect prop', async () => {
    const DatePickerExample = () => {
      const [date, setDate] = useState();
      return (
        <DatePicker
          datePickerType="single"
          value={date}
          closeOnSelect={false}
          minDate="11/25/2023"
          maxDate="11/28/2023"
          onChange={(value) => {
            setDate(value);
          }}>
          <DatePickerInput
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            id="date-picker-simple"
          />
        </DatePicker>
      );
    };
    render(<DatePickerExample />);
    const input = screen.getByLabelText('Date Picker label');
    expect(screen.getByRole('application')).not.toHaveClass('open');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');

    const belowMinDate = document.querySelector(
      '[aria-label="Sunday, November 26, 2023"]'
    );
    await userEvent.click(belowMinDate);

    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '11/26/2023'
    );
    expect(screen.getByRole('application')).toHaveClass('open');
  });

  it('should reopen the calendar on click after pressing Enter in the input', async () => {
    render(
      <DatePicker datePickerType="single">
        <DatePickerInput
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          id="date-picker-enter-reopen"
        />
      </DatePicker>
    );
    const input = screen.getByLabelText('Date Picker label');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');

    await userEvent.type(input, '01/20/1989{Enter}');
    expect(screen.getByRole('application')).not.toHaveClass('open');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');
  });

  it('should reopen the calendar on click after pressing Escape in the input', async () => {
    render(
      <DatePicker datePickerType="single">
        <DatePickerInput
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          id="date-picker-escape-reopen"
        />
      </DatePicker>
    );
    const input = screen.getByLabelText('Date Picker label');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');

    await userEvent.keyboard('{escape}');
    expect(screen.getByRole('application')).not.toHaveClass('open');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');
  });

  it('should not call `onClose` when Escape is pressed on a closed calendar', async () => {
    const onClose = jest.fn();
    render(
      <DatePicker datePickerType="single" onClose={onClose}>
        <DatePickerInput
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          id="date-picker-escape-closed"
        />
      </DatePicker>
    );
    const input = screen.getByLabelText('Date Picker label');

    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');

    await userEvent.keyboard('{escape}');
    expect(screen.getByRole('application')).not.toHaveClass('open');
    expect(onClose).toHaveBeenCalledTimes(1);

    await userEvent.keyboard('{escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should close only the calendar on Escape inside a modal', async () => {
    const onRequestClose = jest.fn();
    render(
      <Modal
        open
        passiveModal
        modalHeading="Modal heading"
        onRequestClose={onRequestClose}>
        <DatePicker datePickerType="single">
          <DatePickerInput
            id="date-picker-escape-modal"
            labelText="Date Picker label"
          />
        </DatePicker>
      </Modal>
    );
    const input = screen.getByLabelText('Date Picker label');
    const calendar = screen.getByRole('application');

    await userEvent.click(input);
    expect(calendar).toHaveClass('open');
    await userEvent.keyboard('{escape}');
    expect(calendar).not.toHaveClass('open');
    expect(onRequestClose).not.toHaveBeenCalled();

    await userEvent.click(input);
    await userEvent.tab();
    expect(document.activeElement).toHaveClass('flatpickr-day');
    // Flatpickr reads `keyCode`, which `userEvent` leaves at 0
    fireEvent.keyDown(document.activeElement, { key: 'Escape', keyCode: 27 });
    expect(calendar).not.toHaveClass('open');
    expect(onRequestClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{escape}');
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it('should close the calendar on Escape when `allowInput` is false', async () => {
    render(
      <DatePicker datePickerType="single" allowInput={false}>
        <DatePickerInput
          id="date-picker-escape-no-input"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    const input = screen.getByLabelText('Date Picker label');
    await userEvent.click(input);
    expect(screen.getByRole('application')).toHaveClass('open');

    // A native dialog closes on an Escape whose keydown isn't prevented
    expect(fireEvent.keyDown(input, { key: 'Escape', keyCode: 27 })).toBe(
      false
    );
    expect(screen.getByRole('application')).not.toHaveClass('open');
  });

  it('should close the calendar on Escape in the end input of a range', async () => {
    render(
      <DatePicker datePickerType="range">
        <DatePickerInput id="date-picker-escape-start" labelText="Start date" />
        <DatePickerInput id="date-picker-escape-end" labelText="End date" />
      </DatePicker>
    );
    const end = screen.getByLabelText('End date');

    await userEvent.click(end);
    expect(screen.getByRole('application')).toHaveClass('open');

    expect(fireEvent.keyDown(end, { key: 'Escape', keyCode: 27 })).toBe(false);
    expect(screen.getByRole('application')).not.toHaveClass('open');
  });

  it('should not open the calendar on ArrowDown when `readOnly` is true', async () => {
    const onOpen = jest.fn();
    render(
      <DatePicker datePickerType="single" readOnly onOpen={onOpen}>
        <DatePickerInput
          id="date-picker-arrow-down-readonly"
          labelText="Date Picker label"
        />
      </DatePicker>
    );

    await userEvent.tab();
    expect(screen.getByLabelText('Date Picker label')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('application')).not.toHaveClass('open');
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('should close the calendar on a click outside after Escape and Tab', async () => {
    const onOpen = jest.fn();
    render(
      <>
        <DatePicker datePickerType="single" onOpen={onOpen}>
          <DatePickerInput
            placeholder="mm/dd/yyyy"
            labelText="Date Picker label"
            id="date-picker-escape-tab"
          />
        </DatePicker>
        <button type="button">Outside</button>
      </>
    );
    const input = screen.getByLabelText('Date Picker label');
    const calendar = screen.getByRole('application');

    await userEvent.click(input);
    await userEvent.keyboard('{escape}');
    expect(calendar).not.toHaveClass('open');

    await userEvent.tab();
    expect(calendar).toHaveClass('open');
    expect(onOpen).toHaveBeenCalledTimes(2);

    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(calendar).not.toHaveClass('open');
  });

  it('should close calendar with single type on focus loss', async () => {
    const onClose = jest.fn();
    render(
      <DatePicker datePickerType="single" onClose={onClose}>
        <DatePickerInput id="input-id" labelText="Date input" />
      </DatePicker>
    );

    const dateInput = screen.getByLabelText('Date input');

    // close on pressing TAB from calendar
    expect(document.body).toHaveFocus();
    await userEvent.tab();
    expect(dateInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass(`flatpickr-day`);
    await userEvent.tab();
    expect(document.body).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);

    // close on pressing SHIFT+TAB from date input
    await userEvent.tab();
    expect(dateInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass(`flatpickr-day`);
    await userEvent.tab({ shift: true });
    expect(dateInput).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(document.body).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('should keep native tab navigation when `readOnly` is true', async () => {
    render(
      <>
        <DatePicker datePickerType="single" readOnly>
          <DatePickerInput id="readonly-input-id" labelText="Read only input" />
        </DatePicker>
        <button data-testid="next-focus-target" type="button">
          Next focus target
        </button>
      </>
    );

    const dateInput = screen.getByLabelText('Read only input');
    const nextFocusTarget = screen.getByTestId('next-focus-target');
    const calendar = screen.getByRole('application');

    expect(calendar).not.toHaveClass('open');
    expect(document.body).toHaveFocus();
    await userEvent.tab();
    expect(dateInput).toHaveFocus();
    expect(calendar).not.toHaveClass('open');
    await userEvent.tab();
    expect(nextFocusTarget).toHaveFocus();
    expect(calendar).not.toHaveClass('open');
  });

  it('should remove the calendar keydown listener on unmount', () => {
    const ref = createRef();
    const { unmount } = render(
      <DatePicker ref={ref} datePickerType="single">
        <DatePickerInput id="input-id" labelText="Date input" />
      </DatePicker>
    );

    const removeEventListenerSpy = jest.spyOn(
      ref.current.calendar.calendarContainer,
      'removeEventListener'
    );

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'keydown',
      expect.any(Function),
      undefined
    );
  });
});

describe('Range date picker', () => {
  it('should not fire onChange handler when clicking outside the datepicker in range mode', () => {
    const handleChange = jest.fn();
    const { getByLabelText } = render(
      <DatePicker
        onChange={handleChange}
        dateFormat="m/d/Y"
        datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );
    const startDateInput = getByLabelText('Start date');
    const endDateInput = getByLabelText('End date');
    // Change the dates
    fireEvent.change(startDateInput, { target: { value: '01/01/2023' } });
    fireEvent.change(endDateInput, { target: { value: '01/07/2023' } });
    // Simulate a click event outside the datepicker
    fireEvent.click(document.body);
    fireEvent.focus(startDateInput);
    fireEvent.click(document.body);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should render the children as expected', () => {
    render(
      <DatePicker onChange={() => {}} dateFormat="m/d/Y" datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );

    expect(screen.getByLabelText('Start date')).toBeInTheDocument();
    expect(screen.getByLabelText('End date')).toBeInTheDocument();
  });

  it('should respect readOnly prop', async () => {
    const onChange = jest.fn();
    const onClick = jest.fn();

    render(
      <DatePicker
        dateFormat="m/d/Y"
        onClick={onClick}
        onChange={onChange}
        datePickerType="range"
        readOnly={true}>
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          labelText="End date"
        />
      </DatePicker>
    );

    // Click events should fire
    const theStart = screen.getByLabelText('Start date');
    await userEvent.click(theStart);
    expect(onClick).toHaveBeenCalledTimes(1);
    const theEnd = screen.getByLabelText('End date');
    await userEvent.click(theEnd);
    expect(onClick).toHaveBeenCalledTimes(2);

    await userEvent.type(theStart, '01/01/2018{tab}'); // should not be possible to type
    await userEvent.type(theEnd, '02/02/2018{enter}'); // should not be possible to type

    expect(onChange).toHaveBeenCalledTimes(0);
  });

  it('should prioritize disabled over readOnly on standalone DatePickerInput when both are true', () => {
    render(
      <DatePickerInput
        id="date-picker-input-standalone"
        placeholder="mm/dd/yyyy"
        labelText="Date Picker label"
        disabled={true}
        readOnly={true}
      />
    );

    const input = screen.getByLabelText('Date Picker label');
    expect(input).toHaveAttribute('disabled', '');
    expect(input.disabled).toBe(true);
    expect(input.readOnly).toBe(false);

    const label = screen.getByText('Date Picker label');
    expect(label).toHaveClass(`${prefix}--label--disabled`);
    expect(label).not.toHaveClass(`${prefix}--label--readonly`);
  });

  it('should work with ISO 8601 format or others', async () => {
    const onChange = jest.fn();

    render(
      <DatePicker dateFormat="Y-m-d" onChange={onChange} datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          labelText="End date"
        />
      </DatePicker>
    );
    const theStart = screen.getByLabelText('Start date');
    const theEnd = screen.getByLabelText('End date');

    await userEvent.type(theStart, '2023-01-05{enter}');
    await userEvent.type(theEnd, '2023-01-19{enter}');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('application')).not.toHaveClass('open');
    await userEvent.click(theEnd);
    expect(screen.getByRole('application')).toHaveClass('open');
    await userEvent.keyboard('{escape}');
    expect(screen.getByRole('application')).not.toHaveClass('open');
    await userEvent.click(theEnd);
    expect(screen.getByRole('application')).toHaveClass('open');
  });

  it('should respect closeOnSelect prop in range mode when pressing Enter', async () => {
    const onClose = jest.fn();
    render(
      <DatePicker
        dateFormat="Y-m-d"
        closeOnSelect={false}
        onClose={onClose}
        onChange={() => {}}
        datePickerType="range">
        <DatePickerInput
          id="start-date-input-close-on-select"
          labelText="Start date"
        />
        <DatePickerInput
          id="end-date-input-close-on-select"
          labelText="End date"
        />
      </DatePicker>
    );

    const start = screen.getByLabelText('Start date');
    const end = screen.getByLabelText('End date');

    await userEvent.type(start, '2023-01-05{enter}');
    await userEvent.type(end, '2023-01-19{enter}');

    expect(screen.getByRole('application')).toHaveClass('open');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should move focus on first click outside after Enter on end date input', async () => {
    render(
      <>
        <DatePicker
          dateFormat="Y-m-d"
          onChange={() => {}}
          datePickerType="range">
          <DatePickerInput id="start-date-input-id" labelText="Start date" />
          <DatePickerInput id="end-date-input-id" labelText="End date" />
        </DatePicker>
        <input id="outside-input-id" aria-label="Outside input" />
      </>
    );

    const end = screen.getByLabelText('End date');
    const outside = screen.getByLabelText('Outside input');

    await userEvent.click(end);
    await userEvent.type(end, '2026-02-15{enter}');
    await userEvent.click(outside);

    expect(outside).toHaveFocus();
  });

  const clickOutsideTypedRange = async () => {
    render(
      <>
        <DatePicker
          dateFormat="m/d/Y"
          onChange={() => {}}
          datePickerType="range">
          <DatePickerInput id="start-date-input-id" labelText="Start date" />
          <DatePickerInput id="end-date-input-id" labelText="End date" />
        </DatePicker>
        <input id="outside-input-id" aria-label="Outside input" />
      </>
    );

    const start = screen.getByLabelText('Start date');
    const end = screen.getByLabelText('End date');
    const outside = screen.getByLabelText('Outside input');

    await userEvent.click(start);
    await userEvent.type(start, '01/10/2024');
    await userEvent.click(end);
    await userEvent.type(end, '01/20/2024');
    await userEvent.click(outside);
    // Flatpickr's range plugin focuses the end date on a timer
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));

    expect(outside).toHaveFocus();
    expect(screen.getByRole('application')).not.toHaveClass('open');
    expect(start).toHaveValue('01/10/2024');
    expect(end).toHaveValue('01/20/2024');
  };

  it('should leave focus outside after a click outside a range with typed dates', async () => {
    await clickOutsideTypedRange();
  });

  it('should leave focus outside after a click outside a range with typed dates, with a mouse', async () => {
    // Without `ontouchstart`, as on a desktop browser, Flatpickr clears the
    // dates as a `mousedown` outside closes the calendar, and DatePicker puts
    // them back
    const ontouchstart = Object.getOwnPropertyDescriptor(
      window,
      'ontouchstart'
    );
    delete window.ontouchstart;
    try {
      await clickOutsideTypedRange();
    } finally {
      Object.defineProperty(window, 'ontouchstart', ontouchstart);
    }
  });

  it('should keep focus in the date picker after Tab from a typed end date', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        dateFormat="m/d/Y"
        onChange={onChange}
        datePickerType="range"
        value={['01/10/2024', '01/20/2024']}>
        <DatePickerInput id="start-date-input-id" labelText="Start date" />
        <DatePickerInput id="end-date-input-id" labelText="End date" />
      </DatePicker>
    );

    const end = screen.getByLabelText('End date');

    await userEvent.click(end);
    await userEvent.clear(end);
    await userEvent.type(end, '01/25/2024');
    // Setting the date redraws the day focus goes to
    await userEvent.tab();
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));

    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).not.toBeNull();
    expect(document.activeElement.isConnected).toBe(true);
    expect(onChange.mock.lastCall[0]).toEqual([
      new Date(2024, 0, 10),
      new Date(2024, 0, 25),
    ]);
  });

  it('should leave focus on the start date after Shift+Tab from a typed end date', async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        dateFormat="m/d/Y"
        onChange={onChange}
        datePickerType="range"
        value={['01/10/2024', '01/20/2024']}>
        <DatePickerInput id="start-date-input-id" labelText="Start date" />
        <DatePickerInput id="end-date-input-id" labelText="End date" />
      </DatePicker>
    );

    const start = screen.getByLabelText('Start date');
    const end = screen.getByLabelText('End date');

    await userEvent.click(end);
    await userEvent.clear(end);
    await userEvent.type(end, '01/25/2024');
    await userEvent.tab({ shift: true });
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));

    expect(start).toHaveFocus();
    expect(onChange.mock.lastCall[0]).toEqual([
      new Date(2024, 0, 10),
      new Date(2024, 0, 25),
    ]);
  });

  it('clearing end date should not cause console warnings', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <DatePicker onChange={() => {}} datePickerType="range" dateFormat="m/d/Y">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start Date"
          data-testid="input-value-start"
        />
        <DatePickerInput
          id="date-picker-input-id-end"
          placeholder="mm/dd/yyyy"
          labelText="End Date"
          data-testid="input-value-end"
        />
      </DatePicker>
    );
    await userEvent.type(
      screen.getByLabelText('Start Date'),
      '01/01/2024{enter}'
    );
    await userEvent.type(
      screen.getByLabelText('End Date'),
      '01/15/2024{enter}'
    );

    // Ensure the dates are correctly populated
    expect(screen.getByLabelText('Start Date')).toHaveValue('01/01/2024');
    expect(screen.getByLabelText('End Date')).toHaveValue('01/15/2024');

    // Clear the end date
    await userEvent.clear(screen.getByLabelText('End Date'));
    expect(screen.getByLabelText('End Date')).toHaveValue('');

    // Click on the start date input after clearing the end date
    await userEvent.click(screen.getByLabelText('Start Date'));
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('should add the calendar if changed from simple type to range', () => {
    const { rerender } = render(
      <DatePicker datePickerType="simple">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
      </DatePicker>
    );
    expect(screen.queryByRole('application')).not.toBeInTheDocument();
    rerender(
      <DatePicker datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          labelText="Start date"
        />
        <DatePickerInput id="date-picker-input-id-end" labelText="End date" />
      </DatePicker>
    );
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('end date in range mode should not retain old value after setting to null', async () => {
    const DatePickerExample = () => {
      const resetValues = { fromDate: null, toDate: null };
      const [dateRange, setDateRange] = useState(resetValues);
      const onChange = ({ fromDate, toDate }) => {
        setDateRange({ fromDate, toDate });
      };
      return (
        <>
          <DatePicker
            datePickerType="range"
            onChange={(dates) => {
              const [start, end] = dates;
              onChange({ fromDate: start, toDate: end });
            }}
            value={
              dateRange ? [dateRange.fromDate, dateRange.toDate] : [null, null]
            }>
            <DatePickerInput
              id="fromDate"
              placeholder="mm/dd/yyyy"
              labelText="FromDate"
            />
            <DatePickerInput
              id="toDate"
              placeholder="mm/dd/yyyy"
              labelText="ToDate"
            />
          </DatePicker>
          <button type="button" onClick={() => setDateRange(resetValues)}>
            reset
          </button>
        </>
      );
    };
    render(<DatePickerExample />);

    // populate fromDate and toDate values
    await userEvent.type(
      screen.getByLabelText('FromDate'),
      '01/14/2025{enter}'
    );
    await userEvent.type(screen.getByLabelText('ToDate'), '02/10/2025{enter}');

    // reset both values
    await userEvent.click(screen.getByText('reset'));

    // assert that toDate is empty
    expect(screen.getByLabelText('ToDate')).toHaveValue('');

    // populate fromDate
    await userEvent.type(
      screen.getByLabelText('FromDate'),
      '01/14/2025{enter}'
    );

    // assert that toDate is still empty
    expect(screen.getByLabelText('ToDate')).toHaveValue('');
  });

  it('should clear calendar when value is set to empty array', async () => {
    const DatePickerExample = () => {
      const [dateRange, setDateRange] = useState(['01/14/2025', '02/10/2025']);
      return (
        <>
          <DatePicker
            datePickerType="range"
            value={dateRange}
            onChange={(dates) => {
              setDateRange(dates);
            }}>
            <DatePickerInput
              id="fromDate"
              placeholder="mm/dd/yyyy"
              labelText="FromDate"
            />
            <DatePickerInput
              id="toDate"
              placeholder="mm/dd/yyyy"
              labelText="ToDate"
            />
          </DatePicker>
          <button type="button" onClick={() => setDateRange([])}>
            clear
          </button>
        </>
      );
    };
    render(<DatePickerExample />);

    expect(screen.getByLabelText('FromDate')).toHaveValue('01/14/2025');
    expect(screen.getByLabelText('ToDate')).toHaveValue('02/10/2025');

    await userEvent.click(screen.getByText('clear'));

    expect(screen.getByLabelText('FromDate')).toHaveValue('');
    expect(screen.getByLabelText('ToDate')).toHaveValue('');
  });

  it('should clear calendar when value is set to array of empty strings', async () => {
    const DatePickerExample = () => {
      const [dateRange, setDateRange] = useState(['01/14/2025', '02/10/2025']);
      return (
        <>
          <DatePicker
            datePickerType="range"
            value={dateRange}
            onChange={(dates) => {
              setDateRange(dates);
            }}>
            <DatePickerInput
              id="fromDate"
              placeholder="mm/dd/yyyy"
              labelText="FromDate"
            />
            <DatePickerInput
              id="toDate"
              placeholder="mm/dd/yyyy"
              labelText="ToDate"
            />
          </DatePicker>
          <button type="button" onClick={() => setDateRange(['', ''])}>
            clear
          </button>
        </>
      );
    };
    render(<DatePickerExample />);

    expect(screen.getByLabelText('FromDate')).toHaveValue('01/14/2025');
    expect(screen.getByLabelText('ToDate')).toHaveValue('02/10/2025');

    await userEvent.click(screen.getByText('clear'));

    expect(screen.getByLabelText('FromDate')).toHaveValue('');
    expect(screen.getByLabelText('ToDate')).toHaveValue('');
  });

  it('should clear calendar when value is set to array of undefined', async () => {
    const DatePickerExample = () => {
      const [dateRange, setDateRange] = useState(['01/14/2025', '02/10/2025']);
      return (
        <>
          <DatePicker
            datePickerType="range"
            value={dateRange}
            onChange={(dates) => {
              setDateRange(dates);
            }}>
            <DatePickerInput
              id="fromDate"
              placeholder="mm/dd/yyyy"
              labelText="FromDate"
            />
            <DatePickerInput
              id="toDate"
              placeholder="mm/dd/yyyy"
              labelText="ToDate"
            />
          </DatePicker>
          <button
            type="button"
            onClick={() => setDateRange([undefined, undefined])}>
            clear
          </button>
        </>
      );
    };
    render(<DatePickerExample />);

    expect(screen.getByLabelText('FromDate')).toHaveValue('01/14/2025');
    expect(screen.getByLabelText('ToDate')).toHaveValue('02/10/2025');

    await userEvent.click(screen.getByText('clear'));

    expect(screen.getByLabelText('FromDate')).toHaveValue('');
    expect(screen.getByLabelText('ToDate')).toHaveValue('');
  });

  it('should focus end date when tabbing from start input with a partial range selected', async () => {
    const ref = createRef();
    render(
      <DatePicker
        ref={ref}
        datePickerType="range"
        onChange={() => {}}
        dateFormat="m/d/Y">
        <DatePickerInput
          id="range-partial-start-tab-id"
          labelText="Start date"
        />
        <DatePickerInput id="range-partial-end-tab-id" labelText="End date" />
      </DatePicker>
    );

    const startInput = screen.getByLabelText('Start date');
    const endInput = screen.getByLabelText('End date');

    await userEvent.tab();
    expect(startInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass('flatpickr-day');
    await userEvent.click(document.activeElement);

    expect(ref.current.calendar.selectedDates).toHaveLength(1);

    // Simulate focus returning to the start input.
    startInput.focus();
    expect(startInput).toHaveFocus();

    await userEvent.tab();
    expect(endInput).toHaveFocus();
  });

  it('should not block Tab on start input when allowInput is false', async () => {
    render(
      <DatePicker
        allowInput={false}
        datePickerType="range"
        onChange={() => {}}
        dateFormat="m/d/Y">
        <DatePickerInput
          id="allow-input-false-start-id"
          labelText="Start date"
        />
        <DatePickerInput id="allow-input-false-end-id" labelText="End date" />
      </DatePicker>
    );

    const startInput = screen.getByLabelText('Start date');

    await userEvent.tab();
    expect(startInput).toHaveFocus();

    await userEvent.tab();

    expect(startInput).not.toHaveFocus();
    expect(document.activeElement).toHaveClass('flatpickr-day');
  });

  it('should not trap Tab on start input when the end input is disabled', async () => {
    const ref = createRef();
    render(
      <DatePicker
        ref={ref}
        datePickerType="range"
        onChange={() => {}}
        dateFormat="m/d/Y">
        <DatePickerInput id="disabled-end-start-id" labelText="Start date" />
        <DatePickerInput
          id="disabled-end-end-id"
          labelText="End date"
          disabled
        />
      </DatePicker>
    );

    const startInput = screen.getByLabelText('Start date');

    await userEvent.tab();
    expect(startInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass('flatpickr-day');
    await userEvent.click(document.activeElement);

    expect(ref.current.calendar.selectedDates).toHaveLength(1);

    // Simulate focus returning to the start input.
    startInput.focus();
    expect(startInput).toHaveFocus();

    await userEvent.tab();

    // focus shouldn't stay stuck on start input when end input can't
    // receive focus
    expect(startInput).not.toHaveFocus();
  });

  it('should let Tab leave the end input when the start input is disabled', async () => {
    render(
      <>
        <DatePicker datePickerType="range">
          <DatePickerInput
            id="date-picker-disabled-start"
            placeholder="mm/dd/yyyy"
            labelText="Start date"
            disabled
          />
          <DatePickerInput
            id="date-picker-enabled-end"
            placeholder="mm/dd/yyyy"
            labelText="End date"
          />
        </DatePicker>
        <button type="button">After</button>
      </>
    );
    const endDateInput = screen.getByLabelText('End date');

    await userEvent.click(endDateInput);
    expect(screen.getByRole('application')).not.toHaveClass('open');

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    expect(screen.getByRole('application')).not.toHaveClass('open');
  });

  it('should close calendar with range type on focus loss', async () => {
    const onClose = jest.fn();
    render(
      <DatePicker datePickerType="range" onClose={onClose}>
        <DatePickerInput id="start-input-id" labelText="Start input" />
        <DatePickerInput id="end-input-id" labelText="End input" />
      </DatePicker>
    );

    const startInput = screen.getByLabelText('Start input');
    const endInput = screen.getByLabelText('End input');

    // close on pressing TAB from calendar after navigating past end date input
    expect(document.body).toHaveFocus();
    await userEvent.tab();
    expect(startInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass(`flatpickr-day`);
    await userEvent.tab();
    expect(endInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass(`flatpickr-day`);
    await userEvent.tab();
    expect(document.body).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);

    // close on pressing SHIFT+TAB from start date input
    await userEvent.tab();
    expect(startInput).toHaveFocus();
    await userEvent.tab();
    expect(document.activeElement).toHaveClass(`flatpickr-day`);
    await userEvent.tab({ shift: true });
    expect(startInput).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(document.body).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it('should log a one-time warning when `value` prop is passed directly to DatePickerInput', () => {
    const consoleWarnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => {});

    render(
      <DatePickerInput
        id="test-input-1"
        labelText="Test Label 1"
        placeholder="mm/dd/yyyy"
        value="2023-01-01"
      />
    );
    expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
    consoleWarnSpy.mockRestore();
  });

  it('should keep calendar open when click event lands outside after mousedown inside', async () => {
    render(
      <DatePicker datePickerType="range">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );

    const startDateInput = screen.getByLabelText('Start date');
    await userEvent.click(startDateInput);

    const calendar = screen.getByRole('application');
    expect(calendar).toHaveClass('open');

    fireEvent.mouseDown(startDateInput);
    // Simulate a click event that bubbles from outside after a scroll or blur.
    document.body.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true })
    );

    expect(calendar).toHaveClass('open');
  });

  describe('rangePlugin', () => {
    it('should set start and end input values correctly when calling setDate with triggerChange=false', async () => {
      const ref = React.createRef();

      render(
        <DatePicker ref={ref} datePickerType="range" value={undefined}>
          <DatePickerInput
            id="start"
            placeholder="mm/dd/yyyy"
            labelText="Start date"
            data-testid="start-input"
          />
          <DatePickerInput
            id="end"
            placeholder="mm/dd/yyyy"
            labelText="End date"
            data-testid="end-input"
          />
        </DatePicker>
      );

      const fp = ref.current.calendar;
      const start = await screen.findByTestId('start-input');
      const end = await screen.findByTestId('end-input');

      // Call `setDate` with two dates and `triggerChange` equal to `false`,
      // which is where the `rangePlugin` logic should be triggered to set
      // values on both inputs.
      fp.setDate(['01/05/2025', '01/10/2025'], false, 'm/d/Y');

      expect(start.value).toBe('01/05/2025');
      expect(end.value).toBe('01/10/2025');

      // Verify clearing the end date keeps the start date while clearing the
      // end date.
      fp.setDate(['01/15/2025', null], false, 'm/d/Y');

      expect(start.value).toBe('01/15/2025');
      expect(end.value).toBe('');

      // Verify that calling `setDate` again with both dates updates both
      // fields.
      fp.setDate(['02/01/2025', '02/14/2025'], false, 'm/d/Y');

      expect(start.value).toBe('02/01/2025');
      expect(end.value).toBe('02/14/2025');
    });

    it('should not clear an input when setDate receives timestamp 0', async () => {
      const ref = createRef();

      render(
        <DatePicker ref={ref} datePickerType="range" value={undefined}>
          <DatePickerInput
            id="start-zero"
            placeholder="mm/dd/yyyy"
            labelText="Start date"
            data-testid="start-input-zero"
          />
          <DatePickerInput
            id="end-zero"
            placeholder="mm/dd/yyyy"
            labelText="End date"
            data-testid="end-input-zero"
          />
        </DatePicker>
      );

      const fp = ref.current.calendar;
      const start = await screen.findByTestId('start-input-zero');
      const end = await screen.findByTestId('end-input-zero');
      const formattedZero = fp.formatDate(new Date(0), 'm/d/Y');
      const formattedOne = fp.formatDate(new Date(1), 'm/d/Y');

      fp.setDate([0, 1], false, 'm/d/Y');
      expect(start.value).toBe(formattedZero);
      expect(end.value).toBe(formattedOne);

      fp.setDate([1, 0], false, 'm/d/Y');
      expect(start.value).toBe(formattedOne);
      expect(end.value).toBe(formattedZero);
    });

    it('should not write both dates into the first input', async () => {
      const ref = React.createRef();

      render(
        <DatePicker ref={ref} datePickerType="range" value={undefined}>
          <DatePickerInput
            id="start-2"
            placeholder="mm/dd/yyyy"
            labelText="Start date"
            data-testid="start-input-2"
          />
          <DatePickerInput
            id="end-2"
            placeholder="mm/dd/yyyy"
            labelText="End date"
            data-testid="end-input-2"
          />
        </DatePicker>
      );

      const fp = ref.current.calendar;
      const start = await screen.findByTestId('start-input-2');
      const end = await screen.findByTestId('end-input-2');

      // When `triggerChange` is `false`, flatpickr's default behavior could
      // leave both dates reflected only in the first input. The plugin should
      // ensure each input is updated correctly.
      fp.setDate(['03/03/2025', '03/09/2025'], false, 'm/d/Y');

      expect(start.value).toBe('03/03/2025');
      expect(end.value).toBe('03/09/2025');
    });

    it('should preserve the start date when the end input blurs after manual entry', async () => {
      render(
        <DatePicker
          dateFormat="Y-m-d"
          onChange={() => {}}
          datePickerType="range">
          <DatePickerInput id="start-blur" labelText="Start date" />
          <DatePickerInput id="end-blur" labelText="End date" />
        </DatePicker>
      );

      const start = screen.getByLabelText('Start date');
      const end = screen.getByLabelText('End date');

      await userEvent.type(start, '2023-01-05{enter}');
      await userEvent.type(end, '2023-01-19');

      fireEvent.blur(end);

      expect(start).toHaveValue('2023-01-05');
      expect(end).toHaveValue('2023-01-19');
    });

    it('should not fire end input blur handlers when Enter is pressed', async () => {
      const handleBlur = jest.fn();

      render(
        <DatePicker
          dateFormat="Y-m-d"
          onChange={() => {}}
          datePickerType="range">
          <DatePickerInput id="start" labelText="Start date" />
          <DatePickerInput id="end" labelText="End date" onBlur={handleBlur} />
        </DatePicker>
      );

      await userEvent.type(
        screen.getByLabelText('Start date'),
        '2023-01-05{enter}'
      );
      await userEvent.type(
        screen.getByLabelText('End date'),
        '2023-01-19{enter}'
      );

      expect(handleBlur).not.toHaveBeenCalled();
    });
  });
});

describe('Date picker with locale', () => {
  it('sets the locale when it is passed as a prop', () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale="es"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
        />
      </DatePicker>
    );
    expect(screen.getByText('Enero')).toBeInTheDocument();
  });

  it('should support locale objects with a `locale` key', () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale={{ locale: 'es' }}
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
        />
      </DatePicker>
    );
    expect(screen.getByText('Enero')).toBeInTheDocument();
  });

  it('should use default locale if one is not passed as a prop', () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
        />
      </DatePicker>
    );
    expect(screen.getByText('January')).toBeInTheDocument();
  });

  it('should render in month-year order per en locale rules', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale="en"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));
    const year = screen.getByDisplayValue('2022');
    const month = screen.getByText('January');
    expect(year).toBeInTheDocument();
    expect(month).toBeInTheDocument();
    expect(month.compareDocumentPosition(year)).toBe(4);
  });
  it('should render in year-month order per japanese locale rules', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale="ja"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));
    const year = screen.getByDisplayValue('2022');
    const month = screen.getByText('1月');
    const monthYearContainer = year.closest('.flatpickr-current-month');
    expect(year).toBeInTheDocument();
    expect(month).toBeInTheDocument();
    expect(month.compareDocumentPosition(year)).toBe(2);
    expect(monthYearContainer).toContainElement(month);
  });

  it('should update month label on navigation for year-month locales', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale="lv"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));
    const year = screen.getByDisplayValue('2022');
    const monthYearContainer = year.closest('.flatpickr-current-month');
    const monthElement = monthYearContainer.querySelector('.cur-month');
    const initialMonthLabel = monthElement.textContent;
    const nextMonthButton = document.querySelector('.flatpickr-next-month');

    await userEvent.click(nextMonthButton);

    expect(monthElement.textContent).not.toBe(initialMonthLabel);
  });

  it('should not throw for flatpickr locale keys that are not language tags', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        locale="zh_tw"
        value="01/01/2022">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));
    const year = screen.getByDisplayValue('2022');
    const monthYearContainer = year.closest('.flatpickr-current-month');
    const month = monthYearContainer.querySelector('.cur-month');
    expect(month).toBeInTheDocument();
    expect(month.compareDocumentPosition(year)).toBe(2);
  });

  it.each([
    ['ja', '1月', Node.DOCUMENT_POSITION_PRECEDING],
    ['en', 'January', Node.DOCUMENT_POSITION_FOLLOWING],
  ])(
    'should use the `locale` key of a %s locale object for the month-year order',
    async (localeKey, monthLabel, yearPosition) => {
      render(
        <DatePicker
          onChange={() => {}}
          datePickerType="single"
          locale={{ locale: localeKey }}
          value="01/01/2022">
          <DatePickerInput
            id="date-picker-input-id"
            placeholder="mm/dd/yyyy"
            labelText="Date picker label"
            data-testid="input"
          />
        </DatePicker>
      );

      await userEvent.click(screen.getByTestId('input'));
      const year = screen.getByDisplayValue('2022');
      const month = screen.getByText(monthLabel);
      expect(month.compareDocumentPosition(year)).toBe(yearPosition);
    }
  );
});

describe('Date picker with minDate and maxDate', () => {
  it('should respect `disable` prop', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        disable={['01/02/2018']}
        value="01/01/2018">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));

    const disabledDate = document.querySelector(
      '[aria-label="Tuesday, January 2, 2018"]'
    );

    expect(disabledDate).toHaveClass('flatpickr-disabled');
  });

  it('should respect `enable` prop', async () => {
    const ref = createRef();
    const enable = ['01/02/2018'];

    render(
      <DatePicker
        ref={ref}
        onChange={() => {}}
        datePickerType="single"
        enable={enable}
        value="01/01/2018">
        <DatePickerInput
          id="date-picker-input-id"
          placeholder="mm/dd/yyyy"
          labelText="Date picker label"
          data-testid="input"
        />
      </DatePicker>
    );

    await userEvent.click(screen.getByTestId('input'));

    expect(ref.current.calendar.config.enable).toHaveLength(1);
    expect(
      ref.current.calendar.formatDate(
        ref.current.calendar.config.enable[0],
        'm/d/Y'
      )
    ).toBe('01/02/2018');
  });

  it('should respect minDate', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        minDate="01/01/2018"
        maxDate="01/03/2018"
        value="01/01/2018">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-min-max"
        />
      </DatePicker>
    );
    const belowMinDate = document.querySelector(
      '[aria-label="Sunday, December 31, 2017"]'
    );
    await userEvent.click(screen.getByTestId('input-min-max'));
    await userEvent.click(belowMinDate);
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/01/2018'
    );
  });

  it('should respect maxDate', async () => {
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="single"
        minDate="01/01/2018"
        maxDate="01/03/2018"
        value="01/01/2018">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Date Picker label"
          data-testid="input-min-max-2"
        />
      </DatePicker>
    );

    const aboveMaxDate = document.querySelector(
      '[aria-label="Thursday, January 4, 2018"]'
    );

    await userEvent.click(screen.getByTestId('input-min-max-2'));
    await userEvent.click(aboveMaxDate);
    expect(screen.getByLabelText('Date Picker label')).toHaveValue(
      '01/01/2018'
    );
  });

  it('should not have "console.error" being created', () => {
    const mockConsoleError = jest.spyOn(console, 'error');
    render(
      <DatePicker
        onChange={() => {}}
        datePickerType="range"
        minDate="01/01/2018"
        maxDate="01/30/2018">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Start date"
        />
        <DatePickerInput
          id="date-picker-input-id-finish"
          placeholder="mm/dd/yyyy"
          labelText="End date"
        />
      </DatePicker>
    );

    expect(mockConsoleError).not.toHaveBeenCalled();
    jest.restoreAllMocks();
  });

  it('should append the calendar to a custom container using the `appendTo` prop', async () => {
    const customContainer = document.createElement('div');

    document.body.appendChild(customContainer);

    render(
      <DatePicker
        datePickerType="single"
        appendTo={customContainer}
        value="01/01/2025">
        <DatePickerInput
          id="date-picker-input-id-start"
          placeholder="mm/dd/yyyy"
          labelText="Label"
          data-testid="date-picker-1"
        />
      </DatePicker>
    );

    const input = screen.getByTestId('date-picker-1');

    expect(screen.getByRole('application').parentElement).toBe(customContainer);

    await userEvent.click(input);

    expect(screen.getByRole('application').parentElement).toBe(customContainer);

    document.body.removeChild(customContainer);
  });

  it('should not throw an unhandled rejection when unmounted before the deferred calendar position update', async () => {
    // https://github.com/carbon-design-system/carbon/issues/24084
    const rejections = [];
    const onUnhandledRejection = (event) => {
      rejections.push(event.reason);
    };
    window.addEventListener('unhandledrejection', onUnhandledRejection);

    const customContainer = document.createElement('div');
    document.body.appendChild(customContainer);

    const { unmount } = render(
      <DatePicker
        datePickerType="single"
        appendTo={customContainer}
        value="01/01/2025">
        <DatePickerInput
          id="date-picker-input-id-deferred"
          placeholder="mm/dd/yyyy"
          labelText="Label"
          data-testid="date-picker-1"
        />
      </DatePicker>
    );

    // `fireEvent` is synchronous, unlike `userEvent`, so the calendar opens
    // and the component unmounts before the microtask queued by
    // `onPreCalendarPosition` runs. Flatpickr's `destroy()` deletes the
    // instance fields the deferred update relies on.
    fireEvent.click(screen.getByTestId('date-picker-1'));
    unmount();

    await new Promise((resolve) => setTimeout(resolve, 0));

    window.removeEventListener('unhandledrejection', onUnhandledRejection);
    document.body.removeChild(customContainer);

    expect(rejections).toEqual([]);
  });
});
