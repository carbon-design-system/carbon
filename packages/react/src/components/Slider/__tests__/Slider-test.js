/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { useState } from 'react';
import Slider from '../Slider';
import userEvent from '@testing-library/user-event';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';

const prefix = 'cds';
const inputAriaValue = 'slider-input-aria-label-value';
const initialValue = 50;
const initialValueLower = 10;
const initialValueUpper = 90;
const defaultSliderValue = 1;
const defaultSliderValueUpper = 3;
const defaultMin = 1;
const defaultMax = 3;
const defaultStep = 1;
const defaultAriaLabelInput = 'Lower bound';
const defaultAriaLabelInputUpper = 'Upper bound';
const onBlur = jest.fn();
const onChange = jest.fn();
const onClick = jest.fn();
const onRelease = jest.fn();
const onKeyDown = jest.fn();

const renderSlider = ({
  value = defaultSliderValue,
  min = defaultMin,
  max = defaultMax,
  step = defaultStep,
  ...rest
} = {}) =>
  render(
    <Slider
      labelText="Slider"
      value={value}
      min={min}
      max={max}
      step={step}
      invalidText="Invalid"
      warnText="Warning"
      {...rest}
    />
  );

const renderTwoHandleSlider = ({
  unstable_valueUpper = defaultSliderValueUpper,
  ariaLabelInput = defaultAriaLabelInput,
  unstable_ariaLabelInputUpper = defaultAriaLabelInputUpper,
  ...rest
} = {}) =>
  renderSlider({
    unstable_valueUpper,
    ariaLabelInput,
    unstable_ariaLabelInputUpper,
    ...rest,
  });

const createDOMRect = (options) => {
  const left = options?.left ?? 0;
  const top = options?.top ?? 0;
  const width = options?.width ?? 0;
  const height = options?.height ?? 0;

  return {
    x: left,
    y: top,
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  };
};

