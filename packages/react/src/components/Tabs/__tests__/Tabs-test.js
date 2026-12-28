/**
 * Copyright IBM Corp. 2024, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import {
  Tabs,
  TabsVertical,
  Tab,
  TabPanel,
  TabPanels,
  TabList,
  TabListVertical,
  IconTab,
} from '../Tabs';
import { act } from 'react';
import { Notification } from '@carbon/icons-react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as hooks from '../../../internal/useMatchMedia';

const prefix = 'cds';

describe('Tabs', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
  });

  it('should update selected index based on the default provided', () => {
    render(
      <Tabs defaultSelectedIndex={1}>
        <TabList aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab data-testid="tab-testid">Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTestId('tab-testid')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should set a className from props on outermost element in TabList', () => {
    const { container } = render(
      <Tabs>
        <TabList
          aria-label="List of tabs"
          className="custom-class"
          data-test-id="test-id">
          <Tab disabled>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).toHaveClass('custom-class');
    expect(container);
  });

  it('should not render conditionally excluded tabs and panels', () => {
    const condition = false;
    render(
      <Tabs>
        <TabList aria-label="List of tabs" data-test-id="test-id">
          <Tab>Tab Label 1</Tab>
          {condition ? (
            <Tab data-test-id="excluded-tab">Tab Label 2</Tab>
          ) : null}
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          {condition ? (
            <TabPanel data-test-id="excluded-panel">Tab Panel 2</TabPanel>
          ) : null}
        </TabPanels>
      </Tabs>
    );

    expect(screen.queryByTestId('excluded-tab')).not.toBeInTheDocument();
    expect(screen.queryByTestId('excluded-panel')).not.toBeInTheDocument();
  });
});

describe('Tab', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
  });

  it('should set a className from props on outermost element in Tab', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab disabled>Tab Label 1</Tab>
          <Tab data-testid="tab-testid" className="custom-class">
            Tab Label 2
          </Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTestId('tab-testid')).toHaveClass('custom-class');
  });

  it('should not select a disabled tab and select next tab', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab data-testid="tab-testid-1" disabled>
            Tab Label 1
          </Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'false'
    );

    // By default, if a Tab is disabled, the next Tab should be selected
    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should provide a custom element to render instead of default button if provided', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab as="div">Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    expect(screen.getByRole('tab', { name: 'Tab Label 1' })).toHaveProperty(
      'tagName',
      'DIV'
    );
  });

  it('should render secondaryLabel in contained tabs if provided', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs" contained>
          <Tab as="div" secondaryLabel="test-secondary-label">
            Tab Label 1
          </Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    expect(screen.getByText('test-secondary-label')).toBeInTheDocument();
  });

  it('should not render secondaryLabel in non-contained tabs', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab as="div" secondaryLabel="test-secondary-label">
            Tab Label 1
          </Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    expect(screen.queryByText('test-secondary-label')).not.toBeInTheDocument();
  });

  it('should display an icon from renderIcon prop', async () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab renderIcon={() => <svg data-testid="svg" />} disabled>
            Tab Label 1
          </Tab>
          <Tab data-testid="tab-testid" className="custom-class">
            Tab Label 2
          </Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTestId('svg')).toBeInTheDocument();
    expect(screen.getByTestId('svg').parentElement).toHaveClass(
      'cds--tabs__nav-item--icon'
    );
  });
  it('should render badge indicator when badgeIndicator prop is true', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <IconTab
            badgeIndicator
            data-testid="icon-tab-with-badge"
            label="New Notifications">
            <Notification size={20} aria-label="Notification" />
          </IconTab>
        </TabList>
        <TabPanels>
          <TabPanel>Icon Tab Panel</TabPanel>
        </TabPanels>
      </Tabs>
    );

    // Get the icon tab
    const iconTab = screen.getByTestId('icon-tab-with-badge');
    const badgeIndicator = iconTab.querySelector(`.${prefix}--badge-indicator`);
    expect(badgeIndicator).not.toBeNull();
  });

  it('should apply icon-only 20 class when IconTab child size is 20 as a number', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <IconTab data-testid="icon-tab-size-number" label="Notifications">
            <Notification size={20} aria-label="Notification" />
          </IconTab>
        </TabList>
        <TabPanels>
          <TabPanel>Icon Tab Panel</TabPanel>
        </TabPanels>
      </Tabs>
    );

    const iconTab = screen.getByTestId('icon-tab-size-number');

    expect(iconTab).toHaveClass(`${prefix}--tabs__nav-item--icon-only`);
    expect(iconTab).toHaveClass(`${prefix}--tabs__nav-item--icon-only__20`);
  });

  it('should apply icon-only 20 class when IconTab child size is 20 as a string', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <IconTab data-testid="icon-tab-size-string" label="Notifications">
            <Notification size="20" aria-label="Notification" />
          </IconTab>
        </TabList>
        <TabPanels>
          <TabPanel>Icon Tab Panel</TabPanel>
        </TabPanels>
      </Tabs>
    );

    const iconTab = screen.getByTestId('icon-tab-size-string');

    expect(iconTab).toHaveClass(`${prefix}--tabs__nav-item--icon-only`);
    expect(iconTab).toHaveClass(`${prefix}--tabs__nav-item--icon-only__20`);
  });

  it('should not apply icon-only 20 class when IconTab child size is not 20', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <IconTab data-testid="icon-tab-size-non-20" label="Notifications">
            <Notification size="1.25rem" aria-label="Notification" />
          </IconTab>
        </TabList>
        <TabPanels>
          <TabPanel>Icon Tab Panel</TabPanel>
        </TabPanels>
      </Tabs>
    );

    const iconTab = screen.getByTestId('icon-tab-size-non-20');

    expect(iconTab).toHaveClass(`${prefix}--tabs__nav-item--icon-only`);
    expect(iconTab).not.toHaveClass(`${prefix}--tabs__nav-item--icon-only__20`);
  });

  it('should call onClick from props if provided', async () => {
    const onClick = jest.fn();
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab onClick={onClick}>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    await userEvent.click(screen.getByText('Tab Label 1'));

    expect(onClick).toHaveBeenCalled();
  });

  it('should call onKeyDown from props if provided', async () => {
    const onKeyDown = jest.fn();
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab onKeyDown={onKeyDown}>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    await userEvent.type(screen.getByText('Tab Label 1'), 'enter');

    expect(onKeyDown).toHaveBeenCalled();
  });

  it('should go to the next tab using arrow keys', async () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab data-testid="tab-testid-1">Tab Label 1</Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab data-testid="tab-testid-3">Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    await userEvent.tab();
    await userEvent.keyboard('[ArrowRight]');

    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[ArrowLeft]');

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[End]');

    expect(screen.getByTestId('tab-testid-3')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[Home]');

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should go to the next tab with manual activation', async () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs" activation="manual">
          <Tab data-testid="tab-testid-1">Tab Label 1</Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab data-testid="tab-testid-3">Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    await userEvent.tab();
    await userEvent.keyboard('[ArrowRight]');
    await userEvent.keyboard('[Space]');

    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should reset focus to the active tab on blur in manual activation', async () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs" activation="manual">
          <Tab data-testid="tab-testid-1">Tab Label 1</Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab data-testid="tab-testid-3">Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    await userEvent.tab();
    await userEvent.keyboard('[ArrowRight]');
    expect(screen.getByTestId('tab-testid-2')).toHaveFocus();
    await userEvent.keyboard('[Tab]');
    await userEvent.keyboard('[Shift][Tab]');
    expect(screen.getByTestId('tab-testid-1')).toHaveFocus();
  });

  it('should render close icon if dismissable', () => {
    render(
      <Tabs dismissable onTabCloseRequest={() => {}}>
        <TabList aria-label="List of tabs">
          <Tab disabled>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTitle('Remove Tab Label 1 tab')).not.toHaveClass(
      `${prefix}--visually-hidden`
    );
  });

  it('should ignore hover on dismissable icon if it is a contained tab', async () => {
    render(
      <Tabs dismissable onTabCloseRequest={() => {}}>
        <TabList contained aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab disabled data-testid="tab-testid">
            Tab Label 2
          </Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    const tab = screen.getByTestId('tab-testid');
    const tabIcon = screen.getAllByLabelText(
      'Press delete to remove Tab Label 2 tab'
    )[0].parentElement;

    await userEvent.hover(tabIcon);
    expect(tab).toHaveClass('cds--tabs__nav-item--hover-off');

    await userEvent.unhover(tabIcon);
    expect(tab).not.toHaveClass('cds--tabs__nav-item--hover-off');
  });

  it('should not render close icon if not dismissable', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab disabled>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(screen.getByTitle('Remove Tab Label 1 tab')).toHaveClass(
      `${prefix}--visually-hidden`
    );
  });

  it('should call onCloseTabRequest when dismissable and close icon clicked', async () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    await userEvent.click(
      screen.getAllByLabelText('Press delete to remove Tab Label 1 tab')[0]
    );
    expect(onTabCloseRequest).toHaveBeenCalledTimes(1);
  });

  it('should not call onTabCloseRequest when dismissable and close icon clicked but tab disabled', async () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab disabled>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    await userEvent.click(
      screen.getAllByLabelText('Press delete to remove Tab Label 1 tab')[0]
    );
    expect(onTabCloseRequest).not.toHaveBeenCalled();
  });

  it('should call onCloseTabRequest when dismissable and delete pressed on focused tab', async () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab disabled>Tab Label 1</Tab>
          <Tab data-testid="tab-testid">Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    screen.getByTestId('tab-testid').focus();
    await userEvent.keyboard('[Delete]');
    expect(onTabCloseRequest).toHaveBeenCalledTimes(1);
  });

  it('should keep next overflow button visible when the last tab is partially visible', () => {
    jest.useFakeTimers();
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ||
          this.classList?.contains(`${prefix}--tabs`)
          ? 100
          : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ? 200 : 0;
      });

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs" />
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 55,
      });

      fireEvent.scroll(tablist);
      act(() => {
        jest.advanceTimersByTime(250);
      });

      expect(screen.getByLabelText('Scroll right')).toHaveClass(
        `${prefix}--tab--overflow-nav-button`,
        `${prefix}--tab--overflow-nav-button--next`,
        { exact: true }
      );
    } finally {
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
      jest.useRealTimers();
    }
  });

  it('should recalculate overflow when the tabs container width changes', () => {
    let resizeCallback;
    let containerWidth = 0;
    let tabListWidth = 0;
    const originalResizeObserver = window.ResizeObserver;
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        if (this.classList?.contains(`${prefix}--tabs`)) {
          return containerWidth;
        }
        return this.getAttribute?.('role') === 'tablist' ? tabListWidth : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ? 200 : 0;
      });
    window.ResizeObserver = jest.fn((callback) => {
      resizeCallback = callback;
      return {
        observe: jest.fn(),
        disconnect: jest.fn(),
      };
    });

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
          </TabList>
        </Tabs>
      );

      expect(screen.getByLabelText('Scroll right')).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );

      // The tabs fit within the full container, even though the visible
      // overflow buttons reduce the tab list's own available width.
      containerWidth = 300;
      tabListWidth = 150;
      act(() => {
        resizeCallback();
      });

      expect(screen.getByLabelText('Scroll right')).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
    } finally {
      window.ResizeObserver = originalResizeObserver;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    }
  });

  it('should defer overflow layout changes until after ResizeObserver delivery', () => {
    let resizeCallback;
    let queuedResizeUpdate;
    let containerWidth = 300;
    const originalResizeObserver = window.ResizeObserver;
    const originalRequestAnimationFrame = window.requestAnimationFrame;
    const originalCancelAnimationFrame = window.cancelAnimationFrame;
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        if (this.classList.contains(`${prefix}--tabs`)) return containerWidth;

        return this.getAttribute('role') === 'tablist' ? containerWidth : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute('role') === 'tablist' ? 190 : 0;
      });

    window.ResizeObserver = jest.fn((callback) => {
      resizeCallback = callback;

      return {
        observe: jest.fn(),
        disconnect: jest.fn(),
      };
    });
    window.requestAnimationFrame = jest.fn((callback) => {
      queuedResizeUpdate = callback;

      return 1;
    });
    window.cancelAnimationFrame = jest.fn();

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
          </TabList>
        </Tabs>
      );

      const nextButton = screen.getByLabelText('Scroll right');

      expect(nextButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );

      // Shrinking the container turns overflow on. The resize callback should
      // not update the overflow button layout during the same `ResizeObserver`
      // delivery, and should instead wait until the queued animation frame.
      containerWidth = 180;
      const classNameBeforeResize = nextButton.className;

      act(() => {
        resizeCallback();
      });

      expect(nextButton.className).toBe(classNameBeforeResize);
      expect(nextButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );

      act(() => {
        queuedResizeUpdate();
      });

      expect(nextButton).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
    } finally {
      window.ResizeObserver = originalResizeObserver;
      window.requestAnimationFrame = originalRequestAnimationFrame;
      window.cancelAnimationFrame = originalCancelAnimationFrame;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    }
  });

  it('should cancel a pending resize animation frame on unmount', () => {
    let resizeCallback;
    let containerWidth = 300;
    const originalResizeObserver = window.ResizeObserver;
    const originalRequestAnimationFrame = window.requestAnimationFrame;
    const originalCancelAnimationFrame = window.cancelAnimationFrame;
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        if (this.classList.contains(`${prefix}--tabs`)) return containerWidth;

        return this.getAttribute('role') === 'tablist' ? containerWidth : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute('role') === 'tablist' ? 190 : 0;
      });

    window.ResizeObserver = jest.fn((callback) => {
      resizeCallback = callback;

      return {
        observe: jest.fn(),
        disconnect: jest.fn(),
      };
    });
    window.requestAnimationFrame = jest.fn(() => 1);
    window.cancelAnimationFrame = jest.fn();

    try {
      const { unmount } = render(
        <Tabs>
          <TabList aria-label="List of tabs">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
          </TabList>
        </Tabs>
      );

      containerWidth = 180;

      act(() => {
        resizeCallback();
      });

      expect(window.cancelAnimationFrame).not.toHaveBeenCalled();

      unmount();

      expect(window.cancelAnimationFrame).toHaveBeenCalledWith(1);
    } finally {
      window.ResizeObserver = originalResizeObserver;
      window.requestAnimationFrame = originalRequestAnimationFrame;
      window.cancelAnimationFrame = originalCancelAnimationFrame;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    }
  });

  it('should hide next overflow button when only 1px remains in the overflow threshold', () => {
    jest.useFakeTimers();
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ||
          this.classList?.contains(`${prefix}--tabs`)
          ? 100
          : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ? 145 : 0;
      });

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs" />
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 44,
      });

      fireEvent.scroll(tablist);
      act(() => {
        jest.advanceTimersByTime(250);
      });

      expect(screen.getByLabelText('Scroll right')).toHaveClass(
        `${prefix}--tab--overflow-nav-button`,
        `${prefix}--tab--overflow-nav-button--next`,
        `${prefix}--tab--overflow-nav-button--hidden`,
        { exact: true }
      );
    } finally {
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
      jest.useRealTimers();
    }
  });

  it('should hide next overflow button immediately when scrolling reaches the end', () => {
    jest.useFakeTimers();
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ||
          this.classList?.contains(`${prefix}--tabs`)
          ? 100
          : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ? 200 : 0;
      });

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs" />
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 100,
      });

      fireEvent.scroll(tablist);

      expect(screen.getByLabelText('Scroll right')).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
    } finally {
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
      jest.useRealTimers();
    }
  });

  it('should not call onCloseTabRequest when dismissable and delete pressed on focused disabled tab', async () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab data-testid="tab-testid" disabled>
            Tab Label 1
          </Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    screen.getByTestId('tab-testid').focus();
    await userEvent.keyboard('[Delete]');
    expect(onTabCloseRequest).not.toHaveBeenCalled();
  });

  it('should not treat dismissable tabs as scrollable when overflow is only 1px', () => {
    jest.useFakeTimers();
    const onTabCloseRequest = jest.fn();
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ||
          this.classList?.contains(`${prefix}--tabs`)
          ? 100
          : 0;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function () {
        return this.getAttribute?.('role') === 'tablist' ? 101 : 0;
      });

    try {
      render(
        <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
          <TabList aria-label="List of tabs">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
            <Tab>Tab Label 3</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>Tab Panel 1</TabPanel>
            <TabPanel>Tab Panel 2</TabPanel>
            <TabPanel>Tab Panel 3</TabPanel>
          </TabPanels>
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 5,
      });

      fireEvent.scroll(tablist);
      act(() => {
        jest.advanceTimersByTime(250);
      });

      expect(screen.getByLabelText('Scroll left')).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
    } finally {
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
      jest.useRealTimers();
    }
  });

  it('should throw error when dismissable and onTabCloseRequest prop not supplied', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(
        <Tabs dismissable>
          <TabList aria-label="List of tabs">
            <Tab data-testid="tab-testid" disabled>
              Tab Label 1
            </Tab>
            <Tab>Tab Label 2</Tab>
            <Tab>Tab Label 3</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>Tab Panel 1</TabPanel>
            <TabPanel>Tab Panel 2</TabPanel>
            <TabPanel>Tab Panel 3</TabPanel>
          </TabPanels>
        </Tabs>
      );

      expect(spy).toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it('should render close icon when dismissable', () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(
      screen.getAllByLabelText('Press delete to remove Tab Label 1 tab')[0]
    ).not.toHaveClass(`${prefix}--visually-hidden`);
  });

  it('should render close icon and renderIcon when dismissable and icon supplied', () => {
    const onTabCloseRequest = jest.fn();
    render(
      <Tabs dismissable onTabCloseRequest={onTabCloseRequest}>
        <TabList aria-label="List of tabs">
          <Tab renderIcon={() => <svg data-testid="svg" />}>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(
      screen.getAllByLabelText('Press delete to remove Tab Label 1 tab')[0]
    ).not.toHaveClass(`${prefix}--visually-hidden`);
    expect(screen.getByTestId('svg')).toBeInTheDocument();
    expect(screen.getByTestId('svg').parentElement).toHaveClass(
      `${prefix}--tabs__nav-item--icon-left`
    );
  });

  describe('RTL overflow', () => {
    /**
     * Helper: mock clientWidth / scrollWidth so the tablist always overflows,
     * then return a cleanup function that restores the spies.
     *
     * In RTL mode browsers report scrollLeft as 0 at the rightmost position
     * (the visual start) and as a negative number as the user scrolls toward
     * the visual right edge (the logical start).  JSDOM honours negative
     * scrollLeft assignments, so we can reproduce that behaviour by directly
     * writing a negative value onto the DOM node and firing a scroll event.
     */
    function setupOverflow({ scrollWidth = 300, clientWidth = 100 } = {}) {
      const clientWidthSpy = jest
        .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
        .mockImplementation(function () {
          return this.getAttribute?.('role') === 'tablist' ||
            this.classList?.contains(`${prefix}--tabs`)
            ? clientWidth
            : 0;
        });
      const scrollWidthSpy = jest
        .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
        .mockImplementation(function () {
          return this.getAttribute?.('role') === 'tablist' ? scrollWidth : 0;
        });
      return () => {
        clientWidthSpy.mockRestore();
        scrollWidthSpy.mockRestore();
      };
    }

    /**
     * isRTL() calls getComputedStyle(containerRef.current).direction.
     * containerRef points to the outer wrapper <div class="cds--tabs">.
     * JSDOM does not cascade inherited CSS properties between elements, so
     * we cannot use a parent wrapper or a style on <TabList>.  Instead we
     * mock window.getComputedStyle so that it returns direction:'rtl' when
     * called on a cds--tabs element and falls through to the real
     * implementation for everything else.
     */
    function mockRTL() {
      const original = window.getComputedStyle;
      window.getComputedStyle = function (element, ...rest) {
        const result = original.call(this, element, ...rest);
        if (element?.classList?.contains(`${prefix}--tabs`)) {
          return { ...result, direction: 'rtl' };
        }
        return result;
      };
      return () => {
        window.getComputedStyle = original;
      };
    }

    it('should show the previous overflow button when scrollLeft is negative (RTL)', () => {
      jest.useFakeTimers();
      const restore = setupOverflow();
      const restoreRTL = mockRTL();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const tablist = screen.getByRole('tablist');
        // Negative scrollLeft = user has scrolled away from the RTL start edge
        Object.defineProperty(tablist, 'scrollLeft', {
          configurable: true,
          writable: true,
          value: -50,
        });

        fireEvent.scroll(tablist);
        act(() => {
          jest.advanceTimersByTime(250);
        });

        expect(screen.getByLabelText('Scroll right')).not.toHaveClass(
          `${prefix}--tab--overflow-nav-button--hidden`
        );
      } finally {
        restoreRTL();
        restore();
        jest.useRealTimers();
      }
    });

    it('should hide the previous overflow button at the RTL start edge (scrollLeft === 0)', () => {
      jest.useFakeTimers();
      const restore = setupOverflow();
      const restoreRTL = mockRTL();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const tablist = screen.getByRole('tablist');
        Object.defineProperty(tablist, 'scrollLeft', {
          configurable: true,
          writable: true,
          value: 0,
        });

        fireEvent.scroll(tablist);
        act(() => {
          jest.advanceTimersByTime(250);
        });

        expect(screen.getByLabelText('Scroll right')).toHaveClass(
          `${prefix}--tab--overflow-nav-button--hidden`
        );
      } finally {
        restoreRTL();
        restore();
        jest.useRealTimers();
      }
    });

    it('should hide the next overflow button when RTL scroll reaches the logical end', () => {
      jest.useFakeTimers();
      // scrollWidth=200, clientWidth=100 → maxScroll magnitude is 100
      const restore = setupOverflow({ scrollWidth: 200, clientWidth: 100 });
      const restoreRTL = mockRTL();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const tablist = screen.getByRole('tablist');
        // |scrollLeft| = 100 → normalizedScroll + clientWidth = 200 = scrollWidth
        // so the next button should be hidden
        Object.defineProperty(tablist, 'scrollLeft', {
          configurable: true,
          writable: true,
          value: -100,
        });

        fireEvent.scroll(tablist);
        act(() => {
          jest.advanceTimersByTime(250);
        });

        expect(screen.getByLabelText('Scroll left')).toHaveClass(
          `${prefix}--tab--overflow-nav-button--hidden`
        );
      } finally {
        restoreRTL();
        restore();
        jest.useRealTimers();
      }
    });

    it('should keep the next overflow button visible when RTL scroll has not yet reached the logical end', () => {
      jest.useFakeTimers();
      const restore = setupOverflow({ scrollWidth: 200, clientWidth: 100 });
      const restoreRTL = mockRTL();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const tablist = screen.getByRole('tablist');
        // |scrollLeft| = 50 → 50 + 100 + 1 = 151 < 200 → next button visible
        Object.defineProperty(tablist, 'scrollLeft', {
          configurable: true,
          writable: true,
          value: -50,
        });

        fireEvent.scroll(tablist);
        act(() => {
          jest.advanceTimersByTime(250);
        });

        expect(screen.getByLabelText('Scroll left')).not.toHaveClass(
          `${prefix}--tab--overflow-nav-button--hidden`
        );
      } finally {
        restoreRTL();
        restore();
        jest.useRealTimers();
      }
    });

    it('should render ChevronRight inside the previous button and ChevronLeft inside the next button in RTL', () => {
      const restore = setupOverflow();
      const restoreRTL = mockRTL();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const prevButton = screen.getByLabelText('Scroll right');
        const nextButton = screen.getByLabelText('Scroll left');

        // ChevronRight path starts with "M11", ChevronLeft path starts with "M5"
        const prevPath = prevButton
          .querySelector('svg path')
          ?.getAttribute('d');
        const nextPath = nextButton
          .querySelector('svg path')
          ?.getAttribute('d');

        expect(prevPath).toMatch(/^M11/); // ChevronRight inside previous button
        expect(nextPath).toMatch(/^M5/); // ChevronLeft inside next button
      } finally {
        restoreRTL();
        restore();
      }
    });

    it('should render ChevronLeft inside the previous button and ChevronRight inside the next button in LTR (default)', () => {
      const restore = setupOverflow();

      try {
        render(
          <Tabs>
            <TabList aria-label="List of tabs" />
          </Tabs>
        );

        const prevButton = screen.getByLabelText('Scroll left');
        const nextButton = screen.getByLabelText('Scroll right');

        const prevPath = prevButton
          .querySelector('svg path')
          ?.getAttribute('d');
        const nextPath = nextButton
          .querySelector('svg path')
          ?.getAttribute('d');

        expect(prevPath).toMatch(/^M5/); // ChevronLeft inside previous button
        expect(nextPath).toMatch(/^M11/); // ChevronRight inside next button
      } finally {
        restore();
      }
    });

    describe('button click scroll behaviour', () => {
      /**
       * With scrollWidth=200, clientWidth=100, and 2 tabs:
       *   step = (200 / 2) * 1.5 = 150
       *   maxScroll = 200 - 100 = 100
       *
       * LTR next  from 0   → min(0+150, 100)  = 100
       * LTR prev  from 100 → max(100-150, 0)  = 0
       * RTL next  from 0   → max(0-150, -100) = -100
       * RTL prev  from -100→ min(-100+150, 0) = 0
       */
      const SCROLL_WIDTH = 200;
      const CLIENT_WIDTH = 100;

      function setupClickOverflow() {
        const clientWidthSpy = jest
          .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
          .mockImplementation(function () {
            return this.getAttribute?.('role') === 'tablist' ||
              this.classList?.contains(`${prefix}--tabs`)
              ? CLIENT_WIDTH
              : 0;
          });
        const scrollWidthSpy = jest
          .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
          .mockImplementation(function () {
            return this.getAttribute?.('role') === 'tablist' ? SCROLL_WIDTH : 0;
          });
        return () => {
          clientWidthSpy.mockRestore();
          scrollWidthSpy.mockRestore();
        };
      }

      it('LTR: clicking the next button advances scrollLeft toward maxScroll', () => {
        const restore = setupClickOverflow();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // Start at the beginning (scrollLeft = 0)
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 0,
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll right'));
          });

          // step=150, maxScroll=100 → min(0+150, 100) = 100
          expect(tablist.scrollLeft).toBe(100);
        } finally {
          restore();
        }
      });

      it('LTR: clicking the previous button retreats scrollLeft toward 0', () => {
        jest.useFakeTimers();
        const restore = setupClickOverflow();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // Sync the DOM scroll position into React state via a scroll event
          // so that onPress sees scrollLeft=100 in its closure.
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 100,
          });
          fireEvent.scroll(tablist);
          act(() => {
            jest.advanceTimersByTime(250);
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll left'));
          });

          // step=150, floor=0 → max(100-150, 0) = 0
          expect(tablist.scrollLeft).toBe(0);
        } finally {
          restore();
          jest.useRealTimers();
        }
      });

      it('RTL: clicking the next button makes scrollLeft more negative (toward -maxScroll)', () => {
        const restore = setupClickOverflow();
        const restoreRTL = mockRTL();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // RTL start edge: scrollLeft = 0
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 0,
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll left'));
          });

          // step=150, floor=-100 → max(0-150, -100) = -100
          expect(tablist.scrollLeft).toBe(-100);
        } finally {
          restoreRTL();
          restore();
        }
      });

      it('RTL: clicking the previous button makes scrollLeft less negative (toward 0)', () => {
        jest.useFakeTimers();
        const restore = setupClickOverflow();
        const restoreRTL = mockRTL();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // Sync DOM scroll into React state so onPress closure sees scrollLeft=-100
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: -100,
          });
          fireEvent.scroll(tablist);
          act(() => {
            jest.advanceTimersByTime(250);
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll right'));
          });

          // step=150, ceiling=0 → min(-100+150, 0) = 0
          expect(tablist.scrollLeft).toBe(0);
        } finally {
          restoreRTL();
          restore();
          jest.useRealTimers();
        }
      });

      it('LTR: clicking next is clamped to maxScroll and cannot overshoot', () => {
        jest.useFakeTimers();
        const restore = setupClickOverflow();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // Sync a near-end position into React state
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 90,
          });
          fireEvent.scroll(tablist);
          act(() => {
            jest.advanceTimersByTime(250);
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll right'));
          });

          // min(90+150, 100) = 100 — never exceeds maxScroll
          expect(tablist.scrollLeft).toBe(100);
        } finally {
          restore();
          jest.useRealTimers();
        }
      });

      it('RTL: clicking next is clamped to -maxScroll and cannot overshoot', () => {
        jest.useFakeTimers();
        const restore = setupClickOverflow();
        const restoreRTL = mockRTL();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          // Sync a near-end RTL position into React state
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: -90,
          });
          fireEvent.scroll(tablist);
          act(() => {
            jest.advanceTimersByTime(250);
          });

          act(() => {
            fireEvent.click(screen.getByLabelText('Scroll left'));
          });

          // max(-90-150, -100) = -100 — never exceeds -maxScroll
          expect(tablist.scrollLeft).toBe(-100);
        } finally {
          restoreRTL();
          restore();
          jest.useRealTimers();
        }
      });
    });

    describe('long press scroll behaviour', () => {
      /**
       * Helper that stubs requestAnimationFrame so that only the very first
       * call executes its callback synchronously (giving us one tick of the
       * scroll loop) and every subsequent call just returns an id without
       * running.  This prevents the `tick → rAF(tick)` loop from recurring
       * infinitely while still exercising the direction logic.
       * Returns a cleanup function that restores the originals.
       */
      function mockRAF() {
        const original = window.requestAnimationFrame;
        const originalCancel = window.cancelAnimationFrame;
        let callCount = 0;
        window.requestAnimationFrame = jest.fn((callback) => {
          callCount += 1;
          if (callCount === 1) {
            callback();
          }
          return callCount;
        });
        window.cancelAnimationFrame = jest.fn();
        return () => {
          window.requestAnimationFrame = original;
          window.cancelAnimationFrame = originalCancel;
        };
      }

      it('LTR: long-pressing the next button continuously scrolls the tab list forward', () => {
        jest.useFakeTimers();
        const restore = setupOverflow();
        const restoreRAF = mockRAF();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 0,
          });

          // Trigger long press: pointerdown → wait 500 ms
          fireEvent.pointerDown(screen.getByLabelText('Scroll right'));
          act(() => {
            jest.advanceTimersByTime(500);
          });

          // One RAF tick fires: scrollLeft += 5 (forward direction in LTR)
          expect(tablist.scrollLeft).toBeGreaterThan(0);
        } finally {
          restoreRAF();
          restore();
          jest.useRealTimers();
        }
      });

      it('LTR: long-pressing the previous button continuously scrolls the tab list backward', () => {
        jest.useFakeTimers();
        const restore = setupOverflow();
        const restoreRAF = mockRAF();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 50,
          });

          // Trigger long press on the previous button
          fireEvent.pointerDown(screen.getByLabelText('Scroll left'));
          act(() => {
            jest.advanceTimersByTime(500);
          });

          // One RAF tick fires: scrollLeft -= 5 (backward direction in LTR)
          expect(tablist.scrollLeft).toBeLessThan(50);
        } finally {
          restoreRAF();
          restore();
          jest.useRealTimers();
        }
      });

      it('RTL: long-pressing the next button continuously scrolls the tab list forward', () => {
        jest.useFakeTimers();
        const restore = setupOverflow();
        const restoreRTL = mockRTL();
        const restoreRAF = mockRAF();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: 0,
          });

          // In RTL the next button should scroll backward (scrollLeft -= 5)
          fireEvent.pointerDown(screen.getByLabelText('Scroll left'));
          act(() => {
            jest.advanceTimersByTime(500);
          });

          expect(tablist.scrollLeft).toBeLessThan(0);
        } finally {
          restoreRAF();
          restoreRTL();
          restore();
          jest.useRealTimers();
        }
      });

      it('RTL: long-pressing the previous button continuously scrolls the tab list backward', () => {
        jest.useFakeTimers();
        const restore = setupOverflow();
        const restoreRTL = mockRTL();
        const restoreRAF = mockRAF();
        try {
          render(
            <Tabs>
              <TabList aria-label="List of tabs">
                <Tab>Tab 1</Tab>
                <Tab>Tab 2</Tab>
              </TabList>
            </Tabs>
          );

          const tablist = screen.getByRole('tablist');
          Object.defineProperty(tablist, 'scrollLeft', {
            configurable: true,
            writable: true,
            value: -50,
          });

          // In RTL the previous button should scroll forward (scrollLeft += 5)
          fireEvent.pointerDown(screen.getByLabelText('Scroll right'));
          act(() => {
            jest.advanceTimersByTime(500);
          });

          expect(tablist.scrollLeft).toBeGreaterThan(-50);
        } finally {
          restoreRAF();
          restoreRTL();
          restore();
          jest.useRealTimers();
        }
      });
    });
  });
});

