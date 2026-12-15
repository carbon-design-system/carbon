/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { default as TimePicker } from './TimePicker';
import SelectItem from '../SelectItem';
import TimePickerSelect from '../TimePickerSelect/TimePickerSelect.tsx';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('TimePicker', () => {
  describe('input', () => {
    it('renders as expected', () => {
      render(<TimePicker id="time-picker" />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('passes classNames as expected', () => {
      const { container } = render(
        <TimePicker
          id="time-picker"
          className="timepicker-container"
          inputClassName="tp-input-class"
          pickerClassName="tp-picker-class"
        />
      );
      expect(
        container.querySelector('.timepicker-container')
      ).toBeInTheDocument();
      expect(container.querySelector('.tp-picker-class')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).not.toHaveClass(
        'timepicker-container'
      );
      expect(screen.getByRole('textbox')).toHaveClass('tp-input-class');
    });

    it('should set type as expected', () => {
      render(<TimePicker id="time-picker" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
    });

    it('should set value as expected', () => {
      render(<TimePicker id="time-picker" value="🐶" />);
      expect(screen.getByRole('textbox')).toHaveValue('🐶');
    });

    it('should set disabled as expected', () => {
      const onClick = jest.fn();
      render(<TimePicker id="time-picker" onClick={onClick} disabled />);
      fireEvent.click(screen.getByRole('textbox'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should behave readonly as expected', async () => {
      const onClick = jest.fn();
      const onChange = jest.fn();

      render(
        <TimePicker
          id="time-picker"
          onClick={onClick}
          onChange={onChange}
          readOnly={true}>
          <TimePickerSelect id="time-picker-select-1">
            <SelectItem value="AM" text="AM" />
            <SelectItem value="PM" text="PM" />
          </TimePickerSelect>
          <TimePickerSelect id="time-picker-select-2">
            <SelectItem value="Time zone 1" text="Time zone 1" />
            <SelectItem value="Time zone 2" text="Time zone 2" />
          </TimePickerSelect>
        </TimePicker>
      );

      const input = screen.getByRole('textbox');
      await userEvent.click(input);
      expect(onClick).toHaveBeenCalled();
      expect(input).toHaveAttribute('readonly');

      await userEvent.type(input, '01:50');
      expect(onChange).not.toHaveBeenCalled();

      screen.getByDisplayValue('AM');
      screen.getByDisplayValue('Time zone 1');

      // `readonly` isn't an attribute of `<select>`, so assistive technology
      // learns the selects are read-only from `aria-readonly`, as with Select.
      for (const select of screen.getAllByRole('combobox')) {
        expect(select).toHaveAttribute('aria-readonly', 'true');
        expect(select).not.toHaveAttribute('readonly');
      }

      //------------------------------------------------------------------------
      // Testing library - userEvent.type() does not work on <select> elements
      // and using selectOption causes the value to change.
      // Ideally we'd use userEvent.type(theSelect, '{arrowdown}{enter}') to test the readOnly prop
      // or have a way to click on a slotted option.
      // https://github.com/testing-library/user-event/issues/786
      //------------------------------------------------------------------------
      // userEvent.selectOptions(theSelect, 'option-1'); // unfortunately this bypasses the readOnly prop

      // Change events should *not* fire
      // expect(screen.getByText('Option 1').selected).toBe(false);
    });

    it('should set placeholder as expected', () => {
      render(<TimePicker id="time-picker" placeholder="🧸" />);
      expect(screen.getByPlaceholderText('🧸')).toBeInTheDocument();
    });

    it('should call onBlur when not disabled or readOnly', () => {
      const onBlur = jest.fn();
      render(<TimePicker id="time-picker" onBlur={onBlur} />);
      const input = screen.getByRole('textbox');

      fireEvent.blur(input);
      expect(onBlur).toHaveBeenCalled();
    });

    it('should not call onBlur when disabled', () => {
      const onBlur = jest.fn();
      render(<TimePicker id="time-picker" onBlur={onBlur} disabled />);
      const input = screen.getByRole('textbox');

      fireEvent.blur(input);
      expect(onBlur).not.toHaveBeenCalled();
    });

    it('should update value when value prop changes', () => {
      const { rerender } = render(
        <TimePicker id="time-picker" value="10:00" />
      );

      // Initial render
      expect(screen.getByRole('textbox')).toHaveValue('10:00');

      // Rerender with a new value
      rerender(<TimePicker id="time-picker" value="11:00" />);

      // Check if the value is updated
      expect(screen.getByRole('textbox')).toHaveValue('11:00');
    });
  });

  describe('label', () => {
    it('does not render a label by default', () => {
      render(<TimePicker id="time-picker" />);
      expect(screen.queryByLabelText('🐳')).not.toBeInTheDocument();
    });

    it('should warn without throwing for interactive content in labelText', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      expect(() => {
        render(
          <TimePicker
            id="time-picker"
            labelText={
              <>
                TimePicker label <button type="button">Help</button>
              </>
            }
          />
        );
      }).not.toThrow();

      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Warning: The TimePicker component `labelText` prop must have no interactive content'
        )
      );

      spy.mockRestore();
    });

    it('should allow non-interactive content in labelText', () => {
      expect(() => {
        render(
          <TimePicker
            id="time-picker"
            labelText={
              <>
                TimePicker label <span>additional label content</span>
              </>
            }
          />
        );
      }).not.toThrow();
    });

    it('renders a label as expected', () => {
      render(<TimePicker id="time-picker" labelText="🐳" />);
      expect(screen.getByLabelText('🐳')).toBeInTheDocument();
    });

    it('renders labelText with value 0', () => {
      render(<TimePicker id="time-picker" labelText={0} />);
      expect(screen.getByLabelText('0')).toBeInTheDocument();
    });
  });

  describe('events', () => {
    it('should write text inside the textbox', async () => {
      render(<TimePicker id="time-picker" />);
      await userEvent.type(screen.getByRole('textbox'), '🧛');
      expect(screen.getByRole('textbox')).toHaveValue('🧛');
    });
  });
  describe('invalid and warning states', () => {
    it('should show invalid state when invalid is true', () => {
      const { container } = render(
        <TimePicker id="time-picker" invalid invalidText="Invalid time" />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).toHaveTextContent('Invalid time');
      const invalidText = screen.getByText('Invalid time');
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        invalidText.id
      );
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-invalid',
        'true'
      );
    });

    it('should show warning state when warning is true', () => {
      const { container } = render(
        <TimePicker id="time-picker" warning warningText="Warning message" />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).toHaveTextContent('Warning message');
      const warningText = screen.getByText('Warning message');
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        warningText.id
      );
      expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    });

    it('should not show invalid state when disabled', () => {
      const { container } = render(
        <TimePicker
          id="time-picker"
          invalid
          invalidText="Invalid time"
          disabled
        />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker--invalid')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker__input-field-error')
      ).not.toBeInTheDocument();
      // data-invalid attribute should not be present when disabled
      expect(container.querySelector('[data-invalid]')).not.toBeInTheDocument();
    });

    it('should not show warning state when disabled', () => {
      const { container } = render(
        <TimePicker
          id="time-picker"
          warning
          warningText="Warning message"
          disabled
        />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker--warning')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker__input-field-error')
      ).not.toBeInTheDocument();
    });

    it('should not show invalid state when readOnly', () => {
      const { container } = render(
        <TimePicker
          id="time-picker"
          invalid
          invalidText="Invalid time"
          readOnly
        />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker--invalid')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker__input-field-error')
      ).not.toBeInTheDocument();
      // data-invalid attribute should not be present when readonly
      expect(container.querySelector('[data-invalid]')).not.toBeInTheDocument();
    });

    it('should not show warning state when readOnly', () => {
      const { container } = render(
        <TimePicker
          id="time-picker"
          warning
          warningText="Warning message"
          readOnly
        />
      );
      expect(
        container.querySelector('.cds--time-picker__error__icon')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--form-requirement')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker--warning')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.cds--time-picker__input-field-error')
      ).not.toBeInTheDocument();
    });

    it('should preserve provided aria-describedby when not invalid or warning', () => {
      render(<TimePicker id="time-picker" aria-describedby="custom-hint" />);
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        'custom-hint'
      );
    });

    it('should merge invalid aria attributes with consumer-provided aria-describedby', () => {
      render(
        <TimePicker
          id="time-picker"
          invalid
          invalidText="Invalid time"
          aria-describedby="custom-hint"
          aria-invalid={false}
        />
      );
      const invalidText = screen.getByText('Invalid time');
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        `${invalidText.id} custom-hint`
      );
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-invalid',
        'true'
      );
    });

    it('should merge warning aria attributes with consumer-provided aria-describedby', () => {
      render(
        <TimePicker
          id="time-picker"
          warning
          warningText="Warning message"
          aria-describedby="custom-hint"
        />
      );
      const warningText = screen.getByText('Warning message');
      expect(screen.getByRole('textbox')).toHaveAttribute(
        'aria-describedby',
        `${warningText.id} custom-hint`
      );
      expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    });

    it('should not mark a disabled TimePickerSelect as read-only', () => {
      render(
        <>
          <TimePicker id="time-picker-1" readOnly>
            <TimePickerSelect id="time-picker-select-1" disabled>
              <SelectItem value="AM" text="AM" />
            </TimePickerSelect>
          </TimePicker>
          <TimePicker id="time-picker-2" readOnly disabled>
            <TimePickerSelect id="time-picker-select-2">
              <SelectItem value="AM" text="AM" />
            </TimePickerSelect>
          </TimePicker>
        </>
      );

      for (const select of screen.getAllByRole('combobox')) {
        expect(select).toBeDisabled();
        expect(select).not.toHaveAttribute('aria-readonly');
      }
    });

    it('should prioritize disabled over readOnly when both are true', () => {
      render(<TimePicker id="timepicker" disabled={true} readOnly={true} />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('disabled', '');
      expect(input.disabled).toBe(true);
      expect(input.readOnly).toBe(false);
    });
  });
});