describe('Slider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('behaves as expected - Component API', () => {
    it('should render children as expected', () => {
      renderSlider({ ariaLabelInput: inputAriaValue });
      expect(screen.getByLabelText(inputAriaValue)).toBeInTheDocument();
    });

    it('should forward a ref to the outermost element', () => {
      const ref = React.createRef();
      const { container } = renderSlider({ ref });
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toBe(container.firstChild);
    });

    it('should apply the expected classes', () => {
      const labelTextValue = 'slider label text';
      const { container } = renderSlider({ labelText: labelTextValue });
      expect(screen.getByRole('slider')).toHaveClass(
        `${prefix}--slider__thumb`
      );
      expect(container.firstChild).toHaveClass(`${prefix}--form-item`);
      expect(
        screen.getByLabelText(labelTextValue, { selector: 'input' })
      ).toBeInTheDocument();
    });

    it('should warn without throwing for interactive content in labelText', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      expect(() => {
        renderSlider({
          labelText: (
            <>
              Slider label
              <button type="button">Help</button>
            </>
          ),
        });
      }).not.toThrow();

      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Warning: The Slider component `labelText` prop must have no interactive content'
        )
      );

      spy.mockRestore();
    });

    it('should allow non-interactive content in labelText', () => {
      expect(() => {
        renderSlider({
          labelText: (
            <>
              Slider label
              <span>additional label content</span>
            </>
          ),
        });
      }).not.toThrow();
    });

    it('should render extra classes passed in via className', () => {
      const customSliderClass = 'slider-custom-class';
      const { container } = renderSlider({ className: customSliderClass });
      expect(container.firstChild).toHaveClass(customSliderClass);
    });

    it('should be able to apply a disabled state', () => {
      renderSlider({ disabled: true, ariaLabelInput: inputAriaValue });
      expect(screen.getByLabelText(inputAriaValue)).toBeDisabled();
      expect(screen.getByRole('presentation')).toHaveClass(
        `${prefix}--slider--disabled`
      );
    });

    it('should be able to apply a warning state', () => {
      renderSlider({
        warn: true,
        ariaLabelInput: inputAriaValue,
        warnText: 'Warning message',
      });
      expect(screen.getByText('Warning message')).toBeInTheDocument();
    });

    it('should be able to apply an invalid state', () => {
      renderSlider({
        invalid: true,
        ariaLabelInput: inputAriaValue,
        invalidText: 'Error message',
      });
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    it('should be able to set value via props', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);
      const wrapperElement = screen.getByRole('presentation');
      expect(parseInt(inputElement.getAttribute('value'))).toEqual(
        initialValue
      );
      expect(parseInt(wrapperElement.getAttribute('value'))).toEqual(
        initialValue
      );
    });

    it('should change the value upon interacting with the slider', async () => {
      const { keyboard, click } = userEvent;
      renderSlider({
        onClick,
        onChange,
      });
      // Click events should fire
      const theSlider = screen.getByRole('slider');
      await click(theSlider);
      expect(onClick).toHaveBeenCalledTimes(1);
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith({ value: 2 });
    });

    it('should step from `min` when `min` is not a multiple of `step`', async () => {
      const { keyboard, click } = userEvent;
      const onChange = jest.fn();
      renderSlider({ value: 3, min: 1, max: 9, step: 2, onChange });
      const theSlider = screen.getByRole('slider');
      await click(theSlider);
      // The steps are 1, 3, 5, 7, 9
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 5 });
      expect(theSlider).toHaveAttribute('aria-valuenow', '5');
    });

    it('should keep the decimal places of `min`', async () => {
      const { keyboard, click } = userEvent;
      const onChange = jest.fn();
      renderSlider({ value: 0.5, min: 0.5, max: 10.5, step: 1, onChange });
      const theSlider = screen.getByRole('slider');
      await click(theSlider);
      // The steps are 0.5, 1.5, 2.5, ...
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 1.5 });
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 2.5 });
    });

    it('should move a value between steps up to the next step', async () => {
      const { keyboard, tab } = userEvent;
      const onChange = jest.fn();
      renderSlider({ value: 3, min: 0.5, max: 10.5, step: 1, onChange });
      const theSlider = screen.getByRole('slider');
      // Focus with Tab: a click would move the value to the pointer position
      await tab();
      expect(theSlider).toHaveFocus();
      // 3 sits between the steps 2.5 and 3.5
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 3.5 });
      expect(theSlider).toHaveAttribute('aria-valuenow', '3.5');
    });

    it('should move a value between steps down to the previous step', async () => {
      const { keyboard, tab } = userEvent;
      const onChange = jest.fn();
      renderSlider({ value: 3, min: 0.5, max: 10.5, step: 1, onChange });
      const theSlider = screen.getByRole('slider');
      // Focus with Tab: a click would move the value to the pointer position
      await tab();
      expect(theSlider).toHaveFocus();
      await keyboard('{ArrowLeft}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 2.5 });
      expect(theSlider).toHaveAttribute('aria-valuenow', '2.5');
    });

    it('should step down from a `max` that sits between steps', async () => {
      const { keyboard, tab } = userEvent;
      const onChange = jest.fn();
      renderSlider({ value: 10, min: 1, max: 10, step: 2, onChange });
      const theSlider = screen.getByRole('slider');
      // Focus with Tab: a click would move the value to the pointer position
      await tab();
      expect(theSlider).toHaveFocus();
      // The steps are 1, 3, 5, 7, 9, and `max` is 10
      await keyboard('{ArrowLeft}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 9 });
      expect(theSlider).toHaveAttribute('aria-valuenow', '9');
      await keyboard('{ArrowLeft}');
      expect(theSlider).toHaveAttribute('aria-valuenow', '7');
      await keyboard('{ArrowDown}');
      expect(theSlider).toHaveAttribute('aria-valuenow', '5');
      await keyboard('{ArrowRight}');
      expect(theSlider).toHaveAttribute('aria-valuenow', '7');
      await keyboard('{ArrowUp}');
      expect(theSlider).toHaveAttribute('aria-valuenow', '9');
      // The next step would be 11, so it stops at `max`
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10 });
      expect(theSlider).toHaveAttribute('aria-valuenow', '10');
    });

    it('should accurately position slider on mount', () => {
      const { container } = renderSlider({ value: 50, max: 100, min: 0 });
      const sliderWrapper = container.querySelector(
        `.${prefix}--slider__thumb-wrapper`
      );
      expect(sliderWrapper).toHaveStyle({
        insetInlineStart: '50%',
      });
    });

    it('should update controlled slider position when props change after mount', () => {
      const { container, rerender } = renderSlider({
        ariaLabelInput: inputAriaValue,
        value: 50,
        min: 0,
        max: 100,
      });
      const slider = screen.getByRole('slider');
      const sliderWrapper = container.querySelector(
        `.${prefix}--slider__thumb-wrapper`
      );

      expect(slider).toHaveAttribute('aria-valuenow', '50');
      expect(sliderWrapper).toHaveStyle({
        insetInlineStart: '50%',
      });

      rerender(
        <Slider
          labelText="Slider"
          value={50}
          min={0}
          max={200}
          step={defaultStep}
          invalidText="Invalid"
          warnText="Warning"
          ariaLabelInput={inputAriaValue}
        />
      );

      expect(slider).toHaveAttribute('aria-valuenow', '50');
      expect(sliderWrapper).toHaveStyle({
        insetInlineStart: '25%',
      });

      rerender(
        <Slider
          labelText="Slider"
          value={100}
          min={0}
          max={200}
          step={defaultStep}
          invalidText="Invalid"
          warnText="Warning"
          ariaLabelInput={inputAriaValue}
        />
      );

      expect(slider).toHaveAttribute('aria-valuenow', '100');
      expect(sliderWrapper).toHaveStyle({
        insetInlineStart: '50%',
      });
    });

    it('marks input field as hidden if hidden via props', () => {
      const { container } = renderSlider({
        ariaLabelInput: inputAriaValue,
        hideTextInput: true,
      });
      const inputElement = container.querySelector(
        `.${prefix}--text-input.${prefix}--slider-text-input`
      );
      expect(inputElement).toHaveAttribute('type', 'hidden');
    });

    it('allows user to set invalid value when typing in input field', async () => {
      const { type } = userEvent;
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
        onChange,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);
      const slider = screen.getByRole('slider');

      await userEvent.clear(inputElement);
      await type(inputElement, '999');
      expect(parseInt(slider.getAttribute('aria-valuenow'))).toEqual(999);
      expect(onChange).toHaveBeenLastCalledWith({ value: 999 });
    });

    it('should treat zero as a defined range handle value', async () => {
      renderTwoHandleSlider({
        value: 0,
        unstable_valueUpper: 0,
        min: 0,
        max: 100,
        onChange,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });

      fireEvent.change(lowerInput, { target: { value: '1' } });

      await waitFor(() => {
        expect(lowerInput.value).toBe('1');
      });
      expect(
        screen.getByRole('slider', { name: defaultAriaLabelInput })
      ).toHaveAttribute('aria-valuenow', '0');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should keep non-numeric input separate from the slider value', async () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
        onChange,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);
      const slider = screen.getByRole('slider');

      await userEvent.clear(inputElement);

      expect(inputElement.value).toBe('');
      expect(slider).toHaveAttribute('aria-valuenow', `${initialValue}`);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should keep controlled invalid state after dragging to another invalid value', async () => {
      const ControlledSlider = () => {
        const [value, setValue] = useState(20);

        return (
          <Slider
            labelText="Slider"
            value={value}
            min={0}
            max={100}
            ariaLabelInput={inputAriaValue}
            invalid={value > 25}
            invalidText="Error message"
            onChange={({ value }) => setValue(value)}
          />
        );
      };

      render(<ControlledSlider />);

      const inputElement = screen.getByLabelText(inputAriaValue);
      const slider = screen.getByRole('slider');
      const sliderRoot = screen.getByRole('presentation');

      jest
        .spyOn(sliderRoot, 'getBoundingClientRect')
        .mockImplementation(() => createDOMRect({ left: 0, width: 100 }));

      await userEvent.clear(inputElement);
      await userEvent.type(inputElement, '30');

      expect(inputElement).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Error message')).toBeInTheDocument();

      fireEvent.mouseDown(slider, { clientX: 35 });
      fireEvent.mouseUp(document);

      await waitFor(() => {
        expect(slider).toHaveAttribute('aria-valuenow', '35');
      });

      expect(screen.getByLabelText(inputAriaValue)).toHaveAttribute(
        'aria-invalid',
        'true'
      );
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    it('should keep controlled invalid state after keyboard interaction changes to another invalid value', async () => {
      const ControlledSlider = () => {
        const [value, setValue] = useState(20);

        return (
          <Slider
            labelText="Slider"
            value={value}
            min={0}
            max={100}
            ariaLabelInput={inputAriaValue}
            invalid={value > 25}
            invalidText="Error message"
            onChange={({ value }) => setValue(value)}
          />
        );
      };

      render(<ControlledSlider />);

      const inputElement = screen.getByLabelText(inputAriaValue);
      const slider = screen.getByRole('slider');

      await userEvent.clear(inputElement);
      await userEvent.type(inputElement, '30');

      expect(inputElement).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Error message')).toBeInTheDocument();

      await userEvent.click(slider);
      await userEvent.keyboard('{ArrowRight}');

      await waitFor(() => {
        expect(slider).toHaveAttribute('aria-valuenow', '31');
      });

      expect(screen.getByLabelText(inputAriaValue)).toHaveAttribute(
        'aria-invalid',
        'true'
      );
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    it('should keep controlled invalid state for the upper handle after dragging to another invalid value', async () => {
      const ControlledRangeSlider = () => {
        const [value, setValue] = useState(20);
        const [valueUpper, setValueUpper] = useState(70);

        return (
          <Slider
            labelText="Slider"
            value={value}
            unstable_valueUpper={valueUpper}
            min={0}
            max={100}
            ariaLabelInput={defaultAriaLabelInput}
            unstable_ariaLabelInputUpper={defaultAriaLabelInputUpper}
            invalid={valueUpper > 75}
            invalidText="Error message"
            onChange={({ value, valueUpper }) => {
              setValue(value);
              if (typeof valueUpper !== 'undefined') {
                setValueUpper(valueUpper);
              }
            }}
          />
        );
      };

      render(<ControlledRangeSlider />);

      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      const sliderRoot = screen.getByRole('presentation');
      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');

      jest
        .spyOn(sliderRoot, 'getBoundingClientRect')
        .mockImplementation(() => createDOMRect({ left: 0, width: 100 }));

      await userEvent.clear(upperInput);
      await userEvent.type(upperInput, '80');

      expect(upperInput).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Error message')).toBeInTheDocument();

      fireEvent.mouseDown(upperThumb, { clientX: 84 });
      fireEvent.mouseUp(document);

      await waitFor(() => {
        expect(upperThumb).toHaveAttribute('aria-valuenow', '84');
      });

      expect(lowerThumb).toHaveAttribute('aria-valuenow', '20');
      expect(upperInput).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    it('sets correct state when typing a valid value in input field', async () => {
      const { type } = userEvent;
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
        onChange,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);

      await userEvent.clear(inputElement);
      await type(inputElement, '12');
      expect(onChange).toHaveBeenLastCalledWith({ value: 12 });
    });

    it('should check for auto-correct on the input', async () => {
      const { type, tab } = userEvent;
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);
      await tab(); // Brings focus to slider
      await tab(); // Brings focus to input
      await type(inputElement, '{selectall}101');
      await tab(); // Need to tab away from input for invalid class to be applied
      expect(inputElement).not.toHaveClass(`${prefix}--text-input--invalid`);
      expect(parseInt(inputElement.getAttribute('value'))).toEqual(100);
    });

    it('should auto-correct values below `min` and announce the correction', async () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        min: 10,
        max: 100,
      });

      const inputElement = screen.getByLabelText(inputAriaValue);

      await userEvent.clear(inputElement);
      await userEvent.type(inputElement, '0');
      await userEvent.tab();

      expect(inputElement).toHaveValue(10);
      expect(screen.getByRole('alert')).toHaveTextContent(
        'The inputted value "0" was corrected to the nearest allowed digit.'
      );
    });

    it('should apply the given id to the element with role of slider', () => {
      const testId = 'slider-test-custom-id';
      renderSlider({ id: testId });
      expect(screen.getByRole('slider').id).toEqual(testId);
    });

    it('should avoid using `Math.random` when auto-generating `id`s', () => {
      const randomSpy = jest.spyOn(Math, 'random');

      renderSlider();

      expect(randomSpy).not.toHaveBeenCalled();

      randomSpy.mockRestore();
    });

    it('should apply a custom input type', () => {
      const customInputType = 'text';
      renderSlider({
        ariaLabelInput: inputAriaValue,
        inputType: customInputType,
      });
      expect(screen.getByLabelText(inputAriaValue).type).toEqual(
        customInputType
      );
    });

    it('should apply a custom input name', () => {
      const customInputName = 'Custom input name value';
      renderSlider({ ariaLabelInput: inputAriaValue, name: customInputName });
      expect(screen.getByLabelText(inputAriaValue).name).toEqual(
        customInputName
      );
    });

    it('should mark an empty input as invalid when using the required prop', async () => {
      const customInputName = 'Custom input name value';
      const { tab, type } = userEvent;
      renderSlider({
        ariaLabelInput: inputAriaValue,
        name: customInputName,
        required: true,
      });
      const inputElement = screen.getByLabelText(inputAriaValue);
      await tab(); // Brings focus to slider
      await tab(); // Brings focus to input
      await type(inputElement, '{selectall}{backspace}');
      await tab();
      expect(inputElement).toHaveClass(`${prefix}--text-input--invalid`);
    });

    it('should respect readOnly prop', async () => {
      const { click, type } = userEvent;
      renderSlider({
        ariaLabelInput: inputAriaValue,
        onClick,
        onChange,
        readOnly: true,
      });

      // Click events should fire
      const theSlider = screen.getByRole('slider');
      await click(theSlider);
      expect(onClick).toHaveBeenCalledTimes(1);
      await type(theSlider, '{ArrowRight}');
      const theInput = screen.getByRole('spinbutton');
      await type(theInput, '{selectall}3');
      expect(onChange).toHaveBeenCalledTimes(0);
    });

    it('should ignore direct change events when `readOnly` is `true`', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        value: initialValue,
        max: 100,
        onChange,
        readOnly: true,
      });

      const inputElement = screen.getByLabelText(inputAriaValue);

      fireEvent.change(inputElement, { target: { value: '75' } });

      expect(onChange).not.toHaveBeenCalled();
      expect(inputElement).toHaveValue(initialValue);
    });

    it('should not have warning if disabled', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        disabled: true,
        warn: true,
        warnText: 'Warning message',
      });
      const sliderInput = screen.getByRole('spinbutton');
      const warnMessage = screen.queryByText('Warning message');
      expect(sliderInput).not.toHaveAttribute('data-invalid', 'true');
      expect(sliderInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(warnMessage).not.toBeInTheDocument();
    });

    it('should not have warning if readOnly', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        readOnly: true,
        warn: true,
        warnText: 'Warning message',
      });
      const sliderInput = screen.getByRole('spinbutton');
      const warnMessage = screen.queryByText('Warning message');
      expect(sliderInput).not.toHaveAttribute('data-invalid', 'true');
      expect(sliderInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(warnMessage).not.toBeInTheDocument();
    });

    it('should not be invalid if disabled', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        disabled: true,
        invalid: true,
        invalidText: 'Error message',
      });
      const sliderInput = screen.getByRole('spinbutton');
      expect(sliderInput).not.toHaveAttribute('data-invalid', 'true');
      expect(sliderInput).not.toHaveAttribute('aria-invalid', 'true');
      const invalidMessage = screen.queryByText('Error message');
      expect(invalidMessage).not.toBeInTheDocument();
    });

    it('should not be invalid if readOnly', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        readOnly: true,
        invalid: true,
        invalidText: 'Error message',
      });
      const sliderInput = screen.getByRole('spinbutton');
      expect(sliderInput).not.toHaveAttribute('data-invalid', 'true');
      expect(sliderInput).not.toHaveAttribute('aria-invalid', 'true');
      const invalidMessage = screen.queryByText('Error message');
      expect(invalidMessage).not.toBeInTheDocument();
    });

    it('should prioritize disabled over readOnly when both are true', () => {
      renderSlider({
        ariaLabelInput: inputAriaValue,
        disabled: true,
        readOnly: true,
      });
      const sliderInput = screen.getByRole('spinbutton');
      expect(sliderInput).toBeDisabled();
      expect(sliderInput).not.toHaveAttribute('readonly');
      expect(document.querySelector(`.${prefix}--slider--readonly`)).toBeNull();
      expect(
        document.querySelector(`.${prefix}--text-input-wrapper--readonly`)
      ).toBeNull();
    });

    describe('Error handling, expected behavior from event handlers', () => {
      it('handles non-number typed into input field', async () => {
        const { type, tab } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          value: initialValue,
          max: 100,
          onChange,
        });
        const inputElement = screen.getByLabelText(inputAriaValue);
        await tab(); // Brings focus to slider
        await tab(); // Brings focus to input
        await type(inputElement, '{Space}');
        await tab(); // Brings focus out of input
        expect(onChange).not.toHaveBeenCalled();
      });

      it('gracefully tolerates empty event passed to _onDrag', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          value: 50,
          min: 0,
          max: 100,
          onChange,
        });
        const theSlider = screen.getByRole('slider');
        mouseDown(theSlider);
        mouseMove(document);
        mouseUp(document);
        expect(onChange).not.toHaveBeenCalled();
      });

      it('gracefully tolerates empty event passed to onChange', async () => {
        const { type, tab } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          value: initialValue,
          max: 100,
          onChange,
        });
        const inputElement = screen.getByLabelText(inputAriaValue);
        await tab(); // Brings focus to slider
        await tab(); // Brings focus to input
        await type(inputElement, '{Space}');
        await tab(); // Brings focus out of input
        expect(onChange).not.toHaveBeenCalled();
      });

      it('should call onBlur as expected', async () => {
        const { type, tab } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          value: 10,
          max: 100,
          onBlur,
        });
        const inputElement = screen.getByLabelText(inputAriaValue);
        await tab(); // Brings focus to slider
        await tab(); // Brings focus to input
        await type(inputElement, '{Space}');
        await tab(); // Brings focus out of input
        expect(onBlur).toHaveBeenCalledTimes(2);
      });

      it('should call onKeyDown as expected', async () => {
        const { type, click } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          onKeyDown,
        });
        const theSlider = screen.getByRole('slider');
        await click(theSlider);
        await type(theSlider, '{ArrowRight}');
        await type(theSlider, '{ArrowRight}');
        expect(onKeyDown).toHaveBeenCalledTimes(2);
      });

      it('should call onKeyDown and properly handle the stepMultiplier prop', async () => {
        const { keyboard, click } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          max: 100,
          onChange,
          stepMultiplier: 10,
        });
        const theSlider = screen.getByRole('slider');
        await click(theSlider);
        await keyboard('{Shift>}{ArrowRight}{/Shift}');
        expect(onChange).toHaveBeenLastCalledWith({
          value: 11,
        });
      });

      it('should not pass `stepMultiplier` to the root slider element', () => {
        renderSlider({
          ariaLabelInput: inputAriaValue,
          stepMultiplier: 10,
          'data-forwarded-prop': 'yes',
        });

        const sliderRoot = screen.getByRole('presentation');

        expect(sliderRoot).toHaveAttribute('data-forwarded-prop', 'yes');
        expect(sliderRoot).not.toHaveAttribute('stepmultiplier');
      });

      it('should gracefully handle non-numeric keys', async () => {
        const { tab, type } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          max: 100,
          onChange,
          stepMultiplier: 10,
        });
        const inputElement = screen.getByLabelText(inputAriaValue);
        await tab(); // Brings focus to slider
        await tab(); // Brings focus to input
        await type(inputElement, '{selectall}a');
        expect(onChange).not.toHaveBeenCalled();
      });
    });

    describe('Disabled state', () => {
      it('should do nothing when trying to type in the input', async () => {
        const { tab, type } = userEvent;
        renderSlider({
          ariaLabelInput: inputAriaValue,
          max: 100,
          onChange: onChange,
          disabled: true,
        });
        const inputElement = screen.getByLabelText(inputAriaValue);
        await tab(); // Brings focus to slider
        await tab(); // Brings focus to input
        await type(inputElement, '1');
        expect(onChange).not.toHaveBeenCalled();
      });

      it('should do nothing when trying to drag', () => {
        const { mouseDown, mouseMove, mouseUp } = fireEvent;
        const { container } = renderSlider({
          onChange,
          ariaLabelInput: inputAriaValue,
          max: 100,
          disabled: true,
        });
        const theSlider = screen.getByRole('slider');
        mouseDown(theSlider, { clientX: 0 });
        expect(onChange).not.toHaveBeenCalled();
        mouseMove(container.firstChild, { clientX: 0 });
        expect(onChange).not.toHaveBeenCalled();
        mouseUp(theSlider);
        expect(onChange).not.toHaveBeenCalled();
      });

      it('should not change slider value when using arrow key', async () => {
        const { click, type } = userEvent;
        renderSlider({ disabled: true });
        const slider = screen.getByRole('slider');
        await click(slider);
        await type(slider, '{ArrowRight}');
        expect(parseInt(slider.getAttribute('aria-valuenow'))).toEqual(
          defaultSliderValue
        );
      });
    });

    describe('Supporting label', () => {
      it('concatenates the value and the label by default', () => {
        const { container } = renderSlider({
          min: 0,
          minLabel: 'min',
          max: 100,
          maxLabel: 'max',
          value: 50,
        });
        const rangeLabels = container.querySelectorAll(
          `.${prefix}--slider__range-label`
        );
        expect(rangeLabels[0]).toHaveTextContent('0min');
        expect(rangeLabels[1]).toHaveTextContent('100max');
      });

      it('supports custom formatting of the label', () => {
        const { container } = renderSlider({
          min: 0,
          minLabel: 'min',
          max: 100,
          maxLabel: 'max',
          value: 50,
          formatLabel: (value, label) => `${value}-${label}`,
        });
        const rangeLabels = container.querySelectorAll(
          `.${prefix}--slider__range-label`
        );
        expect(rangeLabels[0]).toHaveTextContent('0-min');
        expect(rangeLabels[1]).toHaveTextContent('100-max');
      });

      it('supports custom formatting on the tooltip when input is hidden', () => {
        const { container } = renderSlider({
          min: 0,
          max: 100,
          value: 50,
          formatLabel: (value) => `${value}%`,
          hideTextInput: true,
        });

        const rangeLabels = container.querySelectorAll(
          `.${prefix}--slider__range-label`
        );

        const valueLabel = container.querySelector(
          `.${prefix}--popover-content.${prefix}--tooltip-content`
        );

        expect(rangeLabels[0]).toHaveTextContent('0%');
        expect(rangeLabels[1]).toHaveTextContent('100%');
        expect(valueLabel).toHaveTextContent('50%');
      });
    });

    describe('Key/mouse event processing', () => {
      it('sets correct state from event with arrow keys', async () => {
        const { type, click } = userEvent;
        renderSlider({
          onClick,
          onChange,
          min: 0,
          max: 100,
        });
        // Click events should fire
        const theSlider = screen.getByRole('slider');
        await click(theSlider);
        expect(onClick).toHaveBeenCalledTimes(1);
        await type(theSlider, '{ArrowRight}');
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 2,
        });
        await type(theSlider, '{ArrowLeft}');
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 1,
        });
        await type(theSlider, '{ArrowUp}');
        expect(onChange).toHaveBeenCalledTimes(3);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 2,
        });
        await type(theSlider, '{ArrowDown}');
        expect(onChange).toHaveBeenCalledTimes(4);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 1,
        });
      });

      it('sets correct state from event with a clientX in a mousemove', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        const { container } = renderSlider({
          onChange,
          min: 0,
          max: 100,
        });
        const theSlider = screen.getByRole('slider');
        mouseDown(theSlider, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        mouseUp(theSlider);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 100,
        });
      });

      it('should set state from a touch interaction', async () => {
        renderSlider({
          ariaLabelInput: inputAriaValue,
          value: 0,
          min: 0,
          max: 100,
          onChange,
        });

        const slider = screen.getByRole('slider');
        const sliderRoot = screen.getByRole('presentation');

        jest
          .spyOn(sliderRoot, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 0, width: 100 }));

        fireEvent.touchStart(slider, { touches: [{ clientX: 75 }] });
        fireEvent.touchEnd(document);

        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith({
            value: 75,
          });
        });
      });

      it('should call release', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        const { container } = renderSlider({
          onRelease,
          min: 0,
          max: 100,
        });
        const theSlider = screen.getByRole('slider');
        mouseDown(theSlider, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        mouseUp(theSlider);
        expect(onRelease).toHaveBeenCalled();
      });

      it('should not call onRelease', () => {
        const { mouseDown, mouseMove } = fireEvent;
        const { container } = renderSlider({
          onRelease,
          min: 0,
          max: 100,
        });
        const theSlider = screen.getByRole('slider');
        mouseDown(theSlider, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        expect(onRelease).not.toHaveBeenCalled();
      });
    });
  });

  describe('behaves as expected - Two Handle Slider Component API', () => {
    it('should render children as expected', () => {
      renderTwoHandleSlider();
      const lowerElems = screen.getAllByLabelText(defaultAriaLabelInput);
      expect(lowerElems).toHaveLength(4);
      const upperElems = screen.getAllByLabelText(defaultAriaLabelInputUpper);
      expect(upperElems).toHaveLength(4);
    });

    it('should apply the expected classes', () => {
      const { container } = renderTwoHandleSlider();

      expect(container.firstChild).toHaveClass(`${prefix}--form-item`);

      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
      [lowerThumb, upperThumb].forEach((elem) => {
        expect(elem).toHaveClass(`${prefix}--slider__thumb`);
      });
      expect(lowerThumb).toHaveClass(`${prefix}--slider__thumb--lower`);
      expect(upperThumb).toHaveClass(`${prefix}--slider__thumb--upper`);

      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      [lowerInput, upperInput].forEach((elem) =>
        expect(elem).toHaveClass(
          `${prefix}--text-input`,
          `${prefix}--slider-text-input`
        )
      );
      expect(lowerInput).toHaveClass(`${prefix}--slider-text-input--lower`);
      expect(upperInput).toHaveClass(`${prefix}--slider-text-input--upper`);
    });

    it('should swap handle icons for RTL two handle sliders', async () => {
      const originalDir = document.dir;

      document.dir = 'rtl';

      try {
        renderTwoHandleSlider();

        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');

        await waitFor(() => {
          expect(
            within(lowerThumb).getAllByLabelText(defaultAriaLabelInputUpper)
          ).toHaveLength(2);
          expect(
            within(lowerThumb).queryByLabelText(defaultAriaLabelInput)
          ).not.toBeInTheDocument();
          expect(
            within(upperThumb).getAllByLabelText(defaultAriaLabelInput)
          ).toHaveLength(2);
          expect(
            within(upperThumb).queryByLabelText(defaultAriaLabelInputUpper)
          ).not.toBeInTheDocument();
        });
      } finally {
        document.dir = originalDir;
      }
    });

    it('should be able to apply a disabled state', () => {
      renderTwoHandleSlider({ disabled: true });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      [lowerInput, upperInput].forEach((elem) => expect(elem).toBeDisabled());
    });

    it('should be able to apply a warning state', () => {
      renderTwoHandleSlider({
        warn: true,
        warnText: 'Warning message',
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
      });
      expect(screen.getByText('Warning message')).toBeInTheDocument();
    });

    it('should be able to apply an invalid state', () => {
      renderTwoHandleSlider({
        invalid: true,
        invalidText: 'Error message',
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
      });
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    it('should be able to set value via props', () => {
      renderTwoHandleSlider({
        ariaLabelInput: 'Lower bound',
        unstable_ariaLabelInputUpper: 'Upper bound',
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
      });
      const lowerInput = screen.getByLabelText(/lower bound/i, {
        selector: 'input',
      });
      const lowerSlider = screen.getByLabelText(/lower bound/i, {
        selector: '[role=slider]',
      });
      const upperInput = screen.getByLabelText(/upper bound/i, {
        selector: 'input',
      });
      const upperSlider = screen.getByLabelText(/upper bound/i, {
        selector: '[role=slider]',
      });

      expect(parseInt(lowerInput.getAttribute('value'))).toEqual(
        initialValueLower
      );
      expect(parseInt(lowerSlider.getAttribute('aria-valuenow'))).toEqual(
        initialValueLower
      );
      expect(parseInt(upperInput.getAttribute('value'))).toEqual(
        initialValueUpper
      );
      expect(parseInt(upperSlider.getAttribute('aria-valuenow'))).toEqual(
        initialValueUpper
      );
    });

    it('should change the value upon interacting with the slider', async () => {
      const { keyboard, click } = userEvent;
      renderTwoHandleSlider({
        onClick,
        onChange,
        value: 10,
        unstable_valueUpper: 90,
        min: 0,
        max: 100,
      });

      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      // Keyboard interactions on the lower thumb.
      await click(lowerThumb);
      expect(lowerThumb).toHaveFocus();
      expect(onClick).toHaveBeenCalledTimes(1);
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 11, valueUpper: 90 });
      expect(lowerThumb).toHaveAttribute('aria-valuenow', '11');
      expect(upperThumb).toHaveAttribute('aria-valuemin', '11');
      expect(lowerInput).toHaveValue(11);
      await keyboard('{ArrowLeft}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 90 });
      expect(lowerThumb).toHaveAttribute('aria-valuenow', '10');
      expect(upperThumb).toHaveAttribute('aria-valuemin', '10');
      expect(lowerInput).toHaveValue(10);
      await keyboard('{Shift>}{ArrowRight}{/Shift}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 14, valueUpper: 90 });
      expect(lowerThumb).toHaveAttribute('aria-valuenow', '14');
      expect(upperThumb).toHaveAttribute('aria-valuemin', '14');
      expect(lowerInput).toHaveValue(14);
      await keyboard('{Shift>}{ArrowLeft}{/Shift}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 90 });
      expect(lowerThumb).toHaveAttribute('aria-valuenow', '10');
      expect(upperThumb).toHaveAttribute('aria-valuemin', '10');
      expect(lowerInput).toHaveValue(10);

      // Keyboard interactions on the upper thumb, lets mix it up and do the up
      // and down arrow keys this time.
      // Note: Somewhat unintuitively, a click on the upperThumb in the moves it
      // as close to the lowerThumb as possible. This is because the elements
      // in Jest don't exist in a specific position, layer and size.
      // @see https://testing-library.com/docs/user-event/pointer
      await click(upperThumb);
      expect(upperThumb).toHaveFocus();
      await keyboard('{ArrowUp}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 11 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '11');
      expect(lowerThumb).toHaveAttribute('aria-valuemax', '11');
      expect(upperInput).toHaveValue(11);
      await keyboard('{ArrowDown}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 10 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '10');
      expect(lowerThumb).toHaveAttribute('aria-valuemax', '10');
      expect(upperInput).toHaveValue(10);
      await keyboard('{Shift>}{ArrowUp}{/Shift}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 14 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '14');
      expect(lowerThumb).toHaveAttribute('aria-valuemax', '14');
      expect(upperInput).toHaveValue(14);
      await keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 10, valueUpper: 10 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '10');
      expect(lowerThumb).toHaveAttribute('aria-valuemax', '10');
      expect(upperInput).toHaveValue(10);
    });

    it('should step the upper handle down from a `max` between steps', async () => {
      const { keyboard, tab } = userEvent;
      renderTwoHandleSlider({
        onChange,
        value: 1,
        unstable_valueUpper: 10,
        min: 1,
        max: 10,
        step: 2,
      });
      const [, upperThumb] = screen.getAllByRole('slider');
      // Focus with Tab: a click would move the value to the pointer position
      await tab();
      await tab();
      await tab();
      expect(upperThumb).toHaveFocus();
      // The steps are 1, 3, 5, 7, 9, and `max` is 10
      await keyboard('{ArrowLeft}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 1, valueUpper: 9 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '9');
      await keyboard('{ArrowDown}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 1, valueUpper: 7 });
      await keyboard('{ArrowRight}');
      await keyboard('{ArrowRight}');
      expect(onChange).toHaveBeenLastCalledWith({ value: 1, valueUpper: 10 });
      expect(upperThumb).toHaveAttribute('aria-valuenow', '10');
    });

    it('should accurately position handles on mount', () => {
      const { container } = renderTwoHandleSlider({
        value: 50,
        unstable_valueUpper: 50,
        min: 0,
        max: 100,
      });
      const sliderWrapperLower = container.querySelector(
        `.${prefix}--slider__thumb-wrapper--lower`
      );
      const sliderWrapperUpper = container.querySelector(
        `.${prefix}--slider__thumb-wrapper--upper`
      );
      expect(sliderWrapperLower).toHaveStyle({ insetInlineStart: '50%' });
      expect(sliderWrapperUpper).toHaveStyle({ insetInlineStart: '50%' });
    });

    it('should update the filled track when switching to two handles after mount', async () => {
      const { container, rerender } = renderSlider({
        ariaLabelInput: defaultAriaLabelInput,
        value: 25,
        min: 0,
        max: 100,
      });
      const filledTrack = container.querySelector(
        `.${prefix}--slider__filled-track`
      );

      expect(filledTrack.style.transform).toBe(
        'translate(0%, -50%) scaleX(0.25)'
      );

      rerender(
        <Slider
          labelText="Slider"
          value={25}
          min={0}
          max={100}
          step={defaultStep}
          invalidText="Invalid"
          warnText="Warning"
          ariaLabelInput={defaultAriaLabelInput}
          unstable_valueUpper={75}
          unstable_ariaLabelInputUpper={defaultAriaLabelInputUpper}
        />
      );

      await waitFor(() => {
        expect(screen.getAllByRole('slider')).toHaveLength(2);
        expect(filledTrack.style.transform).toBe(
          'translate(25%, -50%) scaleX(0.5)'
        );
      });

      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
      const sliderWrapperLower = container.querySelector(
        `.${prefix}--slider__thumb-wrapper--lower`
      );
      const sliderWrapperUpper = container.querySelector(
        `.${prefix}--slider__thumb-wrapper--upper`
      );

      expect(lowerThumb).toHaveAttribute('aria-valuenow', '25');
      expect(upperThumb).toHaveAttribute('aria-valuenow', '75');
      expect(sliderWrapperLower).toHaveStyle({ insetInlineStart: '25%' });
      expect(sliderWrapperUpper).toHaveStyle({ insetInlineStart: '75%' });
    });

    it('marks input field as hidden if hidden via props', () => {
      const { container } = renderTwoHandleSlider({
        hideTextInput: true,
      });
      const [lowerInput, upperInput] = container.querySelectorAll(
        `.${prefix}--text-input.${prefix}--slider-text-input`
      );
      expect(lowerInput).toHaveAttribute('type', 'hidden');
      expect(upperInput).toHaveAttribute('type', 'hidden');
    });

    it('supports custom formatting on the tooltip when input is hidden', () => {
      const { container } = renderTwoHandleSlider({
        min: 0,
        max: 100,
        value: 50,
        unstable_valueUpper: 70,
        formatLabel: (value) => `${value}%`,
        hideTextInput: true,
      });

      const rangeLabels = container.querySelectorAll(
        `.${prefix}--slider__range-label`
      );

      const valueLabels = container.querySelectorAll(
        `.${prefix}--popover-content.${prefix}--tooltip-content`
      );

      expect(rangeLabels[0]).toHaveTextContent('0%');
      expect(rangeLabels[1]).toHaveTextContent('100%');
      expect(valueLabels[0]).toHaveTextContent('50%');
      expect(valueLabels[1]).toHaveTextContent('70%');
    });

    it('allows user to set invalid value when typing in input field', async () => {
      const { type } = userEvent;
      renderTwoHandleSlider({
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
        onChange,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const [lowerThumb] = screen.getAllByRole('slider');

      await userEvent.clear(lowerInput);
      await type(lowerInput, '999');
      expect(parseInt(lowerThumb.getAttribute('aria-valuenow'))).toEqual(999);
      expect(onChange).toHaveBeenLastCalledWith({
        value: 999,
        valueUpper: initialValueUpper,
      });
    });

    it('sets correct state when typing a valid value in input field', async () => {
      const { type, clear } = userEvent;
      renderTwoHandleSlider({
        value: initialValue,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
        onChange,
      });

      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });

      await clear(lowerInput);
      await type(lowerInput, '12');
      expect(onChange).toHaveBeenLastCalledWith({
        value: 12,
        valueUpper: initialValueUpper,
      });

      await clear(upperInput);
      await type(upperInput, '60');
      expect(onChange).toHaveBeenLastCalledWith({ value: 12, valueUpper: 60 });
    });

    it('should check for auto-correct on the input', async () => {
      const { type, tab, keyboard, clear } = userEvent;
      renderTwoHandleSlider({
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
        onChange,
      });

      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });

      // Test the lower input by tabbing away to trigger autocorrect.
      await clear(lowerInput);
      await type(lowerInput, '999');
      await tab();
      expect(lowerThumb).toHaveAttribute('aria-valuenow', '90');
      expect(onChange).toHaveBeenLastCalledWith({
        value: 90,
        valueUpper: initialValueUpper,
      });
      expect(lowerInput).not.toHaveClass(`${prefix}--text-input--invalid`);
      expect(lowerInput).toHaveValue(90);

      // Test the upper input by hitting Enter to trigger autocorrect.
      await clear(upperInput);
      await type(upperInput, '999');
      await keyboard('{Enter}');
      expect(upperThumb).toHaveAttribute('aria-valuenow', '100');
      expect(onChange).toHaveBeenLastCalledWith({
        value: 90,
        valueUpper: 100,
      });
      expect(upperInput).not.toHaveClass(`${prefix}--text-input--invalid`);
      expect(upperInput).toHaveValue(100);
    });

    it('should not apply the given id to the elements with role of slider', () => {
      const testId = 'slider-test-custom-id';
      renderTwoHandleSlider({ id: testId });
      const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
      expect(lowerThumb).not.toHaveAttribute('id');
      expect(upperThumb).not.toHaveAttribute('id');
    });

    it('should apply a custom input type', () => {
      const customInputType = 'text';
      renderTwoHandleSlider({
        inputType: customInputType,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      expect(lowerInput).toHaveAttribute('type', customInputType);
      expect(upperInput).toHaveAttribute('type', customInputType);
    });

    it('should apply a custom input name', () => {
      const customInputNameLower = 'myLowerBound';
      const customInputNameUpper = 'myUpperBound';
      renderTwoHandleSlider({
        name: customInputNameLower,
        unstable_nameUpper: customInputNameUpper,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      expect(lowerInput).toHaveAttribute('name', customInputNameLower);
      expect(upperInput).toHaveAttribute('name', customInputNameUpper);
    });

    it('should mark an empty input as invalid when using the required prop', async () => {
      const { tab, clear } = userEvent;
      renderTwoHandleSlider({
        required: true,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });

      expect(lowerInput).toBeRequired();
      expect(upperInput).toBeRequired();
      await clear(lowerInput);
      await tab();
      expect(lowerInput).toHaveClass(`${prefix}--text-input--invalid`);
    });

    it('should respect readOnly prop', async () => {
      const { click, keyboard, type } = userEvent;
      renderTwoHandleSlider({
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        onClick,
        onChange,
        readOnly: true,
      });

      // Click events should fire
      const [lowerThumb] = screen.getAllByRole('slider');
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });

      await click(lowerThumb);
      await keyboard('{ArrowRight}');
      expect(lowerThumb).not.toHaveFocus();
      expect(lowerInput).toHaveValue(initialValueLower);
      expect(lowerThumb).toHaveAttribute(
        'aria-valuenow',
        `${initialValueLower}`
      );
      await type(lowerInput, '{selectall}20');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should allow upper handle to reach `max` when `max` is not divisible by `step`', () => {
      const { mouseDown, mouseMove, mouseUp } = fireEvent;
      const { container } = renderTwoHandleSlider({
        value: 0,
        unstable_valueUpper: 400,
        min: 0,
        max: 435,
        step: 50,
        onChange,
      });
      const upperHandle = screen.getAllByRole('slider')[1];

      // Simulate dragging the upper handle far to the right.
      mouseDown(upperHandle, { clientX: 10 });
      mouseMove(container.firstChild, { clientX: 1000 });
      mouseUp(upperHandle);

      // `onChange` should be called with the upper value equal to `max`.
      expect(onChange).toHaveBeenLastCalledWith({
        value: 0,
        valueUpper: 435,
      });
    });

    it('should not display warn if disabled', () => {
      renderTwoHandleSlider({
        disabled: true,
        warn: true,
        warnText: 'Warning message',
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      const warnMessage = screen.queryByText('Warning message');
      expect(warnMessage).not.toBeInTheDocument();
      expect(lowerInput).not.toHaveAttribute('data-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('data-invalid', 'true');
      expect(lowerInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('aria-invalid', 'true');
    });

    it('should not display warn if readOnly', () => {
      renderTwoHandleSlider({
        readOnly: true,
        warn: true,
        warnText: 'Warning message',
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      const warnMessage = screen.queryByText('Warning message');
      expect(warnMessage).not.toBeInTheDocument();
      expect(lowerInput).not.toHaveAttribute('data-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('data-invalid', 'true');
      expect(lowerInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('aria-invalid', 'true');
    });

    it('should not display invalid message if disabled', () => {
      renderTwoHandleSlider({
        disabled: true,
        invalid: true,
        invalidText: 'Error message',
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      const invalidMessage = screen.queryByText('Error message');
      expect(invalidMessage).not.toBeInTheDocument();
      expect(lowerInput).not.toHaveAttribute('data-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('data-invalid', 'true');
      expect(lowerInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('aria-invalid', 'true');
    });

    it('should not display invalid message if readOnly', () => {
      renderTwoHandleSlider({
        readOnly: true,
        invalid: true,
        invalidText: 'Error message',
      });

      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      const invalidMessage = screen.queryByText('Error message');
      expect(invalidMessage).not.toBeInTheDocument();
      expect(lowerInput).not.toHaveAttribute('data-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('data-invalid', 'true');
      expect(lowerInput).not.toHaveAttribute('aria-invalid', 'true');
      expect(upperInput).not.toHaveAttribute('aria-invalid', 'true');
    });

    it('should prioritize disabled over readOnly when both are true', () => {
      renderTwoHandleSlider({
        disabled: true,
        readOnly: true,
      });

      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });
      expect(lowerInput).toBeDisabled();
      expect(upperInput).toBeDisabled();
      expect(lowerInput).not.toHaveAttribute('readonly');
      expect(upperInput).not.toHaveAttribute('readonly');
      expect(
        document.querySelector(`.${prefix}--slider-container--readonly`)
      ).toBeNull();
    });

    it('should clear invalid state when invalid changes to false', async () => {
      const { rerender } = renderTwoHandleSlider({
        invalid: true,
        invalidText: 'Error message',
        value: initialValueLower,
        unstable_valueUpper: initialValueUpper,
        min: 0,
        max: 100,
      });
      const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
        selector: 'input',
      });
      const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
        selector: 'input',
      });

      await waitFor(() => {
        expect(lowerInput).toHaveAttribute('aria-invalid', 'true');
        expect(upperInput).toHaveAttribute('aria-invalid', 'true');
      });

      rerender(
        <Slider
          labelText="Slider"
          value={initialValueLower}
          unstable_valueUpper={initialValueUpper}
          min={0}
          max={100}
          step={defaultStep}
          invalid={false}
          invalidText="Error message"
          warnText="Warning"
          ariaLabelInput={defaultAriaLabelInput}
          unstable_ariaLabelInputUpper={defaultAriaLabelInputUpper}
        />
      );

      await waitFor(() => {
        expect(lowerInput).not.toHaveAttribute('aria-invalid', 'true');
        expect(upperInput).not.toHaveAttribute('aria-invalid', 'true');
      });
    });

    describe('Error handling, expected behavior from event handlers', () => {
      it('handles non-number typed into input field', async () => {
        const { type, tab } = userEvent;
        renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange,
        });
        const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
          selector: 'input',
        });
        const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
          selector: 'input',
        });
        await type(lowerInput, '{Space}');
        await tab(); // Brings focus out of input
        expect(onChange).not.toHaveBeenCalled();
        await type(upperInput, '{Space}');
        await tab(); // Brings focus out of input
        expect(onChange).not.toHaveBeenCalled();
      });

      it('gracefully tolerates empty event passed to _onDrag', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        const { container } = renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange,
        });
        const [lowerThumb] = screen.getAllByRole('slider');
        mouseDown(lowerThumb, { clientX: 0 });
        mouseMove(container.firstChild, { clientX: 0 });
        mouseUp(lowerThumb);
        expect(onChange).not.toHaveBeenCalled();
        // re-instate tests in follow-up PR. the error exists in the component
      });

      it('should call onBlur as expected', async () => {
        const { type, tab } = userEvent;
        renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onBlur,
        });
        const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
          selector: 'input',
        });
        await type(lowerInput, '{Space}');
        await tab(); // Brings focus out of input
        expect(onBlur).toHaveBeenCalledTimes(1);
      });

      it('should call onKeyDown as expected', async () => {
        const { click, keyboard } = userEvent;
        renderTwoHandleSlider({
          onKeyDown,
        });
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
        await click(lowerThumb);
        await keyboard('{ArrowRight}');
        await keyboard('{ArrowRight}');
        await click(upperThumb);
        await keyboard('{ArrowLeft}');
        await keyboard('{ArrowLeft}');
        expect(onKeyDown).toHaveBeenCalledTimes(4);
      });

      it('should gracefully handle non-numeric keys', async () => {
        const { type } = userEvent;
        renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange,
          inputType: 'text',
        });
        const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
          selector: 'input',
        });
        const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
          selector: 'input',
        });
        await type(lowerInput, '{selectall}a');
        expect(onChange).not.toHaveBeenCalled();
        await type(upperInput, '{selectall}a');
        expect(onChange).not.toHaveBeenCalled();
      });
    });

    describe('Disabled state', () => {
      it('should do nothing when trying to type in the input', async () => {
        const { type } = userEvent;
        renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange: onChange,
          disabled: true,
        });
        const lowerInput = screen.getByLabelText(defaultAriaLabelInput, {
          selector: 'input',
        });
        const upperInput = screen.getByLabelText(defaultAriaLabelInputUpper, {
          selector: 'input',
        });
        await type(lowerInput, '1');
        expect(onChange).not.toHaveBeenCalled();
        await type(upperInput, '99');
        expect(onChange).not.toHaveBeenCalled();
      });

      it('should do nothing when trying to drag', () => {
        const { mouseDown, mouseMove, mouseUp } = fireEvent;
        const { container } = renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange: onChange,
          disabled: true,
        });
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
        mouseDown(lowerThumb, { clientX: 0 });
        mouseMove(container.firstChild, { clientX: 0 });
        mouseUp(lowerThumb);
        mouseDown(upperThumb, { clientX: 0 });
        mouseMove(container.firstChild, { clientX: 0 });
        mouseUp(upperThumb);
        expect(onChange).not.toHaveBeenCalled();
      });

      it('should not change slider value when using arrow key', async () => {
        const { click, type } = userEvent;
        renderTwoHandleSlider({ disabled: true });
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
        await click(lowerThumb);
        await type(lowerThumb, '{ArrowRight}');
        expect(lowerThumb).toHaveAttribute(
          'aria-valuenow',
          `${defaultSliderValue}`
        );
        await click(upperThumb);
        await type(upperThumb, '{ArrowLeft}');
        expect(upperThumb).toHaveAttribute(
          'aria-valuenow',
          `${defaultSliderValueUpper}`
        );
      });
    });

    describe('Key/mouse event processing', () => {
      it('sets correct state from event with a clientX in a mousemove', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        const { container } = renderTwoHandleSlider({
          value: initialValueLower,
          unstable_valueUpper: initialValueUpper,
          min: 0,
          max: 100,
          onChange,
        });
        const [lowerThumb] = screen.getAllByRole('slider');
        mouseDown(lowerThumb, { clientX: 100 });
        mouseMove(container.firstChild, { clientX: 1000 });
        mouseUp(lowerThumb);
        expect(onChange).toHaveBeenLastCalledWith({
          value: 90,
          valueUpper: initialValueUpper,
        });
      });

      it('should choose the lower handle when dragging from the track nearer to it', async () => {
        renderTwoHandleSlider({
          value: 20,
          unstable_valueUpper: 80,
          min: 0,
          max: 100,
          onChange,
        });

        const sliderRoot = screen.getByRole('presentation');
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');

        jest
          .spyOn(sliderRoot, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 0, width: 100 }));
        jest
          .spyOn(lowerThumb, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 20, width: 10 }));
        jest
          .spyOn(upperThumb, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 80, width: 10 }));

        fireEvent.mouseDown(sliderRoot, { clientX: 26 });
        fireEvent.mouseUp(document);

        expect(lowerThumb).toHaveFocus();
        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith({
            value: 26,
            valueUpper: 80,
          });
        });
      });

      it('should choose the upper handle when dragging from the track nearer to it', async () => {
        renderTwoHandleSlider({
          value: 20,
          unstable_valueUpper: 80,
          min: 0,
          max: 100,
          onChange,
        });

        const sliderRoot = screen.getByRole('presentation');
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');

        jest
          .spyOn(sliderRoot, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 0, width: 100 }));
        jest
          .spyOn(lowerThumb, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 20, width: 10 }));
        jest
          .spyOn(upperThumb, 'getBoundingClientRect')
          .mockImplementation(() => createDOMRect({ left: 80, width: 10 }));

        fireEvent.mouseDown(sliderRoot, { clientX: 84 });
        fireEvent.mouseUp(document);

        expect(upperThumb).toHaveFocus();
        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith({
            value: 20,
            valueUpper: 84,
          });
        });
      });

      it('should call release', () => {
        const { mouseDown, mouseUp, mouseMove } = fireEvent;
        const { container } = renderTwoHandleSlider({
          onRelease,
        });
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
        mouseDown(lowerThumb, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        mouseUp(lowerThumb);
        expect(onRelease).toHaveBeenCalledTimes(1);
        mouseDown(upperThumb, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        mouseUp(upperThumb);
        expect(onRelease).toHaveBeenCalledTimes(2);
      });

      it('should not call onRelease', () => {
        const { mouseDown, mouseMove } = fireEvent;
        const { container } = renderTwoHandleSlider({
          onRelease,
        });
        const [lowerThumb, upperThumb] = screen.getAllByRole('slider');
        mouseDown(lowerThumb, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        expect(onRelease).not.toHaveBeenCalled();

        mouseDown(upperThumb, { clientX: 10 });
        mouseMove(container.firstChild, { clientX: 1000 });
        expect(onRelease).not.toHaveBeenCalled();
      });

      it("should round the slider's value when using small step values", async () => {
        const { keyboard, click } = userEvent;

        renderTwoHandleSlider({
          value: 0,
          min: 0,
          max: 1,
          step: 0.1,
          onChange,
        });
        const leftHandle = screen.getAllByRole('slider')[0];

        await click(leftHandle);
        await keyboard('{ArrowRight}');
        await keyboard('{ArrowRight}');
        await keyboard('{ArrowRight}');
        await keyboard('{ArrowRight}');

        // Retrieve the last call to `onChange`.
        const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];

        // Assert that the value was updated correctly (i.e., not
        // 0.30000000000000004).
        expect(lastCall.value).toBe(0.4);
      });
    });
  });
});