describe('TabsVertical', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => false);
  });

  it('should render as horizontal tab in sm breakpoint', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);

    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--tabs--vertical`);
  });

  it('should go to the next tab using arrow keys', async () => {
    render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs">
          <Tab data-testid="tab-testid-1">Tab Label 1</Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab data-testid="tab-testid-3">Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    await userEvent.tab();
    await userEvent.keyboard('[ArrowDown]');

    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[ArrowUp]');

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[End]');

    expect(screen.getByTestId('tab-testid-3')).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.keyboard('[Home]');

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should go to the next tab with manual activation', async () => {
    render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs" activation="manual">
          <Tab data-testid="tab-testid-1">Tab Label 1</Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab data-testid="tab-testid-3">Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    await userEvent.tab();
    await userEvent.keyboard('[ArrowDown]');
    await userEvent.keyboard('[Space]');

    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('should not select a disabled tab and select next tab', () => {
    render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs">
          <Tab data-testid="tab-testid-1" disabled>
            Tab Label 1
          </Tab>
          <Tab data-testid="tab-testid-2">Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(screen.getByTestId('tab-testid-1')).toHaveAttribute(
      'aria-selected',
      'false'
    );

    // By default, if a Tab is disabled, the next Tab should be selected
    expect(screen.getByTestId('tab-testid-2')).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });
});

describe('TabPanel', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
  });

  it('should have a className if provided by props', () => {
    render(
      <Tabs>
        <TabList aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="custom-class">Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );
    expect(screen.getByText('Tab Panel 1')).toHaveClass('custom-class');
  });
});

describe('TabList', () => {
  it('should apply a layout size class for line tabs when size is provided', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" size="sm">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).toHaveClass(`${prefix}--layout--size-sm`);
  });

  it('should not apply large layout size for line tabs', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" size="lg">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--layout--size-lg`);
  });

  it('should apply large layout size for contained tabs', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" contained size="lg">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).toHaveClass(`${prefix}--layout--size-lg`);
  });

  it('should ignore size class for contained tabs with secondary labels', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" contained size="sm">
          <Tab secondaryLabel="(1/3)">Tab Label 1</Tab>
          <Tab secondaryLabel="(2/3)">Tab Label 2</Tab>
          <Tab secondaryLabel="(3/3)">Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--layout--size-sm`);
  });

  it('should span fullWidth if lg and fullWidth prop is passed in', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" contained fullWidth>
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).toHaveClass(`${prefix}--tabs--full-width`);
  });

  it('should ignore fullWidth prop if screen smaller than lg', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => false);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" contained fullWidth>
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--tabs--full-width`);
  });

  it('should ignore fullWidth prop if tabs are not contained', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" fullWidth>
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--tabs--full-width`);
  });

  it('should not be fullWidth in default state', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => true);
    const { container } = render(
      <Tabs>
        <TabList aria-label="List of tabs" contained>
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabList>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </Tabs>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--tabs--full-width`);
  });

  it('should prevent aria-hidden overflow buttons from retaining focus', () => {
    const originalResizeObserver = window.ResizeObserver;
    let resizeCallback;
    window.ResizeObserver = jest.fn((cb) => {
      resizeCallback = cb;
      return {
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
      };
    });

    const originalRAF = window.requestAnimationFrame;
    const originalCancelRAF = window.cancelAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      cb(0);
      return 0;
    };
    window.cancelAnimationFrame = jest.fn();

    let containerWidth = 100;
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(() => containerWidth);
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(300);

    try {
      const onLeftMouseDown = jest.fn();
      const onLeftClick = jest.fn();
      const onRightMouseDown = jest.fn();
      const onRightClick = jest.fn();

      render(
        <Tabs>
          <TabList
            aria-label="List of tabs"
            leftOverflowButtonProps={{
              onMouseDown: onLeftMouseDown,
              onClick: onLeftClick,
            }}
            rightOverflowButtonProps={{
              onMouseDown: onRightMouseDown,
              onClick: onRightClick,
            }}>
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
            <Tab>Tab Label 3</Tab>
          </TabList>
        </Tabs>
      );

      const previousButton = screen.getByLabelText('Scroll left');
      const nextButton = screen.getByLabelText('Scroll right');

      expect(previousButton).toHaveAttribute('inert');
      expect(previousButton.inert).toBe(true);
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);

      const nextMouseDown = new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
      });
      nextButton.dispatchEvent(nextMouseDown);
      expect(nextMouseDown.defaultPrevented).toBe(true);
      expect(onRightMouseDown).toHaveBeenCalledTimes(1);

      nextButton.focus();
      expect(document.activeElement).toBe(nextButton);
      fireEvent.click(nextButton);
      expect(onRightClick).toHaveBeenCalledTimes(1);
      expect(document.activeElement).not.toBe(nextButton);

      const prevMouseDown = new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
      });
      previousButton.dispatchEvent(prevMouseDown);
      expect(prevMouseDown.defaultPrevented).toBe(true);
      expect(onLeftMouseDown).toHaveBeenCalledTimes(1);

      previousButton.focus();
      fireEvent.click(previousButton);
      expect(onLeftClick).toHaveBeenCalledTimes(1);
      expect(document.activeElement).not.toBe(previousButton);

      // Widening the container hides the next button and marks it inert (false -> true).
      containerWidth = 400;
      act(() => {
        resizeCallback();
      });

      expect(nextButton).toHaveAttribute('inert');
      expect(nextButton.inert).toBe(true);

      // Narrowing the container again shows the next button and clears inert (true -> false).
      containerWidth = 100;
      act(() => {
        resizeCallback();
      });

      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);
    } finally {
      window.ResizeObserver = originalResizeObserver;
      window.requestAnimationFrame = originalRAF;
      window.cancelAnimationFrame = originalCancelRAF;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    }
  });

  it('should sync native inert property and attribute via refs across scroll and resize transitions', () => {
    const originalResizeObserver = window.ResizeObserver;
    let resizeCallback;
    window.ResizeObserver = jest.fn((cb) => {
      resizeCallback = cb;
      return {
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
      };
    });

    const originalRAF = window.requestAnimationFrame;
    const originalCancelRAF = window.cancelAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      cb(0);
      return 0;
    };
    window.cancelAnimationFrame = jest.fn();

    let containerWidth = 260;
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockImplementation(() => containerWidth);
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(1600);
    const setAttributeSpy = jest.spyOn(
      HTMLButtonElement.prototype,
      'setAttribute'
    );
    const removeAttributeSpy = jest.spyOn(
      HTMLButtonElement.prototype,
      'removeAttribute'
    );

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs">
            {Array.from({ length: 16 }, (_, i) => (
              <Tab key={i}>Tab Label {i + 1}</Tab>
            ))}
          </TabList>
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      const previousButton = screen.getByLabelText('Scroll left');
      const nextButton = screen.getByLabelText('Scroll right');

      // Initial state at scrollLeft = 0 with 16 tabs in 260px container:
      // previous is hidden/inert, next is visible/not inert.
      expect(previousButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(previousButton).toHaveAttribute('inert', '');
      expect(previousButton.inert).toBe(true);
      expect(nextButton).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);
      expect(setAttributeSpy).toHaveBeenCalledWith('inert', '');

      // Scroll to middle: previous transitions true -> false, both buttons active.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 300,
      });
      fireEvent.scroll(tablist);

      expect(previousButton).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(previousButton).not.toHaveAttribute('inert');
      expect(previousButton.inert).toBe(false);
      expect(nextButton).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);
      expect(removeAttributeSpy).toHaveBeenCalledWith('inert');

      // Scroll to end: next transitions false -> true, previous remains active.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 1340,
      });
      fireEvent.scroll(tablist);

      expect(previousButton).not.toHaveAttribute('inert');
      expect(previousButton.inert).toBe(false);
      expect(nextButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(nextButton).toHaveAttribute('inert', '');
      expect(nextButton.inert).toBe(true);

      // Widen container from 260px to 1800px: all tabs fit, both buttons hidden and inert.
      containerWidth = 1800;
      act(() => {
        resizeCallback();
      });

      expect(previousButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(previousButton).toHaveAttribute('inert', '');
      expect(previousButton.inert).toBe(true);
      expect(nextButton).toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(nextButton).toHaveAttribute('inert', '');
      expect(nextButton.inert).toBe(true);

      // Narrow container back to 260px at scrollLeft = 0: next transitions true -> false.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 0,
      });
      containerWidth = 260;
      act(() => {
        resizeCallback();
      });

      expect(previousButton).toHaveAttribute('inert', '');
      expect(previousButton.inert).toBe(true);
      expect(nextButton).not.toHaveClass(
        `${prefix}--tab--overflow-nav-button--hidden`
      );
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);
    } finally {
      window.ResizeObserver = originalResizeObserver;
      window.requestAnimationFrame = originalRAF;
      window.cancelAnimationFrame = originalCancelRAF;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
      setAttributeSpy.mockRestore();
      removeAttributeSpy.mockRestore();
    }
  });

  it('should sync overflow button inert state in RTL mode', () => {
    const originalGetComputedStyle = window.getComputedStyle;
    window.getComputedStyle = function (element, ...rest) {
      const result = originalGetComputedStyle.call(this, element, ...rest);
      if (element?.classList?.contains(`${prefix}--tabs`)) {
        return { ...result, direction: 'rtl' };
      }
      return result;
    };
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(260);
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(1600);

    try {
      render(
        <Tabs>
          <TabList aria-label="List of tabs">
            {Array.from({ length: 16 }, (_, i) => (
              <Tab key={i}>Tab Label {i + 1}</Tab>
            ))}
          </TabList>
        </Tabs>
      );

      const tablist = screen.getByRole('tablist');
      // In RTL, previous button has aria-label "Scroll right" and next has "Scroll left".
      const previousButton = screen.getByLabelText('Scroll right');
      const nextButton = screen.getByLabelText('Scroll left');

      // At RTL start edge (scrollLeft === 0): previous is inert, next is active.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: 0,
      });
      fireEvent.scroll(tablist);

      expect(previousButton).toHaveAttribute('inert', '');
      expect(previousButton.inert).toBe(true);
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);

      // Scroll partway in RTL (negative scrollLeft): both buttons active.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: -300,
      });
      fireEvent.scroll(tablist);

      expect(previousButton).not.toHaveAttribute('inert');
      expect(previousButton.inert).toBe(false);
      expect(nextButton).not.toHaveAttribute('inert');
      expect(nextButton.inert).toBe(false);

      // Scroll to RTL logical end: next becomes inert, previous stays active.
      Object.defineProperty(tablist, 'scrollLeft', {
        configurable: true,
        writable: true,
        value: -1340,
      });
      fireEvent.scroll(tablist);

      expect(previousButton).not.toHaveAttribute('inert');
      expect(previousButton.inert).toBe(false);
      expect(nextButton).toHaveAttribute('inert', '');
      expect(nextButton.inert).toBe(true);
    } finally {
      window.getComputedStyle = originalGetComputedStyle;
      clientWidthSpy.mockRestore();
      scrollWidthSpy.mockRestore();
    }
  });
});

