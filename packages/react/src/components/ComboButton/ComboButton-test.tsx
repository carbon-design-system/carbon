/**
 * Copyright IBM Corp. 2023, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

// TODO: Replace direct DOM access with Testing Library queries.

import { describe, expect, it, jest } from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { type RefCallback } from 'react';

import { MenuItem } from '../Menu';

import { ComboButton } from './';

const prefix = 'cds';

describe('ComboButton', () => {
  describe('renders as expected - Component API', () => {
    it('supports a ref on the outermost element', () => {
      const ref = jest.fn<RefCallback<HTMLDivElement>>();
      const { container } = render(
        <ComboButton label="Primary action" ref={ref}>
          <MenuItem label="Additional action" />
        </ComboButton>
      );
      expect(ref.mock.calls).toContainEqual([container.firstChild]);
    });

    it('supports a custom class name on the outermost element', () => {
      const { container } = render(
        <ComboButton label="Primary action" className="test">
          <MenuItem label="Additional action" />
        </ComboButton>
      );
      expect(container.firstChild).toHaveClass('test');
    });

    it('forwards additional props on the outermost element', () => {
      const { container } = render(
        <ComboButton label="Primary action" data-testid="test">
          <MenuItem label="Additional action" />
        </ComboButton>
      );
      expect(container.firstChild).toHaveAttribute('data-testid', 'test');
    });

    it('renders props.label on the trigger button', () => {
      render(
        <ComboButton label="Test">
          <MenuItem label="Additional action" />
        </ComboButton>
      );
      expect(screen.getAllByRole('button')[0]).toHaveTextContent(/^Test$/);
    });

    it('supports props.disabled', () => {
      render(
        <ComboButton label="Primary action" disabled>
          <MenuItem label="Additional action" />
        </ComboButton>
      );

      // primary action button
      expect(screen.getAllByRole('button')[0]).toBeDisabled();

      // trigger button
      expect(screen.getAllByRole('button')[1]).toBeDisabled();
    });

    describe('supports props.size', () => {
      const sizes = ['xs', 'sm', 'md', 'lg'] as const;

      sizes.forEach((size) => {
        it(`size="${size}"`, () => {
          const { container } = render(
            <ComboButton label="Primary action" size={size}>
              <MenuItem label="Additional action" />
            </ComboButton>
          );

          expect(container.firstChild).toHaveClass(
            `${prefix}--combo-button__container--${size}`
          );
        });
      });
    });

    describe('supports props.tooltipAlignment', () => {
      const alignments = [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'right',
      ] as const;

      alignments.forEach((alignment) => {
        it(`tooltipAlignment="${alignment}"`, () => {
          const { container } = render(
            <ComboButton label="Primary action" tooltipAlignment={alignment}>
              <MenuItem label="Additional action" />
            </ComboButton>
          );

          expect(container.firstChild?.lastChild).toHaveClass(
            `${prefix}--popover--${alignment}`
          );
        });
      });
    });

    describe('supports props.menuAlignment', () => {
      const alignments = [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
      ] as const;

      alignments.forEach((alignment) => {
        it(`menuAlignment="${alignment}"`, async () => {
          render(
            <ComboButton label="Primary action" menuAlignment={alignment}>
              <MenuItem label="Additional action" />
            </ComboButton>
          );

          await userEvent.click(screen.getAllByRole('button')[1]);
          expect(document.querySelector('ul.cds--menu')).toHaveClass(
            `${prefix}--combo-button__${alignment}`
          );
        });
      });
    });

    it('supports props.translateWithId', () => {
      const t = () => 'test';

      render(
        <ComboButton label="Primary action" translateWithId={t}>
          <MenuItem label="Additional action" />
        </ComboButton>
      );

      const triggerButton = screen.getAllByRole('button')[1];
      const tooltipId = triggerButton.getAttribute('aria-labelledby');
      if (!tooltipId) {
        throw new Error('Unable to find tooltip ID.');
      }
      const tooltip = document.getElementById(tooltipId);

      expect(tooltip).toHaveTextContent(t());
    });
  });

  describe('behaves as expected', () => {
    it('emits props.onClick on primary action click', async () => {
      const onClick = jest.fn();
      render(
        <ComboButton label="Test" onClick={onClick}>
          <MenuItem label="Additional action" />
        </ComboButton>
      );

      expect(onClick).toHaveBeenCalledTimes(0);
      await userEvent.click(screen.getAllByRole('button')[0]);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('opens a menu on click on the trigger button', async () => {
      render(
        <ComboButton label="Primary action">
          <MenuItem label="Additional action" />
        </ComboButton>
      );

      await userEvent.click(screen.getAllByRole('button')[1]);

      expect(document.querySelector('ul.cds--menu')).toBeInTheDocument();
      expect(
        document.querySelector('.cds--menu-item__label')
      ).toHaveTextContent(/^Additional action$/);
    });

    it('moves focus past the trigger when Tab closes a mouse-opened menu', async () => {
      render(
        <>
          <button type="button">Focusable element</button>
          <ComboButton label="Primary action">
            <MenuItem label="Additional action" />
          </ComboButton>
          <button type="button">After</button>
        </>
      );

      // Focus an element before the ComboButton.
      const otherButton = screen.getByRole('button', {
        name: 'Focusable element',
      });
      otherButton.focus();
      expect(otherButton).toHaveFocus();

      // Open the menu with a mouse click. Focus moves to the MenuItem.
      // `hidden: true` because jsdom has no layout, so floating-ui sets the
      // menu to `visibility: hidden`.
      const trigger = screen.getByRole('button', {
        name: 'Additional actions',
      });
      await userEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('menuitem', { hidden: true })).toHaveFocus();

      // Close the menu with Tab. Focus should advance past the trigger.
      await userEvent.tab();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    it('supports ellipsis in ComboButton by checking the className', async () => {
      render(
        <ComboButton label="Primary action super long text to enable ellipsis">
          <MenuItem label="Submenu">
            <MenuItem label="Action" />
          </MenuItem>
        </ComboButton>
      );

      expect(
        screen.getByTitle('Primary action super long text to enable ellipsis')
          .parentElement
      ).toHaveClass(`${prefix}--combo-button__primary-action`);
    });
  });
});
