/**
 * Copyright IBM Corp. 2024, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import React, { act, createRef, type ComponentProps } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Crossroads } from '@carbon/icons-react';

import { Coachmark } from '../index';
import Button from '../../Button';
import { CoachmarkBeacon } from '../CoachmarkBeacon';

const prefix = 'cds';
const blockClass = `${prefix}--coachmark`;
const componentName = Coachmark.displayName ?? 'Coachmark';

type CoachmarkTestProps = Partial<ComponentProps<typeof Coachmark>> & {
  'data-testid'?: string;
};

const renderCoachmark = ({ open, ...rest }: CoachmarkTestProps = {}) =>
  render(
    <Coachmark open={open} {...rest}>
      <CoachmarkBeacon
        id="CoachmarkBtn"
        label="Show information"
        buttonProps={{ 'aria-expanded': !!open }}
      />
      <Coachmark.Content aria-label="Coachmark content">
        <Coachmark.ContentHeader
          closeIconDescription="Close"
          dragIconDescription="Drag"
        />
        <Coachmark.ContentBody>
          <h2>Hello World</h2>
          <p>this is a description test</p>
          <Button size="sm" id="DoneBtn">
            Done
          </Button>
        </Coachmark.ContentBody>
      </Coachmark.Content>
    </Coachmark>
  );

const renderCoachmarkFloating = ({ open, ...rest }: CoachmarkTestProps = {}) =>
  render(
    <Coachmark open={open} {...rest}>
      <Button
        id="CoachmarkBtn"
        kind="tertiary"
        size="md"
        renderIcon={Crossroads}
        aria-expanded={!!open}>
        Show information
      </Button>
      <Coachmark.Content aria-label="Coachmark content">
        <Coachmark.ContentHeader
          closeIconDescription="Close"
          dragIconDescription="Drag"
          dragAriaLabel="Coachmark is being dragged"
        />
        <Coachmark.ContentBody>
          <h2>Hello World</h2>
          <p>this is a description test</p>
          <Button size="sm" id="DoneBtn">
            Done
          </Button>
        </Coachmark.ContentBody>
      </Coachmark.Content>
    </Coachmark>
  );

const dataTestId = 'coachmark-test-id';

const isCoachmarkVisible = () => {
  const coachmarkContainer = screen.getByTestId(dataTestId);
  const coachmarkButton = coachmarkContainer.getElementsByTagName('button')[0];
  const ariaExpanded = coachmarkButton.getAttribute('aria-expanded');
  return ariaExpanded === 'true';
};

describe(componentName, () => {
  const originalRAF = global.requestAnimationFrame;

  beforeEach(() => {
    global.requestAnimationFrame = (callback) => setTimeout(callback, 0);
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    global.requestAnimationFrame = originalRAF;
    jest.restoreAllMocks();
  });

  it('renders a component Coachmark', () => {
    const { container } = renderCoachmark({ 'data-testid': dataTestId });
    const coachmarkWrapper = container.querySelector(`.${blockClass}`);
    expect(coachmarkWrapper).toBeInTheDocument();
    expect(coachmarkWrapper).toHaveClass(blockClass);
  });

  it('applies className to the containing node', () => {
    const { container } = renderCoachmark({
      className: 'test-class',
      'data-testid': dataTestId,
    });
    expect(container.querySelector(`.${blockClass}`)).toHaveClass('test-class');
  });

  it('adds additional props to the containing node', () => {
    renderCoachmark({ 'data-testid': dataTestId });
    expect(screen.getByTestId(dataTestId)).toBeTruthy();
  });

  it('forwards a ref to an appropriate node', () => {
    const ref = createRef<HTMLDivElement>();
    renderCoachmark({ ref });
    expect(ref.current).toHaveClass(blockClass);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderCoachmark();
    await expect(container).toHaveNoAxeViolations();
  });

  it('adds the data-component-name attribute to the containing node', () => {
    const { container } = renderCoachmark({ 'data-testid': dataTestId });
    const coachmarkWrapper = container.querySelector(`.${blockClass}`);
    expect(coachmarkWrapper).toHaveAttribute(
      'data-component-name',
      componentName
    );
  });

  it('can be open by default', () => {
    renderCoachmark({ 'data-testid': dataTestId, open: true });
    expect(isCoachmarkVisible()).toBeTruthy();
  });

  it('renders the closeIconDescription text', async () => {
    renderCoachmark({ open: true });
    expect(screen.getByText('Close')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const onCloseMock = jest.fn();
    renderCoachmark({ open: true, onClose: onCloseMock });
    const closeButton = screen.getByRole('button', { name: 'Close' });
    await act(() => userEvent.click(closeButton));
    expect(onCloseMock).toHaveBeenCalled();
  });

  it('applies the position prop as a CSS transform', async () => {
    const { container } = renderCoachmark({
      'data-testid': dataTestId,
      open: true,
      position: { x: 151, y: 155 },
    });
    const coachmarkWrapper = container.querySelector<HTMLDivElement>(
      `.${blockClass}`
    );
    await waitFor(() => {
      expect(coachmarkWrapper?.style.transform).toBe('translate(151px, 155px)');
    });
  });

  it('renders the Drag icon in the floating variant', async () => {
    renderCoachmarkFloating({
      'data-testid': dataTestId,
      open: true,
      floating: true,
    });
    expect(isCoachmarkVisible()).toBeTruthy();
    expect(screen.getByText('Drag')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drag' })).toBeInTheDocument();
  });

  it('closes on Escape key press and calls onClose', async () => {
    const onCloseMock = jest.fn();
    renderCoachmark({
      'data-testid': dataTestId,
      open: true,
      onClose: onCloseMock,
    });
    expect(isCoachmarkVisible()).toBeTruthy();

    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        })
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(onCloseMock).toHaveBeenCalled();
  });

  it('focuses the selectorPrimaryFocus element when open', async () => {
    renderCoachmark({
      'data-testid': dataTestId,
      open: true,
      selectorPrimaryFocus: '#DoneBtn',
    });
    await waitFor(() => {
      expect(document.querySelector('#DoneBtn')).toHaveFocus();
    });
  });

  it('does not close on outside click when floating is enabled', async () => {
    const onCloseMock = jest.fn();
    renderCoachmarkFloating({
      'data-testid': dataTestId,
      open: true,
      floating: true,
      onClose: onCloseMock,
    });
    expect(isCoachmarkVisible()).toBeTruthy();
    await act(() => userEvent.click(document.body));
    expect(onCloseMock).not.toHaveBeenCalled();
  });

  it('applies the correct popover alignment class', () => {
    renderCoachmark({ 'data-testid': dataTestId, open: true, align: 'right' });
    expect(isCoachmarkVisible()).toBeTruthy();
    expect(document.querySelector('.cds--popover-container')).toHaveClass(
      'cds--popover--right'
    );
  });

  it('does not apply high-contrast class when highContrast is false', () => {
    renderCoachmark({
      'data-testid': dataTestId,
      open: true,
      highContrast: false,
    });
    expect(document.querySelector('.cds--popover-container')).not.toHaveClass(
      'cds--popover--high-contrast'
    );
  });

  it('applies drop-shadow class when dropShadow is true', () => {
    renderCoachmark({
      'data-testid': dataTestId,
      open: true,
      dropShadow: true,
    });
    expect(document.querySelector('.cds--popover-container')).toHaveClass(
      'cds--popover--drop-shadow'
    );
  });

  it('applies caret class when caret is true', () => {
    renderCoachmark({ 'data-testid': dataTestId, open: true, caret: true });
    expect(document.querySelector('.cds--popover-container')).toHaveClass(
      'cds--popover--caret'
    );
  });

  it('applies floating class when floating prop is true', () => {
    const { container } = renderCoachmarkFloating({
      'data-testid': dataTestId,
      open: true,
      floating: true,
    });
    expect(container.querySelector(`.${blockClass}`)).toHaveClass(
      `${blockClass}--floating`
    );
  });

  it('passes buttonProps to the CoachmarkBeacon button element', () => {
    const onClickMock = jest.fn();
    render(
      <Coachmark data-testid={dataTestId} open={false}>
        <CoachmarkBeacon
          label="Show information"
          buttonProps={{
            onClick: onClickMock,
            'data-custom': 'test-value',
            tabIndex: 0,
          }}
        />
        <Coachmark.Content aria-label="Coachmark content">
          <Coachmark.ContentHeader closeIconDescription="Close" />
          <Coachmark.ContentBody>
            <h2>Hello World</h2>
          </Coachmark.ContentBody>
        </Coachmark.Content>
      </Coachmark>
    );
    const button = screen.getByRole('button', { name: 'Show information' });
    expect(button).toHaveAttribute('data-custom', 'test-value');
    expect(button).toHaveAttribute('tabindex', '0');
  });

  it('supports keyboard drag with arrow keys in floating variant', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Coachmark data-testid={dataTestId} open={true} floating={true}>
        <Button
          id="CoachmarkBtn"
          kind="tertiary"
          size="md"
          renderIcon={Crossroads}
          aria-expanded={true}>
          Show information
        </Button>
        <Coachmark.Content>
          <Coachmark.ContentHeader
            closeIconDescription="Close"
            dragIconDescription="Drag"
          />
          <Coachmark.ContentBody>
            <h2>Hello World</h2>
            <Button size="sm" id="DoneBtn">
              Done
            </Button>
          </Coachmark.ContentBody>
        </Coachmark.Content>
      </Coachmark>
    );

    await waitFor(() => expect(isCoachmarkVisible()).toBeTruthy());

    const dragButton = screen.getByLabelText('Drag');
    const popoverContent = container.querySelector(
      `.${prefix}--popover-content`
    );
    expect(popoverContent).toBeInTheDocument();

    await act(async () => {
      dragButton.focus();
      await user.keyboard('{Enter}');
    });

    await act(async () => {
      await user.keyboard('{ArrowRight}');
    });

    await waitFor(() => {
      const currentTransform = popoverContent?.parentElement?.style.transform;
      expect(currentTransform).toContain('translate');
      expect(currentTransform).toContain('8px');
    });
  });

  describe('target', () => {
    const TargetHarness = ({ useRef: asRef }: { useRef?: boolean }) => {
      const [open, setOpen] = React.useState(false);
      const [el, setEl] = React.useState<HTMLButtonElement | null>(null);
      const ref = React.useRef<HTMLButtonElement | null>(null);

      return (
        <>
          <button
            type="button"
            ref={(node) => {
              ref.current = node;
              setEl(node);
            }}
            onClick={() => setOpen((prev) => !prev)}>
            External help
          </button>
          <Coachmark
            open={open}
            onClose={() => setOpen(false)}
            target={asRef ? ref : el}>
            <Coachmark.Content aria-label="Coachmark content">
              <Coachmark.ContentHeader closeIconDescription="Close" />
              <Coachmark.ContentBody>
                <p>Anchored content</p>
              </Coachmark.ContentBody>
            </Coachmark.Content>
          </Coachmark>
        </>
      );
    };

    it.each([
      ['an element', false],
      ['a ref', true],
    ])(
      'should open from a click on a target passed as %s',
      async (_, asRef) => {
        const user = userEvent.setup();
        render(<TargetHarness useRef={asRef} />);
        const trigger = screen.getByRole('button', { name: 'External help' });

        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded'));
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await user.click(trigger);

        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(
          document.querySelector(`.${prefix}--popover--open`)
        ).toBeInTheDocument();
      }
    );

    it('should toggle closed when the target is clicked again', async () => {
      const user = userEvent.setup();
      render(<TargetHarness />);
      const trigger = screen.getByRole('button', { name: 'External help' });

      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('should close from the close button', async () => {
      const user = userEvent.setup();
      render(<TargetHarness />);
      const trigger = screen.getByRole('button', { name: 'External help' });

      await user.click(trigger);
      await user.click(screen.getByRole('button', { name: 'Close' }));

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('should use an element target on the first render', () => {
      const trigger = document.createElement('button');
      document.body.appendChild(trigger);

      // Floating UI's position update resolves asynchronously, so unmounting
      // is flushed in `act` afterwards.
      const { unmount } = render(
        <Coachmark open target={trigger}>
          <Coachmark.Content aria-label="Coachmark content">
            <Coachmark.ContentBody>
              <p>Anchored content</p>
            </Coachmark.ContentBody>
          </Coachmark.Content>
        </Coachmark>
      );

      // Behavior check only: `render` runs inside `act`, which also flushes
      // passive effects, so this cannot tell a pre-paint resolution from a
      // post-paint one. The pre-paint guarantee comes from the element being
      // read during render and from the layout effect for refs.
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      return act(async () => {
        unmount();
        trigger.remove();
      });
    });

    it('should pick up a ref target that mounts after the first render', async () => {
      const ref: { current: HTMLButtonElement | null } = { current: null };
      const renderCoachmark = (props = {}) => (
        <Coachmark open target={ref} {...props}>
          <Coachmark.Content aria-label="Coachmark content">
            <Coachmark.ContentBody>
              <p>Anchored content</p>
            </Coachmark.ContentBody>
          </Coachmark.Content>
        </Coachmark>
      );

      const { rerender, unmount } = render(renderCoachmark());

      const trigger = document.createElement('button');
      document.body.appendChild(trigger);
      ref.current = trigger;
      expect(trigger).not.toHaveAttribute('aria-expanded');

      // The element now exists, so the next render of the Coachmark reads it
      await act(async () => {
        rerender(renderCoachmark({ className: 'rerendered' }));
      });

      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await act(async () => {
        unmount();
        trigger.remove();
      });
    });

    it('should return focus to the target when Escape closes the coachmark', async () => {
      const user = userEvent.setup();
      render(<TargetHarness />);
      const trigger = screen.getByRole('button', { name: 'External help' });

      await user.click(trigger);
      await user.keyboard('{Escape}');

      // `waitFor` runs outside the act environment, so Floating UI's pending
      // position update cannot trip the "not wrapped in act" check
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'false')
      );
      expect(trigger).toHaveFocus();
    });
  });
});
