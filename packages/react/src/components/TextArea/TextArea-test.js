/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import TextArea from '../TextArea';
import userEvent from '@testing-library/user-event';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, createEvent } from '@testing-library/react';
import { AILabel } from '../AILabel';

const prefix = 'cds';

describe('TextArea', () => {
  describe('renders as expected - Component API', () => {
    it('should throw for interactive content in labelText', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      try {
        expect(() => {
          render(
            <TextArea
              id="textarea-1"
              labelText={
                <>
                  TextArea label <button type="button">Help</button>
                </>
              }
            />
          );
        }).toThrow(
          'The TextArea component `labelText` prop must have no interactive content'
        );

        expect(errorSpy).toHaveBeenCalledWith(
          expect.stringContaining(
            'Error: The TextArea component `labelText` prop must have no interactive content'
          )
        );
      } finally {
        spy.mockRestore();
        errorSpy.mockRestore();
      }
    });

    it('should allow non-interactive content in labelText', () => {
      expect(() => {
        render(
          <TextArea
            id="textarea-1"
            labelText={
              <>
                TextArea label <span>additional label content</span>
              </>
            }
          />
        );
      }).not.toThrow();
    });

    it('should spread extra props onto the text area element', () => {
      render(
        <TextArea
          data-testid="test-id"
          id="area-1"
          labelText="TextArea label"
        />
      );

      expect(screen.getByRole('textbox')).toHaveAttribute(
        'data-testid',
        'test-id'
      );
    });

    it('should support a custom `className`', () => {
      const { container } = render(
        <TextArea
          className="custom-class"
          id="area-1"
          labelText="TextArea label"
        />
      );
      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('should not have cols by default', () => {
      render(<TextArea id="area-1" labelText="TextArea label" />);
      expect(screen.getByRole('textbox')).not.toHaveAttribute('cols');
    });

    it('should support custom cols', () => {
      render(<TextArea id="area-1" labelText="TextArea label" cols={200} />);
      expect(screen.getByRole('textbox')).toHaveAttribute('cols', '200');
    });

    it('should respect `defaultValue` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          defaultValue="This is default text"
        />
      );

      expect(screen.getByText('This is default text')).toBeInTheDocument();
    });

    it('should respect disabled prop', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" disabled />);

      expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('should respect `helperText` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          helperText="This is helper text"
        />
      );

      expect(screen.getByText('This is helper text')).toBeInTheDocument();
      expect(screen.getByText('This is helper text')).toHaveClass(
        `${prefix}--form__helper-text`
      );
    });

    it('should render helperText with value 0', () => {
      render(<TextArea id="textarea-1" labelText="label" helperText={0} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should not render helperText when helperText is an empty string', () => {
      const { container } = render(
        <TextArea id="textarea-1" labelText="TextArea label" helperText="" />
      );

      expect(
        container.querySelector(`.${prefix}--form__helper-text`)
      ).not.toBeInTheDocument();
      expect(screen.getByRole('textbox')).not.toHaveAttribute(
        'aria-describedby'
      );
    });

    it('should not set aria-describedby when helperText is omitted', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" />);
      expect(screen.getByRole('textbox')).not.toHaveAttribute(
        'aria-describedby'
      );
    });

    it('should set aria-describedby when helperText is 0', () => {
      render(<TextArea id="textarea-1" labelText="label" helperText={0} />);

      const textbox = screen.getByRole('textbox');
      const helperId = textbox.getAttribute('aria-describedby');

      expect(helperId).toMatch(/^text-area-helper-text-/);
      expect(document.getElementById(helperId)).toHaveTextContent('0');
    });

    it('should respect hideLabel prop', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" hideLabel />);

      expect(screen.getByText('TextArea label')).toBeInTheDocument();
      expect(screen.getByText('TextArea label')).toHaveClass(
        `${prefix}--visually-hidden`
      );
    });

    it('should respect id prop', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('id', 'textarea-1');
    });

    it('should respect invalid prop', () => {
      const { container } = render(
        <TextArea id="textarea-1" labelText="TextArea" invalid />
      );

      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      const invalidIcon = container.querySelector(
        `svg.${prefix}--text-area__invalid-icon`
      );

      expect(screen.getByRole('textbox')).toHaveClass(
        `${prefix}--text-area--invalid`
      );
      expect(invalidIcon).toBeInTheDocument();
    });

    it('should not show invalid state when disabled or readOnly', () => {
      const states = ['disabled', 'readOnly'];

      states.forEach((state) => {
        const { container, unmount } = render(
          <TextArea
            id={`textarea-${state}`}
            labelText="TextArea"
            disabled={state === 'disabled'}
            readOnly={state === 'readOnly'}
            invalid
            invalidText="Some error"
          />
        );

        expect(screen.getByRole('textbox')).not.toHaveClass(
          `${prefix}--text-area--invalid`
        );
        expect(screen.queryByText('Some error')).not.toBeInTheDocument();
        expect(
          container.querySelector(`svg.${prefix}--text-area__invalid-icon`)
        ).not.toBeInTheDocument();

        unmount();
      });
    });

    it('should apply aria-invalid when invalid', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea"
          invalid
          invalidText="Some error"
        />
      );
      expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid');
    });

    it('should set aria-errormessage to the invalid message element id', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea"
          invalid
          invalidText="Some error"
        />
      );

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute(
        'aria-errormessage',
        'textarea-1-error-msg'
      );
      expect(screen.getByText('Some error')).toHaveAttribute(
        'id',
        'textarea-1-error-msg'
      );
    });

    it('should use aria-describedby for helper text when not invalid', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea"
          helperText="Helper copy"
        />
      );

      const helper = screen.getByText('Helper copy');
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-describedby', helper.id);
      expect(input).not.toHaveAttribute('aria-errormessage');
    });

    it('should respect `invalidText` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea"
          invalid
          invalidText="This is invalid text"
        />
      );

      expect(screen.getByText('This is invalid text')).toBeInTheDocument();
      expect(screen.getByText('This is invalid text')).toHaveClass(
        `${prefix}--form-requirement`
      );
    });

    it('should respect `labelText` prop', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" />);

      expect(screen.getByText('TextArea label')).toBeInTheDocument();
      expect(screen.getByText('TextArea label')).toHaveClass(
        `${prefix}--label`
      );
    });

    it('should render labelText with value 0', () => {
      render(<TextArea id="textarea-1" labelText={0} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should respect `placeholder` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          placeholder="Placeholder text"
        />
      );

      expect(
        screen.getByPlaceholderText('Placeholder text')
      ).toBeInTheDocument();
    });

    it('should respect value prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          value="This is a test value"
        />
      );

      expect(screen.getByText('This is a test value')).toBeInTheDocument();
    });

    it('should respect warn prop', () => {
      const { container } = render(
        <TextArea id="textarea-1" labelText="TextArea label" warn />
      );

      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      const warnIcon = container.querySelector(
        `svg.${prefix}--text-area__invalid-icon--warning`
      );

      expect(screen.getByRole('textbox')).toHaveClass(
        `${prefix}--text-area--warn`
      );
      expect(warnIcon).toBeInTheDocument();
    });

    it('should not show warning state when disabled or readOnly', () => {
      const states = ['disabled', 'readOnly'];

      states.forEach((state) => {
        const { container, unmount } = render(
          <TextArea
            id={`textarea-${state}`}
            labelText="TextArea label"
            disabled={state === 'disabled'}
            readOnly={state === 'readOnly'}
            warn
            warnText="This is warning text"
          />
        );

        expect(screen.getByRole('textbox')).not.toHaveClass(
          `${prefix}--text-area--warn`
        );
        expect(
          screen.queryByText('This is warning text')
        ).not.toBeInTheDocument();
        expect(
          container.querySelector(
            `svg.${prefix}--text-area__invalid-icon--warning`
          )
        ).not.toBeInTheDocument();

        unmount();
      });
    });

    it('should respect `warnText` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          warn
          warnText="This is warning text"
        />
      );

      expect(screen.getByText('This is warning text')).toBeInTheDocument();
      expect(screen.getByText('This is warning text')).toHaveClass(
        `${prefix}--form-requirement`
      );
    });

    it('should respect rows prop', () => {
      render(<TextArea id="textarea-1" labelText="TextArea label" rows={25} />);
      expect(screen.getByRole('textbox')).toHaveAttribute('rows', '25');
    });

    it('should respect `enableCounter` and `maxCount` prop', () => {
      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          enableCounter={true}
          maxCount={500}
        />
      );
      expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '500');
      expect(screen.getByText('0/500')).toBeInTheDocument();
    });

    it('should respect decorator prop', () => {
      render(
        <TextArea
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
        <TextArea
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

    describe('behaves as expected - Component API', () => {
      it.each([
        [false, 'character'],
        [true, 'character'],
        [false, 'word'],
        [true, 'word'],
      ])(
        'should process rapid controlled input with enableCounter=%s and counterMode=%s',
        async (enableCounter, counterMode) => {
          const onChange = jest.fn();
          const onError = jest.fn((event) => event.preventDefault());
          const previousActEnvironment = globalThis.IS_REACT_ACT_ENVIRONMENT;
          function ControlledTextArea() {
            const [value, setValue] = React.useState('');
            return (
              <TextArea
                id="textarea-1"
                labelText="TextArea label"
                value={value}
                enableCounter={enableCounter}
                counterMode={counterMode}
                maxCount={200}
                onChange={(event) => {
                  onChange(event);
                  setValue(event.target.value);
                }}
              />
            );
          }

          const { unmount } = render(<ControlledTextArea />);
          const textarea = screen.getByRole('textbox');
          const setValue = Object.getOwnPropertyDescriptor(
            HTMLTextAreaElement.prototype,
            'value'
          ).set;
          const character = counterMode === 'word' ? 'word ' : 'x';
          window.addEventListener('error', onError);
          // Preserve the microtask burst instead of flushing each event with act.
          globalThis.IS_REACT_ACT_ENVIRONMENT = false;
          try {
            for (let count = 1; count <= 150; count++) {
              setValue.call(textarea, character.repeat(count));
              textarea.dispatchEvent(new Event('input', { bubbles: true }));
              await Promise.resolve();
            }
            await waitFor(() => {
              expect(textarea).toHaveValue(character.repeat(150));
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
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            data-testid-="textarea-1"
            onChange={onChange}
          />
        );

        const component = screen.getByRole('textbox');

        await userEvent.type(component, 'x');
        expect(component).toHaveValue('x');
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith(
          expect.objectContaining({
            target: expect.any(Object),
          })
        );
      });

      it('should respect `onClick` prop', async () => {
        const onClick = jest.fn();
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            data-testid-="textarea-1"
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
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            onClick={onClick}
            disabled
          />
        );

        await userEvent.click(screen.getByRole('textbox'));
        expect(onClick).not.toHaveBeenCalled();
      });

      it('should respect `readOnly` prop', async () => {
        const onChange = jest.fn();
        const onClick = jest.fn();
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            onClick={onClick}
            onChange={onChange}
            readOnly
          />
        );

        await userEvent.click(screen.getByRole('textbox'));
        expect(onClick).toHaveBeenCalledTimes(1);

        await userEvent.type(screen.getByRole('textbox'), 'x');
        expect(screen.getByRole('textbox')).not.toHaveValue('x');
        expect(onChange).toHaveBeenCalledTimes(0);
      });

      it('should prioritize disabled over readOnly when both are true', () => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            disabled={true}
            readOnly={true}
          />
        );

        const textarea = screen.getByRole('textbox');
        expect(textarea).toHaveAttribute('disabled', '');
        expect(textarea.disabled).toBe(true);
        expect(textarea.readOnly).toBe(false);
        expect(textarea).not.toHaveAttribute('aria-readonly');
      });

      it('should not render counter with only `enableCounter` prop passed in', () => {
        render(
          <TextArea id="textarea-1" labelText="TextArea label" enableCounter />
        );

        const counter = screen.queryByText('0/5');

        expect(counter).not.toBeInTheDocument();
      });

      it('should not render counter with only maxCount prop passed in', () => {
        render(
          <TextArea id="textarea-1" labelText="TextArea label" enableCounter />
        );

        const counter = screen.queryByText('0/5');

        expect(counter).not.toBeInTheDocument();
      });

      it('should have the expected classes for counter', () => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            enableCounter
            maxCount={5}
          />
        );

        const counter = screen.queryByText('0/5');

        expect(counter).toBeInTheDocument();
      });
    });
  });

  describe('word counter behaves as expected', () => {
    it('should preserve the controlled value when pasted text exceeds the word limit', () => {
      const onChange = jest.fn();
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          value="one"
          onChange={onChange}
          enableCounter
          counterMode="word"
          maxCount={3}
        />
      );
      const textarea = screen.getByRole('textbox');
      const paste = createEvent.paste(textarea, {
        clipboardData: { getData: () => 'two three four' },
      });

      fireEvent(textarea, paste);

      expect(paste.defaultPrevented).toBe(true);
      expect(textarea).toHaveValue('one');
      expect(screen.getByText('1/3')).toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should count programmatic controlled values when switching counter modes', () => {
      const props = {
        id: 'input-1',
        labelText: 'TextArea label',
        enableCounter: true,
        maxCount: 20,
        onChange: jest.fn(),
      };
      const { rerender } = render(
        <TextArea {...props} value="one two" counterMode="word" />
      );
      expect(screen.getByText('2/20')).toBeInTheDocument();

      rerender(<TextArea {...props} value="one two" counterMode="character" />);
      expect(screen.getByText('7/20')).toBeInTheDocument();

      rerender(<TextArea {...props} value="" counterMode="word" />);
      expect(screen.getByText('0/20')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toHaveValue('');
    });

    it('should correctly increase word count', async () => {
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter
          maxCount={10}
          counterMode="word"
        />
      );

      // by default should show 0
      expect(screen.getByText('0/10')).toBeInTheDocument();

      fireEvent.change(screen.getByRole('textbox'), {
        target: {
          value: 'one two three four five six seven eight nine ten',
        },
      });

      await waitFor(() => {
        expect(screen.getByText('10/10')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue(
          'one two three four five six seven eight nine ten'
        );
      });
    });

    it('should correctly decrease word count', async () => {
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter
          maxCount={10}
          counterMode="word"
          defaultValue="one two three four"
        />
      );

      // by default should show 4
      expect(screen.getByText('4/10')).toBeInTheDocument();

      fireEvent.change(screen.getByRole('textbox'), {
        target: {
          value: 'one two three',
        },
      });

      await waitFor(() => {
        expect(screen.getByText('3/10')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue('one two three');
      });
    });

    it('should correctly call onChange when no target value', async () => {
      const onChange = jest.fn();
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter
          maxCount={10}
          counterMode="word"
          defaultValue="A"
          onChange={onChange}
        />
      );

      // by default should show 1
      expect(screen.getByText('1/10')).toBeInTheDocument();

      fireEvent.change(screen.getByRole('textbox'), {
        target: {
          value: '',
        },
      });

      await waitFor(() => {
        expect(screen.getByText('0/10')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledTimes(1);
      });
    });

    it('should not trim words when enableCounter is disabled and then enabled', async () => {
      const { rerender } = render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter={false}
          maxCount={5}
          counterMode="word"
          defaultValue="one two three four five"
        />
      );

      fireEvent.change(screen.getByRole('textbox'), {
        target: {
          value: 'one two three four five six seven eight',
        },
      });

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue(
          'one two three four five six seven eight'
        );
      });

      rerender(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter={true}
          maxCount={5}
          counterMode="word"
        />
      );

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue(
          'one two three four five six seven eight'
        );
      });
    });

    it('should trim words when text larger than max limit is pasted', async () => {
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter={true}
          maxCount={5}
          counterMode="word"
          defaultValue=""
        />
      );

      const paste = createEvent.paste(screen.getByRole('textbox'), {
        clipboardData: {
          getData: () =>
            'test pasted content that should be trimmed to match max limit',
        },
      });

      fireEvent(screen.getByRole('textbox'), paste);

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue(
          'test pasted content that should'
        );
      });
    });

    it('should trim words when text larger than max limit is pasted and there is text already present', async () => {
      render(
        <TextArea
          id="input-1"
          labelText="TextArea label"
          enableCounter={true}
          maxCount={5}
          counterMode="word"
          defaultValue="one"
        />
      );

      const paste = createEvent.paste(screen.getByRole('textbox'), {
        clipboardData: {
          getData: () =>
            'test pasted content that should be trimmed to match max limit',
        },
      });

      fireEvent(screen.getByRole('textbox'), paste);

      await waitFor(() => {
        expect(screen.getByRole('textbox')).toHaveValue(
          'one test pasted content that'
        );
      });
    });
  });

  describe('translateWithId', () => {
    const translations = {
      'carbon.text-area.counter.characters.remaining': ({ count }) =>
        count === 1 ? 'Resta 1 caractere.' : `Restam ${count} caracteres.`,
      'carbon.text-area.counter.words.remaining': ({ count }) =>
        count === 1 ? 'Resta 1 palavra.' : `Restam ${count} palavras.`,
      'carbon.text-area.counter.characters.max-reached': () =>
        'Máximo de caracteres atingido.',
      'carbon.text-area.counter.words.max-reached': () =>
        'Máximo de palavras atingido.',
      'carbon.text-area.counter.characters.limit': ({ maxCount }) =>
        `Limite de ${maxCount} caracteres`,
      'carbon.text-area.counter.words.limit': ({ maxCount }) =>
        `Limite de ${maxCount} palavras`,
    };
    const translateWithId = (id, args) => {
      if (!translations[id]) {
        throw new Error(`Unsupported id: ${id}`);
      }
      return translations[id](args);
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should update announcements for controlled values without a visible counter', () => {
      const props = {
        id: 'textarea-1',
        labelText: 'TextArea label',
        maxCount: 10,
        onChange: jest.fn(),
      };
      const { rerender } = render(<TextArea {...props} value="" />);

      rerender(<TextArea {...props} value="abcdef" />);
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(screen.getByRole('alert')).toHaveTextContent('4 characters left.');
    });

    it.each([
      ['character', '123456789', 1000, '1 character left.'],
      ['character', '12345', 1000, '5 characters left.'],
      ['character', '1234567890', 1000, 'Maximum characters reached.'],
      [
        'word',
        'one two three four five six seven eight nine',
        2000,
        '1 word left.',
      ],
      ['word', 'one two three four five', 2000, '5 words left.'],
      [
        'word',
        'one two three four five six seven eight nine ten',
        2000,
        'Maximum words reached.',
      ],
    ])(
      'should announce the default English message in %s mode for "%s"',
      (counterMode, defaultValue, delay, message) => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            enableCounter
            maxCount={10}
            counterMode={counterMode}
            defaultValue={defaultValue}
          />
        );

        act(() => {
          jest.advanceTimersByTime(delay);
        });

        expect(screen.getByRole('alert')).toHaveTextContent(message);
      }
    );

    it.each([
      ['character', '123456789', 1000, 'Resta 1 caractere.'],
      ['character', '12345', 1000, 'Restam 5 caracteres.'],
      ['character', '1234567890', 1000, 'Máximo de caracteres atingido.'],
      [
        'word',
        'one two three four five six seven eight nine',
        2000,
        'Resta 1 palavra.',
      ],
      ['word', 'one two three four five', 2000, 'Restam 5 palavras.'],
      [
        'word',
        'one two three four five six seven eight nine ten',
        2000,
        'Máximo de palavras atingido.',
      ],
    ])(
      'should announce the translated message in %s mode for "%s"',
      (counterMode, defaultValue, delay, message) => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            enableCounter
            maxCount={10}
            counterMode={counterMode}
            defaultValue={defaultValue}
            translateWithId={translateWithId}
          />
        );

        act(() => {
          jest.advanceTimersByTime(delay);
        });

        expect(screen.getByRole('alert')).toHaveTextContent(message);
      }
    );

    it.each([
      ['character', 'Character limit 10'],
      ['word', 'Word limit 10'],
    ])(
      'should describe the default English limit in %s mode',
      (counterMode, description) => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            enableCounter
            maxCount={10}
            counterMode={counterMode}
          />
        );

        expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
          description
        );
      }
    );

    it.each([
      ['character', 'Limite de 10 caracteres'],
      ['word', 'Limite de 10 palavras'],
    ])(
      'should describe the translated limit in %s mode',
      (counterMode, description) => {
        render(
          <TextArea
            id="textarea-1"
            labelText="TextArea label"
            enableCounter
            maxCount={10}
            counterMode={counterMode}
            translateWithId={translateWithId}
          />
        );

        expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
          description
        );
      }
    );

    it('should pass `count` and `maxCount` to `translateWithId`', () => {
      const spy = jest.fn(translateWithId);

      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
          enableCounter
          maxCount={10}
          defaultValue="123456789"
          translateWithId={spy}
        />
      );

      expect(spy).toHaveBeenCalledWith(
        'carbon.text-area.counter.characters.remaining',
        { count: 1, maxCount: 10 }
      );
      expect(spy).toHaveBeenCalledWith(
        'carbon.text-area.counter.characters.limit',
        { count: 10, maxCount: 10 }
      );
    });

    it('should not pass `translateWithId` to the `<textarea>`', () => {
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      render(
        <TextArea
          id="textarea-1"
          labelText="TextArea label"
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
        id: 'textarea-1',
        labelText: 'TextArea label',
        enableCounter: true,
        maxCount: 10,
        defaultValue: '123456789',
      };
      const { rerender } = render(
        <TextArea
          {...props}
          translateWithId={(...args) => translateWithId(...args)}
        />
      );

      act(() => {
        jest.advanceTimersByTime(500);
      });

      rerender(
        <TextArea
          {...props}
          translateWithId={(...args) => translateWithId(...args)}
        />
      );

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(screen.getByRole('alert')).toHaveTextContent('Resta 1 caractere.');
    });
  });
});
