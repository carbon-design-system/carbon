/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react';
import React, {
  forwardRef,
  type ComponentProps,
  type RefCallback,
} from 'react';
import { Popover, PopoverContent } from '../../Popover';
import { ClassPrefix } from '../../ClassPrefix';
import userEvent from '@testing-library/user-event';
import { waitForPosition } from '../../ListBox/test-helpers';
import RadioButton from '../../RadioButton';
import RadioButtonGroup from '../../RadioButtonGroup';
import { default as Checkbox } from '../../Checkbox';
import { FeatureFlags } from '../../FeatureFlags';

const prefix = 'cds';

describe('Popover', () => {
  const TriggerWithPopoverContentDisplayName = forwardRef<
    HTMLButtonElement,
    ComponentProps<'button'>
  >((props, ref) => <button type="button" ref={ref} {...props} />);
  TriggerWithPopoverContentDisplayName.displayName = 'PopoverContent';

  describe('autoAlign default', () => {
    const autoAlignClass = `${prefix}--popover--auto-align`;

    it('should not enable `autoAlign` by default', async () => {
      render(
        <Popover open data-testid="popover">
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      await waitForPosition();

      expect(screen.getByTestId('popover')).not.toHaveClass(autoAlignClass);
    });

    it('should enable `autoAlign` by default with `enable-v12-autoalign`', async () => {
      render(
        <FeatureFlags enableV12Autoalign>
          <Popover open data-testid="popover">
            <PopoverContent>test</PopoverContent>
          </Popover>
        </FeatureFlags>
      );
      await waitForPosition();

      expect(screen.getByTestId('popover')).toHaveClass(autoAlignClass);
    });

    it('should respect `autoAlign={false}` with `enable-v12-autoalign`', async () => {
      render(
        <FeatureFlags enableV12Autoalign>
          <Popover open autoAlign={false} data-testid="popover">
            <PopoverContent>test</PopoverContent>
          </Popover>
        </FeatureFlags>
      );
      await waitForPosition();

      expect(screen.getByTestId('popover')).not.toHaveClass(autoAlignClass);
    });
  });

  it('should support a ref on the outermost element', () => {
    const ref = jest.fn<RefCallback<HTMLButtonElement>>();
    const { container } = render(
      <Popover open ref={ref}>
        <PopoverContent>test</PopoverContent>
      </Popover>
    );
    expect(ref.mock.calls).toContainEqual([container.firstChild]);
  });

  it('should support custom rendering with the `as` prop', () => {
    const { container } = render(
      <Popover as="article" open data-testid="test">
        <PopoverContent>test</PopoverContent>
      </Popover>
    );
    expect(container.firstElementChild?.tagName).toBe('ARTICLE');
  });

  it('should support a custom class name on the outermost element', () => {
    const { container } = render(
      <Popover className="test" open>
        <PopoverContent>test</PopoverContent>
      </Popover>
    );
    expect(container.firstChild).toHaveClass('test');
  });

  it('should forward additional props on the outermost element', () => {
    const { container } = render(
      <Popover data-testid="test" open>
        <PopoverContent>test</PopoverContent>
      </Popover>
    );
    expect(container.firstChild).toHaveAttribute('data-testid', 'test');
  });

  it('should only read computed style for caret dimensions when relevant inputs change', () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window);
    const getComputedStyleSpy = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation(originalGetComputedStyle);
    const TestPopover = ({
      caret = true,
      label = 'Settings',
      prefix,
    }: {
      caret?: boolean;
      label?: string;
      prefix: string;
    }) => (
      <ClassPrefix prefix={prefix}>
        <Popover open={false} caret={caret}>
          <button type="button">{label}</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      </ClassPrefix>
    );

    try {
      const { rerender } = render(<TestPopover prefix="cds" />);

      expect(getComputedStyleSpy).toHaveBeenCalled();

      getComputedStyleSpy.mockClear();

      rerender(<TestPopover prefix="cds" label="Updated settings" />);

      expect(getComputedStyleSpy).not.toHaveBeenCalled();

      rerender(<TestPopover prefix="custom" label="Updated settings" />);

      expect(getComputedStyleSpy).toHaveBeenCalled();

      getComputedStyleSpy.mockClear();

      rerender(
        <TestPopover prefix="custom" label="Updated settings" caret={false} />
      );

      expect(getComputedStyleSpy).not.toHaveBeenCalled();

      rerender(<TestPopover prefix="custom" label="Updated settings" />);

      expect(getComputedStyleSpy).toHaveBeenCalled();
    } finally {
      getComputedStyleSpy.mockRestore();
    }
  });

  describe('PopoverContent', () => {
    it('should support a ref on the popover-content element', () => {
      const ref = jest.fn<RefCallback<HTMLSpanElement>>();
      const { container } = render(
        <PopoverContent ref={ref}>test</PopoverContent>
      );
      expect(ref.mock.calls).toContainEqual([container.firstChild?.firstChild]);
    });

    it('should support a custom class name on the popover content', () => {
      render(
        <PopoverContent className="test" data-testid="test">
          test
        </PopoverContent>
      );
      // NOTE: the popover should render popover-content as the first child and
      // popover-caret as the second child
      expect(screen.getByTestId('test').firstChild).toHaveClass('test');
    });

    it('should have default caret height', async () => {
      render(
        <Popover
          open
          align="bottom"
          data-testid="test"
          autoAlign
          className="test ai-label">
          <button type="button">Settings</button>
          <PopoverContent className="test"></PopoverContent>
        </Popover>
      );

      await waitForPosition();
      const caretContainer =
        screen.getByTestId('test').lastChild?.lastChild?.firstChild;
      expect(caretContainer).toHaveStyle({ left: '0px', top: '-6px' });
    });

    it('should change caret height in case of ai-label', async () => {
      render(
        <Popover
          open
          align="bottom"
          data-testid="test"
          autoAlign
          className="test ai-label">
          <button type="button">Settings</button>
          <PopoverContent className="test ai-label"></PopoverContent>
        </Popover>
      );

      await waitForPosition();
      const caretContainer =
        screen.getByTestId('test').lastChild?.lastChild?.firstChild;
      expect(caretContainer).toHaveStyle({ left: '0px', top: '-7px' });
    });

    it('should auto align when trigger component shares `PopoverContent` `displayName`', async () => {
      render(
        <Popover open align="bottom" data-testid="test" autoAlign>
          <TriggerWithPopoverContentDisplayName>
            Settings
          </TriggerWithPopoverContentDisplayName>
          <PopoverContent />
        </Popover>
      );

      await waitForPosition();

      const caretContainer =
        screen.getByTestId('test').lastChild?.lastChild?.firstChild;

      expect(caretContainer).toHaveStyle({ left: '0px', top: '-6px' });
    });

    it('should forward additional props on the outermost element', () => {
      const { container } = render(
        <PopoverContent id="test" data-testid="test">
          test
        </PopoverContent>
      );
      expect(container.firstChild).toHaveAttribute('id', 'test');
    });

    // Tab Tip tests
    it('should respect isTabTip prop', () => {
      const { container } = render(
        <Popover open isTabTip>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--tab-tip`);
    });

    it('should respect border prop', () => {
      const { container } = render(
        <Popover open border>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--border`);
    });

    it('should respect dropShadow prop', () => {
      const { container } = render(
        <Popover open dropShadow>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--drop-shadow`
      );
    });

    it('should respect backgroundToken prop when set to "background" and highContrast is false', () => {
      const { container } = render(
        <Popover open backgroundToken="background" highContrast={false}>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--background-token__background`
      );
    });

    it('should not add background token class when backgroundToken is "layer"', () => {
      const { container } = render(
        <Popover open backgroundToken="layer">
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--background-token__background`
      );
    });

    it('should not add background token class when highContrast is true, even if backgroundToken is "background"', () => {
      const { container } = render(
        <Popover open backgroundToken="background" highContrast={true}>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--background-token__background`
      );
    });

    it('should not allow other alignments than bottom-start or bottom-end when isTabTip is present', () => {
      const { container } = render(
        <Popover open isTabTip align="top-start">
          <button type="button">Settings</button>
          <PopoverContent data-testid="test">test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--top-start`
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--bottom-start`
      );
    });

    it('should shim legacy align prop top-left to top-start', () => {
      const { container } = render(
        <Popover open align="top-left">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--top-left`
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--top-start`);
    });

    it('should shim legacy align prop top-right to top-end', () => {
      const { container } = render(
        <Popover open align="top-right">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--top-right`
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--top-end`);
    });

    it('should shim legacy align prop bottom-left to bottom-start', () => {
      const { container } = render(
        <Popover open align="bottom-left">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--bottom-left`
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--bottom-start`
      );
    });

    it('should shim legacy align prop bottom-right to bottom-end', () => {
      const { container } = render(
        <Popover open align="bottom-right">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--bottom-right`
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--bottom-end`
      );
    });

    it('should shim legacy align prop left-bottom to left-end', () => {
      const { container } = render(
        <Popover open align="left-bottom">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--left-bottom`
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--left-end`);
    });

    it('should shim legacy align prop left-top to left-start', () => {
      const { container } = render(
        <Popover open align="left-top">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--left-top`
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--left-start`
      );
    });

    it('should shim legacy align prop right-bottom to right-end', () => {
      const { container } = render(
        <Popover open align="right-bottom">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--right-bottom`
      );
      expect(container.firstChild).toHaveClass(`${prefix}--popover--right-end`);
    });

    it('should shim legacy align prop right-top to right-start', () => {
      const { container } = render(
        <Popover open align="right-top">
          <button type="button">Settings</button>
          <PopoverContent>Test</PopoverContent>
        </Popover>
      );
      expect(container.firstChild).not.toHaveClass(
        `${prefix}--popover--right-top`
      );
      expect(container.firstChild).toHaveClass(
        `${prefix}--popover--right-start`
      );
    });

    it('should call onRequestClose when click happens outside the popover', async () => {
      const onRequestClose = jest.fn();
      const { container } = render(
        <Popover open onRequestClose={() => onRequestClose()}>
          <button type="button">Settings</button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );
      await userEvent.click(container);
      expect(onRequestClose).toHaveBeenCalled();
    });

    it('should call onRequestClose when tabbing out of popover via keyboard', async () => {
      const onRequestClose = jest.fn();
      render(
        <Popover open onRequestClose={() => onRequestClose()}>
          <button type="button">Settings</button>
          <PopoverContent>
            <button data-testid="inside-button">Inside Button</button>
            <input data-testid="inside-input" placeholder="Inside Input" />
          </PopoverContent>
        </Popover>
      );

      // Focus on the first focusable element inside the popover
      screen.getByTestId('inside-button').focus();

      // Tab to the next focusable element
      await userEvent.tab();

      // Tab out of the popover (should trigger onRequestClose)
      await userEvent.tab();

      expect(onRequestClose).toHaveBeenCalled();
    });

    it('should call onRequestClose when pressing Escape while the popover content is focused', async () => {
      const onRequestClose = jest.fn();
      render(
        <Popover open onRequestClose={() => onRequestClose()}>
          <button type="button" data-testid="trigger">
            Settings
          </button>
          <PopoverContent>
            <button data-testid="inside-button">Inside Button</button>
          </PopoverContent>
        </Popover>
      );

      screen.getByTestId('inside-button').focus();
      await userEvent.keyboard('{Escape}');

      expect(onRequestClose).toHaveBeenCalled();

      // focus should return to trigger
      expect(screen.getByTestId('trigger')).toHaveFocus();
    });

    it('should NOT call onRequestClose when pressing Escape while the trigger is focused', async () => {
      const onRequestClose = jest.fn();
      render(
        <Popover open onRequestClose={() => onRequestClose()}>
          <button type="button" data-testid="trigger">
            Settings
          </button>
          <PopoverContent>test</PopoverContent>
        </Popover>
      );

      screen.getByTestId('trigger').focus();
      await userEvent.keyboard('{Escape}');

      expect(onRequestClose).not.toHaveBeenCalled();

      // focus should remain on trigger
      expect(screen.getByTestId('trigger')).toHaveFocus();
    });

    it('should NOT call onRequestClose when a control inside the content handles Escape via preventDefault', async () => {
      const onRequestClose = jest.fn();
      render(
        <Popover open onRequestClose={() => onRequestClose()}>
          <button type="button" data-testid="trigger">
            Settings
          </button>
          <PopoverContent>
            <button
              data-testid="inside-button"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault();
                }
              }}>
              Inside Button
            </button>
          </PopoverContent>
        </Popover>
      );

      screen.getByTestId('inside-button').focus();
      await userEvent.keyboard('{Escape}');

      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('should only call onRequestClose for the innermost nested popover on Escape', async () => {
      const onOuterRequestClose = jest.fn();
      const onInnerRequestClose = jest.fn();

      render(
        <Popover open onRequestClose={onOuterRequestClose}>
          <button>Outer trigger</button>
          <PopoverContent>
            <Popover open onRequestClose={onInnerRequestClose}>
              <button>Inner trigger</button>
              <PopoverContent>
                <button data-testid="inner-button">Inner button</button>
              </PopoverContent>
            </Popover>
          </PopoverContent>
        </Popover>
      );

      screen.getByTestId('inner-button').focus();
      await userEvent.keyboard('{Escape}');

      expect(onInnerRequestClose).toHaveBeenCalled();
      expect(onOuterRequestClose).not.toHaveBeenCalled();
    });
  });

  describe('anchor', () => {
    // An element the consumer owns, rendered outside of the Popover
    const Harness = ({
      onRequestClose = () => {},
      withAnchor = true,
    }: {
      onRequestClose?: () => void;
      withAnchor?: boolean;
    }) => {
      const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(
        null
      );
      return (
        <>
          <button type="button" data-testid="anchor" ref={setAnchor}>
            Anchor
          </button>
          <button type="button" data-testid="outside">
            Outside
          </button>
          <Popover
            open
            anchor={withAnchor ? anchor : undefined}
            onRequestClose={onRequestClose}
            data-testid="popover">
            <PopoverContent>
              <button type="button" data-testid="inside">
                Inside
              </button>
            </PopoverContent>
          </Popover>
        </>
      );
    };

    it('should use dynamic floating styles without `autoAlign`', async () => {
      render(<Harness />);
      await waitForPosition();

      expect(document.querySelector(`.${prefix}--popover-content`)).toHaveStyle(
        { position: 'fixed' }
      );
      expect(
        document.querySelector(`.${prefix}--popover-caret`)
      ).toBeInTheDocument();
    });

    it('should render a single caret inside the popover content', async () => {
      render(<Harness />);
      await waitForPosition();

      const carets = document.querySelectorAll(`.${prefix}--popover-caret`);
      expect(carets).toHaveLength(1);
      expect(carets[0].parentElement).toHaveClass(`${prefix}--popover-content`);
    });

    it('should not use dynamic floating styles when no anchor is set', async () => {
      render(<Harness withAnchor={false} />);
      await waitForPosition();

      expect(
        document.querySelector(`.${prefix}--popover-content`)
      ).not.toHaveStyle({ position: 'fixed' });
    });

    it('should NOT call onRequestClose when the anchor is clicked', async () => {
      const onRequestClose = jest.fn();
      render(<Harness onRequestClose={onRequestClose} />);
      await waitForPosition();

      await userEvent.click(screen.getByTestId('anchor'));

      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('should call onRequestClose when an element other than the anchor is clicked', async () => {
      const onRequestClose = jest.fn();
      render(<Harness onRequestClose={onRequestClose} />);
      await waitForPosition();

      await userEvent.click(screen.getByTestId('outside'));

      expect(onRequestClose).toHaveBeenCalled();
    });

    it('should NOT call onRequestClose when focus moves to the anchor', async () => {
      const onRequestClose = jest.fn();
      render(<Harness onRequestClose={onRequestClose} />);
      await waitForPosition();

      screen.getByTestId('inside').focus();
      await act(async () => {
        screen.getByTestId('anchor').focus();
      });

      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('should call onRequestClose when focus moves to an element other than the anchor', async () => {
      const onRequestClose = jest.fn();
      render(<Harness onRequestClose={onRequestClose} />);
      await waitForPosition();

      screen.getByTestId('inside').focus();
      await act(async () => {
        screen.getByTestId('outside').focus();
      });

      expect(onRequestClose).toHaveBeenCalled();
    });

    it('should return focus to the anchor when Escape is pressed inside the content', async () => {
      const onRequestClose = jest.fn();
      render(<Harness onRequestClose={onRequestClose} />);
      await waitForPosition();

      screen.getByTestId('inside').focus();
      await userEvent.keyboard('{Escape}');

      expect(onRequestClose).toHaveBeenCalled();
      expect(screen.getByTestId('anchor')).toHaveFocus();
    });

    it('should return focus to the first tabbable element when no anchor is set', async () => {
      render(<Harness withAnchor={false} />);
      await waitForPosition();

      screen.getByTestId('inside').focus();
      await userEvent.keyboard('{Escape}');

      expect(screen.getByTestId('anchor')).not.toHaveFocus();
    });
  });

  it('should NOT call onRequestClose when clicking inside the popover content', async () => {
    const onRequestClose = jest.fn();
    render(
      <Popover open onRequestClose={onRequestClose}>
        <button type="button">Settings</button>
        <PopoverContent data-testid="popover-content">
          <button data-testid="inside-button">Inside Button</button>
          <input data-testid="inside-input" placeholder="Inside Input" />
        </PopoverContent>
      </Popover>
    );

    // Click on button inside popover - should NOT close
    await userEvent.click(screen.getByTestId('inside-button'));
    expect(onRequestClose).not.toHaveBeenCalled();

    // Click on input inside popover - should NOT close
    await userEvent.click(screen.getByTestId('inside-input'));
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('should NOT call onRequestClose when clicking inside the popover content with a popover inside an interactive element', async () => {
    const onRequestClose = jest.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the test needs a focusable ancestor
      <div tabIndex={0}>
        <Popover open onRequestClose={onRequestClose}>
          <button type="button">Settings</button>
          <PopoverContent data-testid="popover-content">
            <button data-testid="inside-button">Inside Button</button>
            <input data-testid="inside-input" placeholder="Inside Input" />
          </PopoverContent>
        </Popover>
      </div>
    );

    // Click on button inside popover - should NOT close
    await userEvent.click(screen.getByTestId('inside-button'));
    expect(onRequestClose).not.toHaveBeenCalled();

    // Click on input inside popover - should NOT close
    await userEvent.click(screen.getByTestId('inside-input'));
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('should not close TabTip when interacting with form elements inside', async () => {
    const onRequestClose = jest.fn();
    render(
      <Popover open isTabTip onRequestClose={onRequestClose}>
        <button type="button">Settings</button>
        <PopoverContent>
          <RadioButtonGroup name="test-options" legendText="Test options">
            <RadioButton
              labelText="Option 1"
              value="option1"
              id="tabtip-radio-1"
              data-testid="tabtip-radio-1"
            />
            <RadioButton
              labelText="Option 2"
              value="option2"
              id="tabtip-radio-2"
              data-testid="tabtip-radio-2"
            />
          </RadioButtonGroup>
          <Checkbox
            labelText="Test checkbox"
            id="tabtip-checkbox"
            data-testid="tabtip-checkbox"
          />
        </PopoverContent>
      </Popover>
    );

    await userEvent.click(screen.getByTestId('tabtip-radio-1'));
    expect(onRequestClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('tabtip-radio-2'));
    expect(onRequestClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('tabtip-checkbox'));
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('should NOT call onRequestClose when clicking DatePicker calendar rendered in body', async () => {
    const onRequestClose = jest.fn();
    render(
      <Popover open autoAlign onRequestClose={onRequestClose}>
        <button type="button">Open</button>
        <PopoverContent>
          <input id="date-picker-input" aria-label="Date input" readOnly />
        </PopoverContent>
      </Popover>
    );

    const input = screen.getByLabelText('Date input');
    const calendar = document.createElement('div');
    calendar.className = 'flatpickr-calendar open';
    calendar.innerHTML = '<span class="flatpickr-day">26</span>';
    document.body.appendChild(calendar);

    try {
      Object.defineProperty(input, '_flatpickr', {
        value: { calendarContainer: calendar },
        configurable: true,
      });

      await userEvent.click(screen.getByText('26'));

      expect(onRequestClose).not.toHaveBeenCalled();
    } finally {
      document.body.removeChild(calendar);
    }
  });

  it('should NOT call onRequestClose when focus moves to DatePicker calendar', async () => {
    const onRequestClose = jest.fn();
    const { container } = render(
      <Popover open autoAlign onRequestClose={onRequestClose}>
        <button type="button">Open</button>
        <PopoverContent>
          <input id="date-picker-input" aria-label="Date input" readOnly />
        </PopoverContent>
      </Popover>
    );

    const input = screen.getByLabelText('Date input');
    const calendar = document.createElement('div');
    calendar.className = 'flatpickr-calendar open';
    calendar.innerHTML = '<span class="flatpickr-day" tabindex="0">26</span>';
    document.body.appendChild(calendar);

    try {
      Object.defineProperty(input, '_flatpickr', {
        value: { calendarContainer: calendar },
        configurable: true,
      });

      input.focus();
      const popoverEl = container.firstChild;
      if (!popoverEl) {
        throw new Error('Expected the popover element to render.');
      }
      const focusoutEvent = new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: screen.getByText('26'),
      });
      popoverEl.dispatchEvent(focusoutEvent);

      expect(onRequestClose).not.toHaveBeenCalled();
    } finally {
      document.body.removeChild(calendar);
    }
  });

  it('should call onRequestClose when clicking DatePicker calendar outside popover', async () => {
    const onRequestClose = jest.fn();
    render(
      <Popover open autoAlign onRequestClose={onRequestClose}>
        <button type="button">Open</button>
        <PopoverContent>
          <input id="popover-input" aria-label="Popover input" readOnly />
        </PopoverContent>
      </Popover>
    );

    const outsideInput = document.createElement('input');
    outsideInput.setAttribute('aria-label', 'Outside input');
    outsideInput.readOnly = true;
    document.body.appendChild(outsideInput);

    const calendar = document.createElement('div');
    calendar.className = 'flatpickr-calendar open';
    calendar.innerHTML = '<span class="flatpickr-day">26</span>';
    document.body.appendChild(calendar);

    try {
      Object.defineProperty(outsideInput, '_flatpickr', {
        value: { calendarContainer: calendar },
        configurable: true,
      });

      await userEvent.click(screen.getByText('26'));

      expect(onRequestClose).toHaveBeenCalled();
    } finally {
      document.body.removeChild(calendar);
      document.body.removeChild(outsideInput);
    }
  });
});
