/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import TextInput from '../TextInput';
import userEvent from '@testing-library/user-event';
import { act, render, screen, waitFor } from '@testing-library/react';
import { AILabel } from '../../AILabel';
import { FeatureFlags } from '../../FeatureFlags';

const prefix = 'cds';

describe('TextInput', () => {
  describe('renders as expected - Component API', () => {
    it('should warn without throwing for interactive content in labelText', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => {
        render(
          <TextInput
            id="input-1"
            labelText={
              <>
                TextInput label <a href="/">Help</a>
              </>
            }
          />
        );
      }).not.toThrow();

      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Warning: The TextInput component `labelText` prop must have no interactive content'
        )
      );
      expect(errorSpy).not.toHaveBeenCalled();
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Help' })).toBeInTheDocument();

      spy.mockRestore();
      errorSpy.mockRestore();
    });

    it('should throw for interactive content in labelText when the v12 release flag is enabled', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() =>
        render(
          <FeatureFlags enableV12Release>
            <TextInput
              id="input-1"
              labelText={
                <span>
                  Terms <a href="/terms">Terms & Conditions</a>
                </span>
              }
            />
          </FeatureFlags>
        )
      ).toThrow(
        'The TextInput component `labelText` prop must have no interactive content'
      );

      spy.mockRestore();
    });

    it('should allow non-interactive content in labelText', () => {
      expect(() => {
        render(
          <TextInput
            id="input-1"
            labelText={
              <>
                TextInput label <span>additional label content</span>
              </>
            }
          />
        );
      }).not.toThrow();
    });

    it('should spread extra props onto the input element', () => {
      render(
        <TextInput
          data-testid="test-id"
          id="input-1"
          labelText="TextInput label"
        />
      );

      expect(screen.getByRole('textbox')).toHaveAttribute(
        'data-testid',
        'test-id'
      );
    });

    it('should support a custom `className` prop on the outermost element', () => {
      const { container } = render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          className="custom-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should respect defaultValue prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          defaultValue="This is default text"
        />
      );

      expect(screen.getByRole('textbox')).toHaveValue('This is default text');
    });

    it('should respect disabled prop', () => {
      render(<TextInput id="input-1" labelText="TextInput label" disabled />);

      expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('should respect helperText prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          helperText="This is helper text"
        />
      );

      expect(screen.getByText('This is helper text')).toBeInTheDocument();
      expect(screen.getByText('This is helper text')).toHaveClass(
        `${prefix}--form__helper-text`
      );
    });

    it('should render helperText with value 0', () => {
      render(<TextInput id="input-1" labelText="label" helperText={0} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should not render helperText when helperText is an empty string', () => {
      const { container } = render(
        <TextInput id="input-1" labelText="TextInput label" helperText="" />
      );

      expect(
        container.querySelector(`.${prefix}--form__helper-text`)
      ).not.toBeInTheDocument();
      expect(screen.getByRole('textbox')).not.toHaveAttribute(
        'aria-describedby'
      );
    });

    it('should respect hideLabel prop', () => {
      render(<TextInput id="input-1" labelText="TextInput label" hideLabel />);

      expect(screen.getByText('TextInput label')).toBeInTheDocument();
      expect(screen.getByText('TextInput label')).toHaveClass(
        `${prefix}--visually-hidden`
      );
    });

    it('should respect id prop', () => {
      render(<TextInput id="input-1" labelText="TextInput label" />);

      expect(screen.getByRole('textbox')).toHaveAttribute('id', 'input-1');
    });

    it('should respect inline prop', () => {
      const { container } = render(
        <TextInput id="input-1" labelText="TextInput label" inline />
      );

      expect(container.firstChild).toHaveClass(
        `${prefix}--text-input-wrapper--inline`
      );
    });

    it('should respect invalid prop', () => {
      const { container } = render(
        <TextInput
          id="input-1"
          labelText="TextInput"
          invalid
          invalidText="Invalid"
        />
      );

      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      const invalidIcon = container.querySelector(
        `svg.${prefix}--text-input__invalid-icon`
      );

      expect(screen.getByRole('textbox')).toHaveAttribute('data-invalid');
      expect(screen.getByRole('textbox')).toHaveClass(
        `${prefix}--text-input--invalid`
      );
      expect(invalidIcon).toBeInTheDocument();
    });

    it('should respect invalidText prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput"
          invalid
          invalidText="This is invalid text"
        />
      );

      expect(screen.getByText('This is invalid text')).toBeInTheDocument();
      expect(screen.getByText('This is invalid text')).toHaveClass(
        `${prefix}--form-requirement`
      );
    });

    it('should set aria-errormessage to the invalid message element id', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput"
          invalid
          invalidText="This is invalid text"
        />
      );

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-errormessage', 'input-1-error-msg');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('This is invalid text')).toHaveAttribute(
        'id',
        'input-1-error-msg'
      );
    });

    it('should use aria-describedby for helper text when not invalid', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput"
          helperText="Helper copy"
        />
      );

      const helper = screen.getByText('Helper copy');
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-describedby', helper.id);
      expect(input).not.toHaveAttribute('aria-errormessage');
    });

    it('should not set aria-describedby to helper id when invalid', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput"
          invalid
          invalidText="Error"
          helperText="Helper copy"
        />
      );

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-errormessage', 'input-1-error-msg');
      expect(input).not.toHaveAttribute('aria-describedby');
    });

    it('should respect labelText prop', () => {
      render(<TextInput id="input-1" labelText="TextInput label" />);

      expect(screen.getByText('TextInput label')).toBeInTheDocument();
      expect(screen.getByText('TextInput label')).toHaveClass(
        `${prefix}--label`
      );
    });

    it('should render labelText with value 0', () => {
      render(<TextInput id="input-1" labelText={0} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should respect placeholder prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          placeholder="Placeholder text"
        />
      );

      expect(
        screen.getByPlaceholderText('Placeholder text')
      ).toBeInTheDocument();
    });

    it('should respect size prop', () => {
      render(<TextInput id="input-1" labelText="TextInput label" size="sm" />);

      expect(screen.getByRole('textbox')).toHaveClass(
        `${prefix}--text-input--sm`
      );
    });

    it('should respect type prop', () => {
      render(
        <TextInput id="input-1" labelText="TextInput label" type="text" />
      );

      expect(screen.getByRole('textbox')).toHaveAttribute(`type`, 'text');
    });

    it('should respect value prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          value="This is a test value"
        />
      );

      expect(screen.getByRole('textbox')).toHaveValue('This is a test value');
    });

    it('should respect warn prop', () => {
      const { container } = render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          warn
          warnText="Warning"
        />
      );

      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      const warnIcon = container.querySelector(
        `svg.${prefix}--text-input__invalid-icon--warning`
      );

      expect(screen.getByRole('textbox')).toHaveClass(
        `${prefix}--text-input--warning`
      );
      expect(warnIcon).toBeInTheDocument();
    });

    it('should respect warnText prop', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          warn
          warnText="This is warning text"
        />
      );

      expect(screen.getByText('This is warning text')).toBeInTheDocument();
      expect(screen.getByText('This is warning text')).toHaveClass(
        `${prefix}--form-requirement`
      );
    });

    it('should respect decorator prop', () => {
      render(
        <TextInput
          id="textarea-1"
          labelText="TextArea label"
          decorator={<AILabel />}
        />
      );
      expect(
        screen.getByRole('button', { name: 'AI Show information' })
      ).toBeInTheDocument();
    });

    it('should respect deprecated slug prop', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <TextInput
          id="textarea-1"
          labelText="TextArea label"
          slug={<AILabel />}
        />
      );
      expect(
        screen.getByRole('button', { name: 'AI Show information' })
      ).toBeInTheDocument();
      spy.mockRestore();
    });
  });

  describe('behaves as expected - Component API', () => {
    it.each([false, true])(
      'should process rapid controlled input with enableCounter=%s',
      async (enableCounter) => {
        const onChange = jest.fn();
        const onError = jest.fn((event) => event.preventDefault());
        const previousActEnvironment = globalThis.IS_REACT_ACT_ENVIRONMENT;
        function ControlledInput() {
          const [value, setValue] = React.useState('');
          return (
            <TextInput
              id="input-1"
              labelText="TextInput label"
              value={value}
              enableCounter={enableCounter}
              maxCount={200}
              onChange={(event) => {
                onChange(event);
                setValue(event.target.value);
              }}
            />
          );
        }

        const { unmount } = render(<ControlledInput />);
        const input = screen.getByRole('textbox');
        const setValue = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value'
        ).set;
        window.addEventListener('error', onError);
        // Preserve the microtask burst instead of flushing each event with act.
        globalThis.IS_REACT_ACT_ENVIRONMENT = false;
        try {
          for (let count = 1; count <= 150; count++) {
            setValue.call(input, 'x'.repeat(count));
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await Promise.resolve();
          }
          await waitFor(() => {
            expect(input).toHaveValue('x'.repeat(150));
            if (enableCounter) {
              expect(screen.getByText('150/200')).toBeInTheDocument();
            }
          });

          expect(onError).not.toHaveBeenCalled();
          expect(onChange).toHaveBeenCalledTimes(150);
        } finally {
          unmount();
          window.removeEventListener('error', onError);
          globalThis.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment;
        }
      }
    );

    it('should respect onChange prop', async () => {
      const onChange = jest.fn();
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          data-testid-="input-1"
          onChange={onChange}
        />
      );

      await userEvent.type(screen.getByRole('textbox'), 'x');
      expect(screen.getByRole('textbox')).toHaveValue('x');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.any(Object),
        })
      );
    });

    it('should respect onClick prop', async () => {
      const onClick = jest.fn();
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          data-testid-="input-1"
          onClick={onClick}
        />
      );

      await userEvent.click(screen.getByRole('textbox'));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.any(Object),
        })
      );
    });

    it('should not call `onClick` when the `<input>` is clicked but disabled', async () => {
      const onClick = jest.fn();
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          onClick={onClick}
          disabled
        />
      );

      await userEvent.click(screen.getByRole('textbox'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should respect readOnly prop', async () => {
      const onChange = jest.fn();
      const onClick = jest.fn();
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          onClick={onClick}
          onChange={onChange}
          readOnly
        />
      );

      // Click events should fire
      await userEvent.click(screen.getByRole('textbox'));
      expect(onClick).toHaveBeenCalledTimes(1);

      // Change events should *not* fire
      await userEvent.type(screen.getByRole('textbox'), 'x');
      expect(screen.getByRole('textbox')).not.toHaveValue('x');
      expect(onChange).toHaveBeenCalledTimes(0);
    });

    it('should not render counter with only enableCounter prop passed in', () => {
      render(
        <TextInput id="input-1" labelText="TextInput label" enableCounter />
      );

      const counter = screen.queryByText('0/5');

      expect(counter).not.toBeInTheDocument();
    });

    it('should not render counter with only maxCount prop passed in', () => {
      render(
        <TextInput id="input-1" labelText="TextInput label" enableCounter />
      );

      const counter = screen.queryByText('0/5');

      expect(counter).not.toBeInTheDocument();
    });

    it('should have the expected classes for counter', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          enableCounter
          maxCount={5}
        />
      );

      const counter = screen.queryByText('0/5');

      expect(counter).toBeInTheDocument();
    });

    it.each(['', 0, 'updated'])(
      'should count programmatic controlled value %p',
      (value) => {
        const props = {
          id: 'input-1',
          labelText: 'TextInput label',
          enableCounter: true,
          maxCount: 20,
          onChange: jest.fn(),
        };
        const { rerender } = render(<TextInput {...props} value="initial" />);

        rerender(<TextInput {...props} value={value} />);

        expect(screen.getByRole('textbox')).toHaveValue(value.toString());
        expect(
          screen.getByText(`${value.toString().length}/20`)
        ).toBeInTheDocument();
      }
    );

    it('should count the controlled value when the consumer rejects an edit', async () => {
      const onChange = jest.fn();
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          value="abc"
          onChange={onChange}
          enableCounter
          maxCount={20}
        />
      );

      await userEvent.type(screen.getByRole('textbox'), 'd');

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('textbox')).toHaveValue('abc');
      expect(screen.getByText('3/20')).toBeInTheDocument();
    });

    it('should count ref value when enableCounter is toggled)', async () => {
      // Test for issue #18520: TextInput missing ref check for initial value
      const TestComponent = () => {
        const [enableCounter, setEnableCounter] = React.useState(false);
        const inputRef = React.useRef(null);

        React.useEffect(() => {
          if (inputRef.current) {
            inputRef.current.value = 'FormValue';
          }
        }, []);

        return (
          <div>
            <TextInput
              ref={inputRef}
              id="input-1"
              labelText="TextInput label"
              enableCounter={enableCounter}
              maxCount={15}
            />
            <button onClick={() => setEnableCounter(true)}>
              Enable Counter
            </button>
          </div>
        );
      };

      render(<TestComponent />);

      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(screen.queryByText(/\/15/)).not.toBeInTheDocument();

      // Enable counter
      await userEvent.click(screen.getByText('Enable Counter'));
      expect(screen.getByText('9/15')).toBeInTheDocument();
    });

    it('should prioritize disabled over readOnly when both are true', () => {
      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          disabled={true}
          readOnly={true}
        />
      );

      const input = screen.getByLabelText('TextInput label');
      expect(input).toHaveAttribute('disabled', '');
      expect(input.disabled).toBe(true);
      expect(input.readOnly).toBe(false);
    });
  });

  describe('translateWithId', () => {
    const translateWithId = (id, { count, maxCount }) => {
      switch (id) {
        case 'carbon.text-input.counter.characters.remaining':
          return count === 1
            ? `Resta 1 caractere de ${maxCount}.`
            : `Restam ${count} caracteres de ${maxCount}.`;
        case 'carbon.text-input.counter.characters.max-reached':
          return `Limite de ${maxCount} caracteres atingido.`;
        default:
          throw new Error(`Unsupported id: ${id}`);
      }
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should update announcements for controlled values without a visible counter', () => {
      const props = {
        id: 'input-1',
        labelText: 'TextInput label',
        maxCount: 10,
        onChange: jest.fn(),
      };
      const { rerender } = render(<TextInput {...props} value="" />);

      rerender(<TextInput {...props} value="abcdef" />);
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(screen.getByRole('alert')).toHaveTextContent('4 characters left.');
    });

    it.each([
      ['123456789', '1 character left.'],
      ['12345', '5 characters left.'],
      ['1234567890', 'Maximum characters reached.'],
    ])(
      'should announce the default English message for "%s"',
      (defaultValue, message) => {
        render(
          <TextInput
            id="input-1"
            labelText="TextInput label"
            enableCounter
            maxCount={10}
            defaultValue={defaultValue}
          />
        );

        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(screen.getByRole('alert')).toHaveTextContent(message);
      }
    );

    it.each([
      ['123456789', 'Resta 1 caractere de 10.'],
      ['12345', 'Restam 5 caracteres de 10.'],
      ['1234567890', 'Limite de 10 caracteres atingido.'],
    ])(
      'should announce the translated message for "%s"',
      (defaultValue, message) => {
        render(
          <TextInput
            id="input-1"
            labelText="TextInput label"
            enableCounter
            maxCount={10}
            defaultValue={defaultValue}
            translateWithId={translateWithId}
          />
        );

        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(screen.getByRole('alert')).toHaveTextContent(message);
      }
    );

    it('should not pass `translateWithId` to the `<input>`', () => {
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      render(
        <TextInput
          id="input-1"
          labelText="TextInput label"
          translateWithId={translateWithId}
        />
      );

      expect(screen.getByRole('textbox')).not.toHaveAttribute(
        'translatewithid'
      );
      expect(errorSpy).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    });

    it('should not restart the announcement when `translateWithId` changes identity', () => {
      const props = {
        id: 'input-1',
        labelText: 'TextInput label',
        enableCounter: true,
        maxCount: 10,
        defaultValue: '123456789',
      };
      const { rerender } = render(
        <TextInput
          {...props}
          translateWithId={(...args) => translateWithId(...args)}
        />
      );

      act(() => {
        jest.advanceTimersByTime(500);
      });

      rerender(
        <TextInput
          {...props}
          translateWithId={(...args) => translateWithId(...args)}
        />
      );

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Resta 1 caractere de 10.'
      );
    });
  });

  describe.each([
    ['disabled', { disabled: true }],
    ['readOnly', { readOnly: true }],
    ['disabled and readOnly', { disabled: true, readOnly: true }],
  ])('validation when %s', (_state, stateProps) => {
    it.each(['invalid', 'warn'])(
      'should suppress %s feedback',
      (validation) => {
        const { container } = render(
          <TextInput
            id="input-1"
            labelText="TextInput"
            invalidText="Some error"
            warnText="Some warning"
            helperText="Helper text"
            {...{ [validation]: true }}
            {...stateProps}
          />
        );
        const input = screen.getByRole('textbox');

        expect(input).not.toHaveClass(`${prefix}--text-input--invalid`);
        expect(input).not.toHaveClass(`${prefix}--text-input--warning`);
        expect(input).not.toHaveAttribute('data-invalid');
        expect(input).not.toHaveAttribute('aria-invalid');
        expect(input).not.toHaveAttribute('aria-errormessage');
        expect(input).toHaveAttribute(
          'aria-describedby',
          screen.getByText('Helper text').id
        );
        expect(screen.queryByText('Some error')).not.toBeInTheDocument();
        expect(screen.queryByText('Some warning')).not.toBeInTheDocument();
        expect(
          container.querySelector(`.${prefix}--text-input__invalid-icon`)
        ).not.toBeInTheDocument();
        if (stateProps.disabled) {
          expect(input).toBeDisabled();
          input.focus();
          expect(input).not.toHaveFocus();
        }
      }
    );
  });

  describe.each(['disabled', 'readOnly'])('%s transitions', (state) => {
    it.each(['invalid', 'warn'])(
      'should restore %s feedback when editable again',
      (validation) => {
        const props = {
          id: 'input-1',
          labelText: 'TextInput',
          invalidText: 'Some error',
          warnText: 'Some warning',
          helperText: 'Helper text',
          [validation]: true,
        };
        const message =
          validation === 'invalid' ? 'Some error' : 'Some warning';
        const { rerender } = render(<TextInput {...props} />);
        const input = screen.getByRole('textbox');
        expect(screen.getByText(message)).toBeInTheDocument();

        rerender(<TextInput {...props} {...{ [state]: true }} />);
        expect(screen.queryByText(message)).not.toBeInTheDocument();
        expect(input).toHaveAttribute(
          'aria-describedby',
          screen.getByText('Helper text').id
        );

        rerender(<TextInput {...props} {...{ [state]: false }} />);
        const feedback = screen.getByText(message);
        expect(input).toHaveAttribute(
          validation === 'invalid' ? 'aria-errormessage' : 'aria-describedby',
          feedback.id
        );
        expect(input).toHaveClass(
          `${prefix}--text-input--${validation === 'invalid' ? 'invalid' : 'warning'}`
        );
      }
    );
  });
});
