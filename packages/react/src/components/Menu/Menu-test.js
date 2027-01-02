/**
 * Copyright IBM Corp. 2023, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { useState } from 'react';
import { Checkmark } from '@carbon/icons-react';
import { Menu, MenuItem, MenuItemSelectable, MenuItemRadioGroup } from './';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { waitForPosition } from '../ListBox/test-helpers';

function DynamicMenu() {
  const [items, setItems] = useState([1, 2, 3, 4, 5]);
  return (
    <>
      <button
        onClick={() => {
          setItems([0, 1, 2, 3, 11, 4, 5, 6, 9]);
        }}>
        add menu items
      </button>
      <Menu open>
        {items.map((item) => (
          <MenuItem key={item} label={item} />
        ))}
      </Menu>
    </>
  );
}

describe('Menu', () => {
  describe('renders as expected', () => {
    it('should place a className on the outermost element', () => {
      render(<Menu className="custom-class" open />);

      expect(screen.getByRole('menu')).toHaveClass('custom-class');
    });

    it('should spread props onto ul', () => {
      render(<Menu data-testid="test-id" open />);

      expect(screen.getByRole('menu')).toHaveAttribute(
        'data-testid',
        'test-id'
      );
    });

    it('have an id when one is provided', () => {
      render(<Menu id="test-id" open />);

      expect(screen.getByRole('menu')).toHaveAttribute('id', 'test-id');
    });

    it('should call onClose on key down', async () => {
      const onClose = jest.fn();
      render(
        <Menu open onClose={onClose}>
          <MenuItem label="item" />
        </Menu>
      );

      await userEvent.type(screen.getByRole('menuitem'), '{enter}');

      expect(onClose).toHaveBeenCalled();
    });

    it('should call onClose on click', async () => {
      const onClose = jest.fn();
      render(
        <Menu open onClose={onClose}>
          <MenuItem label="item" />
        </Menu>
      );

      await userEvent.click(screen.getByRole('menuitem'));

      expect(onClose).toHaveBeenCalled();
    });

    it('should call onClose when clicking outside of the Menu', async () => {
      const onClose = jest.fn();
      render(
        <div data-testid="container">
          <Menu open onClose={onClose}>
            <MenuItem label="item" />
          </Menu>
        </div>
      );

      await userEvent.click(screen.getByTestId('container'));

      expect(onClose).toHaveBeenCalled();
    });

    it('should be open if open is supplied', () => {
      render(<Menu open />);

      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('should change size based on size prop', () => {
      render(<Menu open size="lg" />);

      expect(screen.getByRole('menu')).toHaveClass('cds--menu--lg');
    });

    it('should add border class when border prop is true', () => {
      render(<Menu open border />);

      expect(screen.getByRole('menu')).toHaveClass('cds--menu--border');
    });

    it('should add background token class when backgroundToken is "background"', () => {
      render(<Menu open backgroundToken="background" />);

      expect(screen.getByRole('menu')).toHaveClass(
        'cds--menu--background-token__background'
      );
    });

    it('should not add background token class when backgroundToken is "layer"', () => {
      render(<Menu open backgroundToken="layer" />);

      expect(screen.getByRole('menu')).not.toHaveClass(
        'cds--menu--background-token__background'
      );
    });

    it('should append to target element', () => {
      const el = document.createElement('div');
      document.body.appendChild(el);
      el.classList.add('custom-class');
      render(<Menu open target={el} />);

      expect(el).toContainElement(screen.getByRole('menu'));
      document.body.removeChild(el);
    });
  });

  describe('Submenu behavior', () => {
    beforeEach(async () => {
      jest.useFakeTimers();
      render(
        <Menu open>
          <MenuItem label="Submenu">
            <MenuItem label="Item" />
          </MenuItem>
        </Menu>
      );
      await waitForPosition();
    });
    afterEach(() => {
      jest.useRealTimers();
    });
    it('should only show parent and not then submenu when not hovered', () => {
      const menus = screen.getAllByRole('menu');
      expect(menus.length).toBe(2);
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).not.toHaveClass('cds--menu--open');
    });

    it('should show sub menu when hovered for hoverIntentDelay', async () => {
      const menus = screen.getAllByRole('menu');
      await act(() =>
        fireEvent.mouseEnter(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        )
      );
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).not.toHaveClass('cds--menu--open');

      await act(() => jest.runOnlyPendingTimers());
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');
    });

    it('should close sub menu on leave after leaveIntentDelay', async () => {
      const menus = screen.getAllByRole('menu');
      await act(() => {
        fireEvent.mouseEnter(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        );
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');

      await act(() => {
        fireEvent.mouseLeave(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        );
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).not.toHaveClass('cds--menu--open');
    });

    it('should cancel close sub menu on leave and reenter before leaveIntentDelay', async () => {
      const menus = screen.getAllByRole('menu');
      await act(() => {
        fireEvent.mouseEnter(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        );
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');

      await act(() => {
        fireEvent.mouseLeave(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        );
        fireEvent.mouseEnter(
          screen.getByRole('menuitem', { name: 'Submenu Submenu' })
        );
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');
    });

    it('should close submenu and keep root menu open when submenu is blurred', async () => {
      const menus = screen.getAllByRole('menu');

      const submenu = screen.getByRole('menuitem', {
        name: 'Submenu Submenu',
      });

      // hover over submenu to open it
      await act(() => {
        fireEvent.mouseEnter(submenu);
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');

      // blur the submenu to close it, root menu should stay open
      await act(() => {
        fireEvent.mouseLeave(submenu);
        jest.runOnlyPendingTimers();
      });

      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).not.toHaveClass('cds--menu--open');
    });

    it('should not close submenu when hovering back to parent menu item', async () => {
      const menus = screen.getAllByRole('menu');

      const submenu = screen.getByRole('menuitem', {
        name: 'Submenu Submenu',
      });

      // hover over submenu to open it
      await act(() => {
        fireEvent.mouseEnter(submenu);
        jest.runOnlyPendingTimers();
      });
      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');

      // simulate mouse leaving child and entering parent
      const childMenuItem = screen.getByRole('menuitem', { name: 'Item' });
      await act(() => {
        fireEvent.mouseLeave(childMenuItem, {
          relatedTarget: submenu,
        });
        jest.runOnlyPendingTimers();
      });

      expect(menus[0]).toHaveClass('cds--menu--open');
      expect(menus[1]).toHaveClass('cds--menu--open');
    });
  });

  describe('focus restoration', () => {
    function MenuWrapper({ containerRef, renderTrigger }) {
      const [open, setOpen] = useState(false);
      return (
        <div>
          {renderTrigger(() => setOpen(true))}
          <Menu
            open={open}
            containerRef={containerRef}
            onClose={() => setOpen(false)}>
            <MenuItem label="Item 1" />
          </Menu>
        </div>
      );
    }

    it('should return focus directly to containerRef when containerRef element is focusable', async () => {
      const triggerRef = React.createRef();
      render(
        <MenuWrapper
          containerRef={triggerRef}
          renderTrigger={(open) => (
            <button ref={triggerRef} onClick={open}>
              Trigger
            </button>
          )}
        />
      );

      await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));
      await userEvent.keyboard('{Escape}');

      expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
    });

    it('should return focus to the first focusable descendant inside containerRef when containerRef element is not focusable', async () => {
      const containerRef = React.createRef();
      render(
        <MenuWrapper
          containerRef={containerRef}
          renderTrigger={(open) => (
            <div ref={containerRef}>
              <button onClick={open}>Trigger</button>
            </div>
          )}
        />
      );

      await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));
      await userEvent.keyboard('{Escape}');

      expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
    });

    it('should fallback to activeElement when containerRef is not provided', async () => {
      render(
        <MenuWrapper
          renderTrigger={(open) => <button onClick={open}>Trigger</button>}
        />
      );

      await userEvent.click(screen.getByRole('button', { name: 'Trigger' }));
      await userEvent.keyboard('{Escape}');

      expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
    });
  });
});

describe('MenuItem', () => {
  describe('renders as expected', () => {
    it('should be disabled', () => {
      render(
        <Menu open>
          <MenuItem label="item" disabled />
        </Menu>
      );

      expect(screen.getByRole('menuitem')).toHaveAttribute(
        'aria-disabled',
        'true'
      );

      expect(screen.getByRole('menuitem')).toHaveClass(
        'cds--menu-item--disabled'
      );
    });

    it('should change kind based on prop', () => {
      render(
        <Menu open>
          <MenuItem label="item" kind="danger" />
        </Menu>
      );

      expect(screen.getByRole('menuitem')).toHaveClass(
        'cds--menu-item--danger'
      );
    });

    it('should render label', () => {
      render(
        <Menu open>
          <MenuItem label="item" />
        </Menu>
      );

      expect(screen.getByText('item')).toBeInTheDocument();
    });

    it('should mark the menu as having icons when a menu item renders an icon', () => {
      render(
        <Menu open>
          <MenuItem label="item" renderIcon={Checkmark} />
        </Menu>
      );

      expect(screen.getByRole('menu')).toHaveClass(
        'cds--menu',
        'cds--menu--sm',
        'cds--menu--open',
        'cds--menu--shown',
        'cds--menu--with-icons',
        { exact: true }
      );
    });

    it('should mark the menu as having selectable items when a selectable item is rendered', () => {
      render(
        <Menu open>
          <MenuItemSelectable label="item" />
        </Menu>
      );

      expect(screen.getByRole('menu')).toHaveClass(
        'cds--menu',
        'cds--menu--sm',
        'cds--menu--open',
        'cds--menu--shown',
        'cds--menu--with-selectable-items',
        { exact: true }
      );
    });
  });

  it('should call MenuItemRadioGroup onChange once', async () => {
    const onChange = jest.fn();

    render(
      <Menu open label="Menu">
        <MenuItem label="Menu">
          <MenuItemRadioGroup
            label="MenuItemRadioGroup"
            items={[
              { label: 'Item 1', value: '1' },
              { label: 'Item 2', value: '2' },
            ]}
            onChange={onChange}
            itemToString={(item) => item.label}
          />
        </MenuItem>
      </Menu>
    );

    await userEvent.click(screen.getByTitle('Menu'));
    await userEvent.click(screen.getByTitle('Item 1'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should call MenuItemSelectable onChange once with correct value', async () => {
    const onChange = jest.fn();

    const { rerender } = render(
      <Menu open label="Menu">
        <MenuItemSelectable
          label="Item 1"
          onChange={onChange}
          selected={false}
        />
      </Menu>
    );

    await userEvent.click(screen.getByTitle('Item 1'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(true);

    onChange.mockClear();
    rerender(
      <Menu open label="Menu">
        <MenuItemSelectable label="Item 1" onChange={onChange} selected />
      </Menu>
    );

    await userEvent.click(screen.getByTitle('Item 1'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(false);
  });

  describe('accessibility', () => {
    it('should focus the first focusable menu item on open', async () => {
      render(
        <Menu open label="Menu">
          <MenuItem label="Item 1" />
          <MenuItem label="Item 2" />
        </Menu>
      );

      const item1 = await screen.findByRole('menuitem', { name: 'Item 1' });
      expect(document.activeElement).toBe(item1);
    });

    it('should not steal focus on rerender while open', async () => {
      const { rerender } = render(
        <>
          <input aria-label="Outside input" />
          <Menu open label="Menu">
            <MenuItem label="Item 1" />
            <MenuItem label="Item 2" />
          </Menu>
        </>
      );

      const item1 = await screen.findByRole('menuitem', { name: 'Item 1' });
      expect(item1).toHaveFocus();

      const outsideInput = screen.getByRole('textbox', {
        name: 'Outside input',
      });
      outsideInput.focus();
      expect(outsideInput).toHaveFocus();

      rerender(
        <>
          <input aria-label="Outside input" />
          <Menu open label="Updated menu">
            <MenuItem label="Item 1" />
            <MenuItem label="Item 2" />
          </Menu>
        </>
      );

      await waitFor(() => {
        expect(
          screen.getByRole('textbox', { name: 'Outside input' })
        ).toHaveFocus();
      });
    });

    it('should skip disabled items when determining first focusable', () => {
      render(
        <Menu open label="Menu">
          <MenuItem label="Disabled" disabled />
          <MenuItem label="Focusable" />
        </Menu>
      );

      const items = screen.getAllByRole('menuitem');
      expect(items[0]).toHaveAttribute('tabindex', '-1');
      expect(items[1]).toHaveAttribute('tabindex', '0');
    });

    it('moves focus to submenu when opening via ArrowRight key', async () => {
      render(
        <Menu open label="Menu">
          <MenuItem label="Parent">
            <MenuItem label="Child" />
          </MenuItem>
        </Menu>
      );

      const parentItem = screen.getAllByRole('menuitem')[0];
      parentItem.focus();
      expect(parentItem).toHaveFocus();

      await userEvent.keyboard('{ArrowRight}');

      const child = screen.getByRole('menuitem', { name: 'Child' });
      expect(child).toBeVisible();

      await waitFor(() => {
        expect(child).toHaveFocus();
      });
    });

    it('should not move focus to a leaf item when the pointer leaves the page after hovering it', async () => {
      jest.useFakeTimers();
      try {
        render(
          <>
            <button type="button">Outside</button>
            <Menu open label="Menu">
              <MenuItem label="Item 1" />
              <MenuItem label="Item 2" />
            </Menu>
          </>
        );
        await waitForPosition();

        const outside = screen.getByRole('button', { name: 'Outside' });
        outside.focus();

        const item = screen.getByRole('menuitem', { name: 'Item 2' });
        await act(() => {
          fireEvent.mouseEnter(item);
          jest.runOnlyPendingTimers();
        });
        await act(() => {
          fireEvent.mouseLeave(item);
          fireEvent.mouseLeave(document.documentElement);
        });

        expect(outside).toHaveFocus();
      } finally {
        jest.useRealTimers();
      }
    });

    it('should move focus to the next item when pressing ArrowDown while an item with a submenu is in focus', async () => {
      render(
        <Menu open label="Menu">
          <MenuItem label="Parent">
            <MenuItem label="Child" />
          </MenuItem>
          <MenuItem label="Sibling" />
        </Menu>
      );

      const parentItem = screen.getByRole('menuitem', {
        name: 'Parent Parent',
      });
      parentItem.focus();
      expect(parentItem).toHaveFocus();

      await userEvent.keyboard('{ArrowDown}');

      const siblingItem = screen.getByRole('menuitem', { name: 'Sibling' });
      await waitFor(() => {
        expect(siblingItem).toHaveFocus();
      });
    });
  });

  it('navigates through dynamically added MenuItems in the correct order', async () => {
    render(<DynamicMenu />);

    // add the new items
    await userEvent.click(
      screen.getByRole('button', { name: /add menu items/i })
    );

    const menu = screen.getByRole('menu');
    menu.focus();

    const expectedOrder = ['0', '1', '2', '3', '11', '4', '5', '6', '9'];
    for (const label of expectedOrder) {
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: label })).toHaveFocus();
    }
  });

  it('should move focus to each menu item on ArrowDown when rendered in React.StrictMode', async () => {
    render(
      <React.StrictMode>
        <Menu open label="Menu">
          <MenuItem label="Item 1" />
          <MenuItem label="Item 2" />
          <MenuItem label="Item 3" />
        </Menu>
      </React.StrictMode>
    );

    const item1 = await screen.findByRole('menuitem', { name: 'Item 1' });
    expect(item1).toHaveFocus();

    const expectedOrder = ['Item 2', 'Item 3', 'Item 1'];
    for (const label of expectedOrder) {
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: label })).toHaveFocus();
    }
  });
});
