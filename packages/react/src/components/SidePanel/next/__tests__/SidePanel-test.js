/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Add } from '@carbon/icons-react';
import { AILabel, AILabelContent } from '../../../AILabel';
import Button from '../../../Button';
import { IconButton } from '../../../IconButton';
import { SidePanel } from '../SidePanel';

// jsdom does not implement window.matchMedia — mock it for usePrefersReducedMotion
const mockMatchMedia = (matches = false) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
};

mockMatchMedia();

const prefix = 'cds';
const blockClass = `${prefix}--side-panel__next`;
const modifiedSizeProperty = `--${prefix}-side-panel-modified-size`;

const setViewportWidth = (width) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
};

describe(SidePanel.displayName, () => {
  const originalInnerWidth = window.innerWidth;

  afterEach(() => {
    setViewportWidth(originalInnerWidth);
    mockMatchMedia();
  });

  const renderSidePanel = (open = true) =>
    render(
      <SidePanel open={open} aria-label="Details">
        <SidePanel.Header>
          <SidePanel.HeaderContent
            label="label"
            title="Title of the side panel"
            description="This is a description"
          />
        </SidePanel.Header>
        <SidePanel.Body>Body content</SidePanel.Body>
        <SidePanel.Footer actions={[{ label: 'Submit', kind: 'primary' }]} />
      </SidePanel>
    );

  it('renders the component', () => {
    render(<SidePanel open className="custom-class" aria-label="Details" />);
    const panel = screen.getByRole('dialog');
    expect(panel).toHaveClass(blockClass);
    expect(panel).toHaveClass('custom-class');
  });

  it('does not render when open is false', () => {
    const { container } = renderSidePanel(false);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the header content correctly', () => {
    renderSidePanel();

    expect(screen.getByText('label')).toBeInTheDocument();
    expect(screen.getByText('Title of the side panel')).toBeInTheDocument();
    expect(screen.getByText('This is a description')).toBeInTheDocument();
  });

  it('renders body content', () => {
    renderSidePanel();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('renders footer buttons correctly', () => {
    renderSidePanel();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('applies aria-label when provided', () => {
    renderSidePanel();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Details');
  });

  it('renders fallback decorator and close button when HeaderContent is not used', () => {
    const { container } = render(
      <SidePanel open aria-label="Fallback Details">
        <SidePanel.Header closeIconDescription="Close Fallback">
          <div>Simple child, no HeaderContent</div>
        </SidePanel.Header>
      </SidePanel>
    );
    expect(
      screen.getByRole('button', { name: 'Close Fallback' })
    ).toBeInTheDocument();
    expect(
      container.querySelector(`.${blockClass}__decorator-and-close`)
    ).toBeInTheDocument();
  });

  it('renders close button inside header actions container when HeaderContent is used', () => {
    const { container } = render(
      <SidePanel open aria-label="HeaderContent Details">
        <SidePanel.Header closeIconDescription="Close HeaderContent">
          <SidePanel.HeaderContent title="Title" />
        </SidePanel.Header>
      </SidePanel>
    );
    expect(
      screen.getByRole('button', { name: 'Close HeaderContent' })
    ).toBeInTheDocument();
    expect(
      container.querySelector(`.${blockClass}__decorator-and-close`)
    ).not.toBeInTheDocument();
    expect(
      container.querySelector(`.${blockClass}__header-actions-container`)
    ).toBeInTheDocument();
  });

  describe('root', () => {
    it('forwards a ref to the panel element', () => {
      const ref = createRef();
      render(<SidePanel ref={ref} open aria-label="Details" />);
      expect(ref.current).toBe(screen.getByRole('dialog'));
    });

    it('spreads additional props onto the panel element', () => {
      render(<SidePanel open aria-label="Details" data-testid="panel" />);
      expect(screen.getByTestId('panel')).toBe(screen.getByRole('dialog'));
    });

    it('labels the dialog with the header title when no aria-label is set', () => {
      render(
        <SidePanel open>
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Labelled title" />
          </SidePanel.Header>
        </SidePanel>
      );
      const dialog = screen.getByRole('dialog');
      const heading = screen.getByRole('heading', { name: 'Labelled title' });
      expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
    });

    it('prefers an explicit aria-labelledby over the title id', () => {
      render(
        <SidePanel open aria-labelledby="custom-label">
          <span id="custom-label">Custom label</span>
        </SidePanel>
      );
      expect(screen.getByRole('dialog')).toHaveAttribute(
        'aria-labelledby',
        'custom-label'
      );
    });

    it('renders a decorator in the header', () => {
      render(
        <SidePanel
          open
          aria-label="Details"
          decorator={
            <AILabel size="md" align="left-start">
              <AILabelContent>AI explained</AILabelContent>
            </AILabel>
          }>
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(
        screen.getByRole('button', { name: /AI Show information/i })
      ).toBeInTheDocument();
    });

    it('forces an AILabel decorator to size xs', () => {
      const { container } = render(
        <SidePanel
          open
          aria-label="Details"
          decorator={
            <AILabel size="lg">
              <AILabelContent>AI explained</AILabelContent>
            </AILabel>
          }>
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(
        container.querySelector(`.${prefix}--ai-label__button--xs`)
      ).toBeInTheDocument();
    });

    it('renders a decorator in the fallback header layout', () => {
      render(
        <SidePanel
          open
          aria-label="Details"
          decorator={<span data-testid="decorator" />}>
          <SidePanel.Header>
            <div>No header content</div>
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByTestId('decorator')).toBeInTheDocument();
    });
  });

  describe('overlay and dismissal', () => {
    it('renders an overlay only when includeOverlay is true', () => {
      const { container, rerender } = render(
        <SidePanel open aria-label="Details" />
      );
      expect(container.querySelector(`.${blockClass}__overlay`)).toBeNull();

      rerender(<SidePanel open includeOverlay aria-label="Details" />);
      expect(
        container.querySelector(`.${blockClass}__overlay`)
      ).toBeInTheDocument();
    });

    it('calls onRequestClose when the close button is clicked', async () => {
      const onRequestClose = jest.fn();
      render(
        <SidePanel open aria-label="Details" onRequestClose={onRequestClose}>
          <SidePanel.Header closeIconDescription="Close panel">
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );

      await userEvent.click(
        screen.getByRole('button', { name: 'Close panel' })
      );
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });

    it('calls onRequestClose when Escape is pressed', async () => {
      const onRequestClose = jest.fn();
      render(
        <SidePanel open aria-label="Details" onRequestClose={onRequestClose}>
          <button type="button">Inside</button>
        </SidePanel>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
      await userEvent.keyboard('{Escape}');
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });

    it('calls onRequestClose when the overlay is clicked', async () => {
      const onRequestClose = jest.fn();
      const { container } = render(
        <SidePanel
          open
          includeOverlay
          aria-label="Details"
          onRequestClose={onRequestClose}
        />
      );

      await userEvent.click(container.querySelector(`.${blockClass}__overlay`));
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onRequestClose when clicking inside the panel', async () => {
      const onRequestClose = jest.fn();
      render(
        <SidePanel open aria-label="Details" onRequestClose={onRequestClose}>
          <button type="button">Inside</button>
        </SidePanel>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('does not close on overlay click when preventCloseOnClickOutside is set', async () => {
      const onRequestClose = jest.fn();
      const { container } = render(
        <SidePanel
          open
          includeOverlay
          preventCloseOnClickOutside
          aria-label="Details"
          onRequestClose={onRequestClose}
        />
      );

      await userEvent.click(container.querySelector(`.${blockClass}__overlay`));
      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('does not close on an outside click when there is no overlay', async () => {
      const onRequestClose = jest.fn();
      render(
        <>
          <button type="button">Outside</button>
          <SidePanel
            open
            aria-label="Details"
            onRequestClose={onRequestClose}
          />
        </>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
      expect(onRequestClose).not.toHaveBeenCalled();
    });

    it('calls a consumer onKeyDown handler', async () => {
      const onKeyDown = jest.fn();
      render(
        <SidePanel open aria-label="Details" onKeyDown={onKeyDown}>
          <button type="button">Inside</button>
        </SidePanel>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
      await userEvent.keyboard('a');
      expect(onKeyDown).toHaveBeenCalled();
    });
  });

  describe('focus management', () => {
    it('moves focus to the first tabbable element when opened', () => {
      render(
        <SidePanel open aria-label="Details">
          <button type="button">First</button>
          <button type="button">Second</button>
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    });

    it('moves focus to selectorPrimaryFocus when it matches an element', () => {
      render(
        <SidePanel open aria-label="Details" selectorPrimaryFocus="#primary">
          <button type="button">First</button>
          <button type="button" id="primary">
            Primary
          </button>
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'Primary' })).toHaveFocus();
    });

    it('falls back to the first tabbable element when selectorPrimaryFocus matches nothing', () => {
      render(
        <SidePanel open aria-label="Details" selectorPrimaryFocus="#missing">
          <button type="button">First</button>
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    });

    it('does not move focus into a slideIn panel by default', () => {
      render(
        <div>
          <div id="page-content" />
          <SidePanel
            open
            variant="slideIn"
            selectorPageContent="#page-content"
            aria-label="Details">
            <button type="button">First</button>
          </SidePanel>
        </div>
      );
      expect(screen.getByRole('button', { name: 'First' })).not.toHaveFocus();
    });

    it('moves focus into a slideIn panel when selectorPrimaryFocus is set', () => {
      render(
        <div>
          <div id="page-content" />
          <SidePanel
            open
            variant="slideIn"
            selectorPageContent="#page-content"
            selectorPrimaryFocus="#primary"
            aria-label="Details">
            <button type="button" id="primary">
              Primary
            </button>
          </SidePanel>
        </div>
      );
      expect(screen.getByRole('button', { name: 'Primary' })).toHaveFocus();
    });

    it('wraps focus from the last to the first element on Tab when modal', async () => {
      render(
        <SidePanel open includeOverlay aria-label="Details">
          <button type="button">First</button>
          <button type="button">Last</button>
        </SidePanel>
      );

      screen.getByRole('button', { name: 'Last' }).focus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    });

    it('wraps focus from the first to the last element on Shift+Tab when modal', async () => {
      render(
        <SidePanel open includeOverlay aria-label="Details">
          <button type="button">First</button>
          <button type="button">Last</button>
        </SidePanel>
      );

      expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    });

    it('restores focus to the launcher and calls onUnmount after closing', () => {
      const launcherRef = createRef();
      const onUnmount = jest.fn();
      const Harness = ({ open }) => (
        <>
          <button ref={launcherRef} type="button">
            Launcher
          </button>
          <SidePanel
            open={open}
            aria-label="Details"
            launcherButtonRef={launcherRef}
            onUnmount={onUnmount}>
            <button type="button">Inside</button>
          </SidePanel>
        </>
      );

      const { rerender } = render(<Harness open />);
      expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus();

      rerender(<Harness open={false} />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(launcherRef.current).toHaveFocus();
      expect(onUnmount).toHaveBeenCalledTimes(1);
    });
  });

  describe('slideIn variant', () => {
    const SlideIn = ({ open = true, ...props }) => (
      <div>
        <div id="page-content" />
        <SidePanel
          open={open}
          variant="slideIn"
          selectorPageContent="#page-content"
          aria-label="Details"
          {...props}
        />
      </div>
    );

    it('pushes the page content on the inline end for the right placement', () => {
      render(<SlideIn size="md" placement="right" />);
      const pageContent = document.getElementById('page-content');
      expect(pageContent.style.marginInlineEnd).toBe('30rem');
    });

    it('pushes the page content on the inline start for the left placement', () => {
      render(<SlideIn size="lg" placement="left" />);
      const pageContent = document.getElementById('page-content');
      expect(pageContent.style.marginInlineStart).toBe('40rem');
    });

    it('restores the page content margin when the panel closes', () => {
      const { rerender } = render(<SlideIn />);
      const pageContent = document.getElementById('page-content');
      expect(pageContent.style.marginInlineEnd).toBe('30rem');

      rerender(<SlideIn open={false} />);
      expect(pageContent.style.marginInlineEnd).toBe('');
    });

    it('restores a margin that was set on the page content before opening', () => {
      const { rerender } = render(<SlideIn open={false} />);
      const pageContent = document.getElementById('page-content');
      pageContent.style.setProperty('margin-inline-end', '2rem');

      rerender(<SlideIn open />);
      expect(pageContent.style.marginInlineEnd).toBe('30rem');

      rerender(<SlideIn open={false} />);
      expect(pageContent.style.marginInlineEnd).toBe('2rem');
    });

    it('does not set a transition on the page content when motion is reduced', () => {
      mockMatchMedia(true);
      render(<SlideIn />);
      expect(document.getElementById('page-content').style.transition).toBe('');
    });

    it('warns when selectorPageContent does not match an element', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      render(<SlideIn selectorPageContent="#does-not-exist" />);
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('selectorPageContent')
      );
      warn.mockRestore();
    });

    it('does not render an overlay', () => {
      const { container } = render(<SlideIn includeOverlay />);
      expect(container.querySelector(`.${blockClass}__overlay`)).toBeNull();
    });
  });

  describe('SidePanel.Header', () => {
    it('hides the close button when hideCloseButton is set', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header hideCloseButton>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    });

    it('uses "Close" as the default close icon description', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });

    it('adds the static modifier when disableHeaderCollapse is set', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header disableHeaderCollapse className="custom-header">
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      const header = container.querySelector(`.${blockClass}__header`);
      expect(header).toHaveClass(`${blockClass}__header--static`);
      expect(header).toHaveClass('custom-header');
    });

    it('adds the with-close-icon modifier unless the close button is hidden', () => {
      const { container, rerender } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      const getHeader = () => container.querySelector(`.${blockClass}__header`);
      expect(getHeader()).toHaveClass(`${blockClass}__header--with-close-icon`);

      rerender(
        <SidePanel open aria-label="Details">
          <SidePanel.Header hideCloseButton>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(getHeader()).not.toHaveClass(
        `${blockClass}__header--with-close-icon`
      );
    });

    it('forwards a ref to the header element', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header ref={ref}>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__header`);
    });

    it('calls onHeaderCollapse with false on mount', () => {
      const onHeaderCollapse = jest.fn();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header onHeaderCollapse={onHeaderCollapse}>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(onHeaderCollapse).toHaveBeenCalledWith(false);
    });

    it('collapses the header when the body is scrolled down and expands it at the top', () => {
      const onHeaderCollapse = jest.fn();
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header onHeaderCollapse={onHeaderCollapse}>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
          <SidePanel.Body>Long content</SidePanel.Body>
        </SidePanel>
      );

      const body = container.querySelector(`.${blockClass}__body`);
      // jsdom has no layout, so make the body scrollable.
      Object.defineProperty(body, 'scrollHeight', {
        configurable: true,
        value: 1000,
      });
      Object.defineProperty(body, 'clientHeight', {
        configurable: true,
        value: 100,
      });

      fireEvent.wheel(body, { deltaY: 50 });
      expect(onHeaderCollapse).toHaveBeenLastCalledWith(true);
      expect(container.querySelector(`.${blockClass}__header`)).toHaveClass(
        `${blockClass}__header-collapsed`
      );

      fireEvent.wheel(body, { deltaY: -50 });
      expect(onHeaderCollapse).toHaveBeenLastCalledWith(false);
      expect(container.querySelector(`.${blockClass}__header`)).not.toHaveClass(
        `${blockClass}__header-collapsed`
      );
    });

    it('does not collapse when the body has nothing to scroll', () => {
      const onHeaderCollapse = jest.fn();
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header onHeaderCollapse={onHeaderCollapse}>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
          <SidePanel.Body>Short content</SidePanel.Body>
        </SidePanel>
      );

      fireEvent.wheel(container.querySelector(`.${blockClass}__body`), {
        deltaY: 50,
      });
      expect(onHeaderCollapse).not.toHaveBeenCalledWith(true);
    });

    it('does not collapse when disableHeaderCollapse is set', () => {
      const onHeaderCollapse = jest.fn();
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header
            disableHeaderCollapse
            onHeaderCollapse={onHeaderCollapse}>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
          <SidePanel.Body>Long content</SidePanel.Body>
        </SidePanel>
      );

      const body = container.querySelector(`.${blockClass}__body`);
      Object.defineProperty(body, 'scrollHeight', {
        configurable: true,
        value: 1000,
      });
      Object.defineProperty(body, 'clientHeight', {
        configurable: true,
        value: 100,
      });

      fireEvent.wheel(body, { deltaY: 50 });
      expect(onHeaderCollapse).not.toHaveBeenCalledWith(true);
    });
  });

  describe('SidePanel.HeaderContent', () => {
    it('renders without a title and keeps the layout container', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent label="Only a label" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByText('Only a label')).toBeInTheDocument();
      expect(screen.queryByRole('heading')).toBeNull();
      expect(
        container.querySelector(`.${blockClass}__title-row`)
      ).toBeInTheDocument();
    });

    it('renders a non-string title inside a span', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              title={<em data-testid="node-title">Node title</em>}
            />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByTestId('node-title')).toBeInTheDocument();
      expect(
        container.querySelector(`span.${blockClass}__title`)
      ).toBeInTheDocument();
    });

    it('renders titleStart, titleEnd and titleMedia slots', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              title="Title"
              titleStart={<span data-testid="start" />}
              titleEnd={<span data-testid="end" />}
              titleMedia={<span data-testid="media" />}
            />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByTestId('start')).toBeInTheDocument();
      expect(screen.getByTestId('end')).toBeInTheDocument();
      expect(screen.getByTestId('media')).toBeInTheDocument();
      expect(
        container.querySelector(`.${blockClass}__header-content`)
      ).toHaveClass(`${blockClass}__header-content--with-media`);
    });

    it('renders headerActions and adds the with-actions modifier', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              title="Title"
              headerActions={<span data-testid="actions" />}
            />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByTestId('actions')).toBeInTheDocument();
      expect(
        container.querySelector(`.${blockClass}__header-content`)
      ).toHaveClass(`${blockClass}__header-content--with-actions`);
    });

    it('renders children below the description', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" description="Description">
              <p>Extra header child</p>
            </SidePanel.HeaderContent>
          </SidePanel.Header>
        </SidePanel>
      );
      expect(screen.getByText('Extra header child')).toBeInTheDocument();
    });

    it('omits the actions container when there is nothing to show', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header hideCloseButton>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(
        container.querySelector(`.${blockClass}__header-actions-container`)
      ).toBeNull();
    });

    it('forwards a ref and className', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              ref={ref}
              className="custom-content"
              title="Title"
            />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__header-content`);
      expect(ref.current).toHaveClass('custom-content');
    });
  });

  describe('SidePanel.HeaderActions', () => {
    const renderActions = (props = {}) =>
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              title="Title"
              headerActions={
                <SidePanel.HeaderActions {...props}>
                  <SidePanel.HeaderActionItem id="add" overflowItemLabel="Add">
                    <IconButton label="Add" kind="ghost">
                      <Add />
                    </IconButton>
                  </SidePanel.HeaderActionItem>
                  <SidePanel.HeaderActionItem
                    id="save"
                    overflowItemLabel="Save">
                    <Button kind="ghost">Save</Button>
                  </SidePanel.HeaderActionItem>
                </SidePanel.HeaderActions>
              }
            />
          </SidePanel.Header>
        </SidePanel>
      );

    it('renders every action item', () => {
      const { container } = renderActions();
      expect(
        container.querySelectorAll(`.${blockClass}__header-action-item`)
      ).toHaveLength(2);
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });

    it('sets data-id on each action item', () => {
      const { container } = renderActions();
      expect(container.querySelector('[data-id="add"]')).toBeInTheDocument();
      expect(container.querySelector('[data-id="save"]')).toBeInTheDocument();
    });

    it('renders the overflow menu trigger with the default label', () => {
      renderActions();
      expect(
        screen.getByRole('button', { name: 'More actions' })
      ).toBeInTheDocument();
    });

    it('uses a custom overflow menu label', () => {
      renderActions({ overflowMenuProps: { label: 'Show more' } });
      expect(
        screen.getByRole('button', { name: 'Show more' })
      ).toBeInTheDocument();
    });

    it('renders a labelled MenuButton when overflowTrigger is "button"', () => {
      renderActions({ overflowTrigger: 'button' });
      expect(
        screen.getByRole('button', { name: 'Actions' })
      ).toBeInTheDocument();
    });

    it('uses a custom MenuButton label', () => {
      renderActions({
        overflowTrigger: 'button',
        menuButtonProps: { label: 'More' },
      });
      expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument();
    });

    it('applies a numeric overflowWidth as px', () => {
      const { container } = renderActions({ overflowWidth: 120 });
      expect(
        container.querySelector(`.${blockClass}__header-actions`)
      ).toHaveStyle({ maxWidth: '120px' });
    });

    it('applies a string overflowWidth as is', () => {
      const { container } = renderActions({ overflowWidth: '60%' });
      expect(
        container.querySelector(`.${blockClass}__header-actions`)
      ).toHaveStyle({ maxWidth: '60%' });
    });

    it('does not render the overflow menu when there are no action items', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent
              title="Title"
              headerActions={
                <SidePanel.HeaderActions>
                  <span>Not an action item</span>
                </SidePanel.HeaderActions>
              }
            />
          </SidePanel.Header>
        </SidePanel>
      );
      expect(
        container.querySelector(`.${blockClass}__header-actions-overflow`)
      ).toBeNull();
    });

    it('forwards a ref and className', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Toolbar>
            <SidePanel.HeaderActions ref={ref} className="custom-actions" />
          </SidePanel.Toolbar>
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__header-actions`);
      expect(ref.current).toHaveClass('custom-actions');
    });
  });

  describe('SidePanel.Toolbar, NavBar and Body', () => {
    it('renders the toolbar as sticky by default', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Toolbar>Toolbar</SidePanel.Toolbar>
        </SidePanel>
      );
      const toolbar = container.querySelector(`.${blockClass}__toolbar`);
      expect(toolbar).toHaveTextContent('Toolbar');
      expect(toolbar).not.toHaveClass(`${blockClass}__toolbar--collapsible`);
    });

    it('makes the toolbar collapsible when stickyToolbar is false', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Toolbar stickyToolbar={false} className="custom-toolbar">
            Toolbar
          </SidePanel.Toolbar>
        </SidePanel>
      );
      const toolbar = container.querySelector(`.${blockClass}__toolbar`);
      expect(toolbar).toHaveClass(`${blockClass}__toolbar--collapsible`);
      expect(toolbar).toHaveClass('custom-toolbar');
    });

    it('renders the nav bar with its className and ref', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.NavBar ref={ref} className="custom-nav">
            Navigation
          </SidePanel.NavBar>
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__navigation-bar`);
      expect(ref.current).toHaveClass('custom-nav');
      expect(ref.current).toHaveTextContent('Navigation');
    });

    it('adds the flush modifier to the body when isFlush is set', () => {
      const { container, rerender } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Body>Body</SidePanel.Body>
        </SidePanel>
      );
      const getBody = () => container.querySelector(`.${blockClass}__body`);
      expect(getBody()).not.toHaveClass(`${blockClass}__flush`);

      rerender(
        <SidePanel open aria-label="Details">
          <SidePanel.Body isFlush className="custom-body">
            Body
          </SidePanel.Body>
        </SidePanel>
      );
      expect(getBody()).toHaveClass(`${blockClass}__flush`);
      expect(getBody()).toHaveClass('custom-body');
    });

    it('forwards a ref to the body', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Body ref={ref}>Body</SidePanel.Body>
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__body`);
    });
  });

  describe('SidePanel.Footer', () => {
    it('renders one button per action and calls its onClick', async () => {
      const onSubmit = jest.fn();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer
            actions={[
              { label: 'Cancel', kind: 'secondary' },
              { label: 'Submit', kind: 'primary', onClick: onSubmit },
            ]}
          />
        </SidePanel>
      );
      expect(
        screen.getByRole('button', { name: 'Cancel' })
      ).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('uses an explicit key when provided', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer
            actions={[{ label: 'Submit', key: 'submit', kind: 'primary' }]}
          />
        </SidePanel>
      );
      expect(
        screen.getByRole('button', { name: 'Submit' })
      ).toBeInTheDocument();
    });

    it('passes buttonSize to the action buttons', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer
            buttonSize="md"
            actions={[{ label: 'Submit', kind: 'primary' }]}
          />
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'Submit' })).toHaveClass(
        `${prefix}--btn--md`
      );
    });

    it('defaults the action buttons to size lg', () => {
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer actions={[{ label: 'Submit', kind: 'primary' }]} />
        </SidePanel>
      );
      expect(screen.getByRole('button', { name: 'Submit' })).toHaveClass(
        `${prefix}--btn--lg`
      );
    });

    it('renders children instead of actions when both are provided', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer actions={[{ label: 'Ignored', kind: 'primary' }]}>
            <span>Custom footer</span>
          </SidePanel.Footer>
        </SidePanel>
      );
      expect(screen.getByText('Custom footer')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Ignored' })).toBeNull();
      expect(
        container.querySelector(`.${blockClass}__footer-button-set`)
      ).toBeNull();
    });

    it('renders an empty footer when there are no actions', () => {
      const { container } = render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer actions={[]} className="custom-footer" />
        </SidePanel>
      );
      const footer = container.querySelector(`.${blockClass}__footer`);
      expect(footer).toHaveClass('custom-footer');
      expect(footer).toBeEmptyDOMElement();
    });

    it('forwards a ref to the footer', () => {
      const ref = createRef();
      render(
        <SidePanel open aria-label="Details">
          <SidePanel.Footer ref={ref} />
        </SidePanel>
      );
      expect(ref.current).toHaveClass(`${blockClass}__footer`);
    });
  });

  describe('resizable', () => {
    const renderResizable = (props = {}) =>
      render(
        <SidePanel open resizable aria-label="Details" {...props}>
          <SidePanel.Body>Body</SidePanel.Body>
        </SidePanel>
      );

    const getResizer = () => screen.getByRole('separator');

    const getPanel = () => screen.getByRole('dialog');

    beforeEach(() => {
      // Desktop viewport, with a layout width for the panel.
      setViewportWidth(1600);
      mockMatchMedia(true);
    });

    const setPanelWidth = (width) => {
      Object.defineProperty(getPanel(), 'clientWidth', {
        configurable: true,
        value: width,
      });
    };

    it('renders a resizer when resizable and the viewport is wide', () => {
      renderResizable();
      expect(getResizer()).toBeInTheDocument();
    });

    it('does not render a resizer by default', () => {
      render(<SidePanel open aria-label="Details" />);
      expect(screen.queryByRole('separator')).toBeNull();
    });

    it('does not render a resizer for the slideIn variant', () => {
      render(
        <div>
          <div id="page-content" />
          <SidePanel
            open
            resizable
            variant="slideIn"
            selectorPageContent="#page-content"
            aria-label="Details"
          />
        </div>
      );
      expect(screen.queryByRole('separator')).toBeNull();
    });

    it('does not render a resizer on a narrow viewport', () => {
      setViewportWidth(600);
      mockMatchMedia(false);
      renderResizable();
      expect(screen.queryByRole('separator')).toBeNull();
    });

    it('adds the resizable modifier to the panel', () => {
      renderResizable();
      expect(getPanel()).toHaveClass(`${blockClass}--resizable`);
    });

    it('uses the default aria-label with the viewport percentage', () => {
      renderResizable({ size: 'md' });
      // 30rem = 480px of a 1600px viewport = 30%
      expect(getResizer()).toHaveAttribute(
        'aria-label',
        'side panel is covering 30% of screen'
      );
      expect(getResizer()).toHaveAttribute('aria-valuenow', '30');
    });

    it('uses a string resizerAriaLabel as is', () => {
      renderResizable({ resizerAriaLabel: 'Resize details' });
      expect(getResizer()).toHaveAttribute('aria-label', 'Resize details');
    });

    it('calls a function resizerAriaLabel with the current percentage', () => {
      const resizerAriaLabel = jest.fn((percent) => `Panel is ${percent}%`);
      renderResizable({ resizerAriaLabel });
      expect(resizerAriaLabel).toHaveBeenCalledWith(30);
      expect(getResizer()).toHaveAttribute('aria-label', 'Panel is 30%');
    });

    it('sets the minimum and maximum aria values', () => {
      renderResizable();
      // 16rem = 256px of 1600px = 16%
      expect(getResizer()).toHaveAttribute('aria-valuemin', '16');
      expect(getResizer()).toHaveAttribute('aria-valuemax', '75');
    });

    it('sets the width to the xs size on Home', () => {
      renderResizable();
      fireEvent.keyDown(getResizer(), { key: 'Home' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '16rem'
      );
      expect(getResizer()).toHaveAttribute('aria-valuenow', '16');
    });

    it('sets the width to 75vw on End', () => {
      renderResizable();
      fireEvent.keyDown(getResizer(), { key: 'End' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '75vw'
      );
      expect(getResizer()).toHaveAttribute('aria-valuenow', '75');
    });

    it('narrows a right-placed panel on ArrowRight and widens it on ArrowLeft', () => {
      renderResizable({ placement: 'right' });
      const base = 480;

      fireEvent.keyDown(getResizer(), { key: 'ArrowRight' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        `${base - 5}px`
      );

      fireEvent.keyDown(getResizer(), { key: 'ArrowLeft' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        `${base}px`
      );
    });

    it('widens a left-placed panel on ArrowRight', () => {
      renderResizable({ placement: 'left' });
      fireEvent.keyDown(getResizer(), { key: 'ArrowRight' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '485px'
      );
    });

    it('does not shrink below the xs size', () => {
      renderResizable({ placement: 'right' });
      fireEvent.keyDown(getResizer(), { key: 'Home' });

      fireEvent.keyDown(getResizer(), { key: 'ArrowRight' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '256px'
      );
    });

    it('does not grow beyond 75% of the viewport', () => {
      renderResizable({ placement: 'right' });
      fireEvent.keyDown(getResizer(), { key: 'End' });

      fireEvent.keyDown(getResizer(), { key: 'ArrowLeft' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '1200px'
      );
    });

    it('ignores other keys', () => {
      renderResizable();
      fireEvent.keyDown(getResizer(), { key: 'a' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe('');
    });

    it('resizes while dragging and updates aria-valuenow on release', () => {
      renderResizable({ placement: 'right' });
      setPanelWidth(480);

      fireEvent.mouseDown(getResizer(), { button: 0, clientX: 1000 });
      fireEvent.mouseMove(window, { clientX: 900 });

      // Dragging left widens a right-placed panel by the distance moved.
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '580px'
      );
      expect(getPanel().style.transition).toBe('none');

      fireEvent.mouseUp(window);

      expect(getPanel().style.transition).toBe('');
      // 580 / 1600 = 36.25%
      expect(getResizer()).toHaveAttribute('aria-valuenow', '36');
    });

    it('calls onResizeEnd with the width in px and as a percentage', () => {
      const onResizeEnd = jest.fn();
      renderResizable({ placement: 'right', onResizeEnd });
      setPanelWidth(480);

      fireEvent.mouseDown(getResizer(), { button: 0, clientX: 1000 });
      fireEvent.mouseMove(window, { clientX: 900 });
      fireEvent.mouseUp(window);

      expect(onResizeEnd).toHaveBeenCalledWith(580, 36);
    });

    it('resets to the configured size on double-click', () => {
      const onResizeEnd = jest.fn();
      renderResizable({ size: 'md', onResizeEnd });
      fireEvent.keyDown(getResizer(), { key: 'End' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '75vw'
      );

      fireEvent.doubleClick(getResizer());

      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe('');
      expect(getResizer()).toHaveAttribute('aria-valuenow', '30');
      expect(onResizeEnd).toHaveBeenLastCalledWith(480, 30);
    });

    it('resets the custom width when size changes', () => {
      const { rerender } = renderResizable({ size: 'md' });
      fireEvent.keyDown(getResizer(), { key: 'End' });
      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe(
        '75vw'
      );

      rerender(
        <SidePanel open resizable size="lg" aria-label="Details">
          <SidePanel.Body>Body</SidePanel.Body>
        </SidePanel>
      );

      expect(getPanel().style.getPropertyValue(modifiedSizeProperty)).toBe('');
      // 40rem = 640px of 1600px = 40%
      expect(getResizer()).toHaveAttribute('aria-valuenow', '40');
    });

    it('caps the default width at the viewport width', () => {
      setViewportWidth(1280);
      renderResizable({ size: '2xl' });
      // 80rem = 1280px, which is the whole viewport.
      expect(getResizer()).toHaveAttribute('aria-valuenow', '100');
    });

    it('syncs the announced percentage with the rendered width on window resize', () => {
      renderResizable({ size: 'md' });
      expect(getResizer()).toHaveAttribute('aria-valuenow', '30');

      // CSS clamps the panel, so its rendered width differs from the token.
      setViewportWidth(1000);
      setPanelWidth(400);
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });

      expect(getResizer()).toHaveAttribute('aria-valuenow', '40');
    });

    it('ignores a window resize while the panel has no layout width', () => {
      renderResizable({ size: 'md' });
      setPanelWidth(0);

      act(() => {
        window.dispatchEvent(new Event('resize'));
      });

      expect(getResizer()).toHaveAttribute('aria-valuenow', '30');
    });

    it('stops listening for window resize after unmount', () => {
      const removeSpy = jest.spyOn(window, 'removeEventListener');
      const { unmount } = renderResizable();
      unmount();
      expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
      removeSpy.mockRestore();
    });
  });

  describe('accessibility', () => {
    beforeEach(() => {
      setViewportWidth(1600);
    });

    it('has no axe violations for a full composition', async () => {
      const { container } = renderSidePanel();
      await expect(container).toHaveNoAxeViolations();
    });

    it('has no axe violations without a title', async () => {
      const { container } = render(
        <SidePanel open aria-label="Untitled panel">
          <SidePanel.Body>Body content</SidePanel.Body>
        </SidePanel>
      );
      await expect(container).toHaveNoAxeViolations();
    });

    it('has no axe violations when headless', async () => {
      const { container } = render(
        <SidePanel open aria-label="Headless panel">
          <SidePanel.Header hideCloseButton>
            <SidePanel.HeaderContent title="Headless title" />
          </SidePanel.Header>
          <SidePanel.Body>Body content</SidePanel.Body>
        </SidePanel>
      );
      await expect(container).toHaveNoAxeViolations();
    });

    it('has no axe violations with an overlay', async () => {
      const { container } = render(
        <SidePanel open includeOverlay aria-label="Details">
          <SidePanel.Header>
            <SidePanel.HeaderContent title="Title" />
          </SidePanel.Header>
          <SidePanel.Body>Body content</SidePanel.Body>
        </SidePanel>
      );
      await expect(container).toHaveNoAxeViolations();
    });

    it('has no axe violations when resizable', async () => {
      mockMatchMedia(true);
      const { container } = render(
        <SidePanel open resizable aria-label="Details">
          <SidePanel.Body>Body content</SidePanel.Body>
        </SidePanel>
      );
      await expect(container).toHaveNoAxeViolations();
    });

    it('exposes the panel as a dialog for slideOver', () => {
      render(<SidePanel open aria-label="Details" />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('exposes the resizer as a focusable, keyboard-operable separator', () => {
      mockMatchMedia(true);
      render(<SidePanel open resizable aria-label="Details" />);
      const separator = screen.getByRole('separator');
      expect(separator).toHaveAttribute('tabindex', '0');
      expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    });
  });
});