describe('TabListVertical', () => {
  it('should render TabList if screen smaller than md', () => {
    jest.spyOn(hooks, 'useMatchMedia').mockImplementation(() => false);
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.firstChild).not.toHaveClass(`${prefix}--tabs--vertical`);
  });

  it('should have set height', () => {
    const { container } = render(
      <TabsVertical height="100px">
        <TabListVertical aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
          <Tab>Tab Label 4</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel className="custom-class">
            Tab Panel 1<button type="button">Submit</button>
          </TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
          <TabPanel>Tab Panel 4</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.firstChild).toHaveAttribute('style', 'height: 100px;');
  });

  it('should keep hidden panels hidden after auto-height effect runs', () => {
    render(
      <TabsVertical defaultSelectedIndex={1}>
        <TabListVertical aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
          <Tab>Tab Label 4</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
          <TabPanel>Tab Panel 4</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(screen.getByRole('tablist').parentElement.style.height).toMatch(
      /^\d+px$/
    );

    const tabpanels = screen.getAllByRole('tabpanel', { hidden: true });
    expect(tabpanels).toHaveLength(4);

    const activeTabpanel = tabpanels[1];
    expect(activeTabpanel).not.toHaveAttribute('hidden');

    const hiddenTabpanels = tabpanels.filter(
      (panel) => panel !== activeTabpanel
    );
    expect(hiddenTabpanels.every((panel) => panel.hasAttribute('hidden'))).toBe(
      true
    );
  });

  it('should apply size sm class when size prop is sm', () => {
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs" size="sm">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.querySelector(`.${prefix}--tabs`)).toHaveClass(
      `${prefix}--layout--size-sm`
    );
  });

  it('should apply size md class when size prop is md', () => {
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs" size="md">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.querySelector(`.${prefix}--tabs`)).toHaveClass(
      `${prefix}--layout--size-md`
    );
  });

  it('should apply size lg class when size prop is lg', () => {
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs" size="lg">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.querySelector(`.${prefix}--tabs`)).toHaveClass(
      `${prefix}--layout--size-lg`
    );
  });

  it('should apply size xl class when size prop is xl', () => {
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs" size="xl">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.querySelector(`.${prefix}--tabs`)).toHaveClass(
      `${prefix}--layout--size-xl`
    );
  });

  it('should not apply size class when size prop is not provided', () => {
    const { container } = render(
      <TabsVertical>
        <TabListVertical aria-label="List of tabs">
          <Tab>Tab Label 1</Tab>
          <Tab>Tab Label 2</Tab>
          <Tab>Tab Label 3</Tab>
        </TabListVertical>
        <TabPanels>
          <TabPanel>Tab Panel 1</TabPanel>
          <TabPanel>Tab Panel 2</TabPanel>
          <TabPanel>Tab Panel 3</TabPanel>
        </TabPanels>
      </TabsVertical>
    );

    expect(container.querySelector(`.${prefix}--tabs`)).not.toHaveClass(
      `${prefix}--layout--size-sm`
    );
    expect(container.querySelector(`.${prefix}--tabs`)).not.toHaveClass(
      `${prefix}--layout--size-md`
    );
    expect(container.querySelector(`.${prefix}--tabs`)).not.toHaveClass(
      `${prefix}--layout--size-lg`
    );
    expect(container.querySelector(`.${prefix}--tabs`)).not.toHaveClass(
      `${prefix}--layout--size-xl`
    );
  });

  it('should inherit size from parent layout context when no size prop is provided', () => {
    const { container } = render(
      <div className={`${prefix}--layout ${prefix}--layout--size-lg`}>
        <TabsVertical>
          <TabListVertical aria-label="List of tabs">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
            <Tab>Tab Label 3</Tab>
          </TabListVertical>
          <TabPanels>
            <TabPanel>Tab Panel 1</TabPanel>
            <TabPanel>Tab Panel 2</TabPanel>
            <TabPanel>Tab Panel 3</TabPanel>
          </TabPanels>
        </TabsVertical>
      </div>
    );

    expect(container.querySelector(`.${prefix}--layout`)).toHaveClass(
      `${prefix}--layout--size-lg`
    );
    expect(container.querySelector(`.${prefix}--tabs`)).not.toHaveClass(
      `${prefix}--layout--size-lg`
    );
  });

  it('should override parent layout context when size prop is provided', () => {
    const { container } = render(
      <div className={`${prefix}--layout ${prefix}--layout--size-lg`}>
        <TabsVertical>
          <TabListVertical aria-label="List of tabs" size="sm">
            <Tab>Tab Label 1</Tab>
            <Tab>Tab Label 2</Tab>
            <Tab>Tab Label 3</Tab>
          </TabListVertical>
          <TabPanels>
            <TabPanel>Tab Panel 1</TabPanel>
            <TabPanel>Tab Panel 2</TabPanel>
            <TabPanel>Tab Panel 3</TabPanel>
          </TabPanels>
        </TabsVertical>
      </div>
    );

    expect(container.querySelector(`.${prefix}--layout`)).toHaveClass(
      `${prefix}--layout--size-lg`
    );
    expect(container.querySelector(`.${prefix}--tabs`)).toHaveClass(
      `${prefix}--layout--size-sm`
    );
  });
});
