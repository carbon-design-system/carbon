/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { act } from 'react';
import { OverflowMenu } from '.';
import { OverflowMenu as OverflowMenuWrapper } from '..';
import { MenuItem } from '../../Menu';
import { Filter } from '@carbon/icons-react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const prefix = 'cds';

describe('OverflowMenu', () => {
  it('should render closed by default', () => {
    render(
      <OverflowMenu>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-expanded',
      'false'
    );

    expect(
      screen.queryByRole('menu', { hidden: true })
    ).not.toBeInTheDocument();
  });

  it('should forward a ref', () => {
    const ref = React.createRef();
    render(
      <OverflowMenu ref={ref}>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should be in an open state after trigger is clicked', async () => {
    render(
      <OverflowMenu>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );
    await userEvent.type(screen.getByRole('button'), 'enter');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('menu', { name: 'Options' });
    expect(menu).toBeInTheDocument();
    expect(menu).toHaveProperty('tagName', 'UL');
  });

  it('should add custom classNames', () => {
    const { container } = render(
      <OverflowMenu className="extra-class">
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(container.firstChild).toHaveClass('extra-class');
  });

  it('should set an id if one is given', () => {
    const { container } = render(
      <OverflowMenu id="custom-id">
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(container.firstChild).toHaveAttribute('id', 'custom-id');
  });

  it('should spread extra props on the button element', () => {
    render(
      <OverflowMenu
        label="Options"
        renderIcon={() => <Filter aria-label="filter icon" />}
        tabIndex={-1}
        tooltipDefaultOpen>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveAttribute('aria-hidden', 'false');
    expect(tooltip).toHaveTextContent('Options');

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('tabIndex', '-1');

    const icon = button.querySelector('svg');
    expect(icon).toHaveAttribute('aria-label', 'filter icon');
  });

  describe('wrapper (public OverflowMenu export)', () => {
    const items = [
      <MenuItem key="one" label="one" />,
      <MenuItem key="two" label="two" />,
    ];

    it('should spread extra props on the button element', () => {
      render(
        <OverflowMenuWrapper
          label="Options"
          renderIcon={() => <Filter aria-label="filter icon" />}
          tabIndex={-1}
          tooltipDefaultOpen>
          {items}
        </OverflowMenuWrapper>
      );

      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toHaveAttribute('aria-hidden', 'false');
      expect(tooltip).toHaveTextContent('Options');

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('tabIndex', '-1');

      const icon = button.querySelector('svg');
      expect(icon).toHaveAttribute('aria-label', 'filter icon');
    });

    it('should use `iconDescription` as the label', () => {
      render(
        <OverflowMenuWrapper iconDescription="Legacy description">
          {items}
        </OverflowMenuWrapper>
      );

      expect(screen.getByRole('button')).toHaveAccessibleName(
        'Legacy description'
      );
    });

    it('should use `aria-label` as the label', () => {
      render(
        <OverflowMenuWrapper aria-label="Aria label">
          {items}
        </OverflowMenuWrapper>
      );

      expect(screen.getByRole('button')).toHaveAccessibleName('Aria label');
    });

    it('should prefer `label` over `iconDescription`', () => {
      render(
        <OverflowMenuWrapper label="Label" iconDescription="Legacy description">
          {items}
        </OverflowMenuWrapper>
      );

      expect(screen.getByRole('button')).toHaveAccessibleName('Label');
    });

    it('should map `flipped` and `direction` onto `menuAlignment`', async () => {
      const { rerender } = render(
        <OverflowMenuWrapper label="Options" flipped direction="top">
          {items}
        </OverflowMenuWrapper>
      );

      await userEvent.click(screen.getByRole('button'));
      expect(screen.getByRole('menu').className).toContain(
        `${prefix}--overflow-menu__top-end`
      );

      rerender(
        <OverflowMenuWrapper label="Options" menuAlignment="bottom-end">
          {items}
        </OverflowMenuWrapper>
      );
      expect(screen.getByRole('menu').className).toContain(
        `${prefix}--overflow-menu__bottom-end`
      );
    });

    it('should not forward props that have no `Menu`-based equivalent to the DOM', () => {
      const { container } = render(
        <OverflowMenuWrapper
          label="Options"
          focusTrap
          iconClass="icon"
          light
          menuOptionsClass="menu-options"
          selectorPrimaryFocus=".foo">
          {items}
        </OverflowMenuWrapper>
      );

      const root = container.firstChild;
      expect(root).not.toHaveAttribute('focustrap');
      expect(root).not.toHaveAttribute('light');
      expect(root).not.toHaveAttribute('menuoptionsclass');
      expect(root).not.toHaveAttribute('selectorprimaryfocus');
    });
  });

  it('should apply disabled styling classes', () => {
    render(
      <OverflowMenu disabled>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    const button = screen.getByRole('button');
    expect(button).toHaveClass('cds--btn--disabled');
    const icon = button.querySelector('svg');
    expect(icon).toHaveClass('cds--overflow-menu__icon');
    expect(icon).toHaveClass('cds--btn__icon');
  });

  it('should always use button kind=ghost', () => {
    render(
      <OverflowMenu>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(screen.getByRole('button')).not.toHaveClass('cds--btn--primary');
    expect(screen.getByRole('button')).toHaveClass('cds--btn--ghost');
  });

  it('should not open menu when disabled', async () => {
    render(
      <OverflowMenu disabled>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );

    expect(screen.getByRole('button')).toBeDisabled();

    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('should close menu on outside click', async () => {
    render(
      <OverflowMenu>
        <MenuItem label="item" className="test-child">
          one
        </MenuItem>
        <MenuItem label="item" className="test-child">
          two
        </MenuItem>
      </OverflowMenu>
    );
    await userEvent.type(screen.getByRole('button'), 'enter');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    // this test needs to be worked on, as this is just a workaround right now.
    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('returns focus to the trigger when the menu was opened with a mouse click', async () => {
    render(
      <>
        <button type="button">Focusable element</button>
        <OverflowMenu>
          <MenuItem label="one" />
        </OverflowMenu>
      </>
    );

    // Focus an element before the OverflowMenu.
    const otherButton = screen.getByRole('button', {
      name: 'Focusable element',
    });
    otherButton.focus();
    expect(otherButton).toHaveFocus();

    // Open the menu with a mouse click. Focus moves to the MenuItem.
    const menuButton = screen.getByRole('button', { name: 'Options' });
    await userEvent.click(menuButton);
    const menuItem = screen.getByRole('menuitem', { name: 'one' });
    expect(menuItem).toHaveFocus();

    // Close the menu with Tab. Focus should move back to the trigger.
    await userEvent.tab();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });

  describe('supports props.menuAlignment', () => {
    const alignments = ['top-start', 'top-end', 'bottom-start', 'bottom-end'];

    alignments.forEach((alignment) => {
      it(`menuAlignment="${alignment}"`, async () => {
        render(
          <OverflowMenu label="Actions" menuAlignment={alignment}>
            <MenuItem label="item">one</MenuItem>
          </OverflowMenu>
        );

        await userEvent.click(screen.getByRole('button'));

        expect(screen.getAllByRole('menu')[0]).toHaveClass(
          `${prefix}--overflow-menu__${alignment}`
        );
      });
    });
  });
});
