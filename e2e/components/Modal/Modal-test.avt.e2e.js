/**
 * Copyright IBM Corp. 2016, 2023
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const { expect, test } = require('@playwright/test');
const { visitStory } = require('../../test-utils/storybook');

test.describe('@avt Modal', () => {
  test('@avt-default-state', async ({ page }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--default',
      globals: {
        theme: 'white',
      },
    });
    await expect(page).toHaveNoACViolations('Modal');
  });

  // FIXME: Modal's sentinel focus trap drops the wrap when focus moves twice
  // before its setTimeout fires (two quick Tab presses), leaving focus on a
  // "Focus sentinel". Playwright >= 1.5x sends keys fast enough to hit this.
  // Re-enable once Modal's handleBlur no longer cancels the newer wrap.
  test.fixme('@avt-keyboard-nav default state', async ({ page }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--with-state-manager',
      globals: {
        theme: 'white',
      },
    });

    const button = page.getByRole('button', { name: 'Launch modal' });

    // Open the modal via keyboard navigation
    await button.press('Enter');

    // The first interactive item in the modal should be focused once the modal is open
    await expect(
      page.getByRole('textbox', { name: 'Domain name' })
    ).toBeFocused();

    // Instead of testing the entirety of what's inside the modal, we'll skip to the cancel button
    await page.getByRole('button', { name: 'Cancel' }).focus();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Add' })).toBeFocused();

    // At the end of the modal, focus should wrap up to the close button in the top right
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'close' })).toBeFocused();

    // The first interactive item in the modal should be focused again after the close button in the top right
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('textbox', { name: 'Domain name' })
    ).toBeFocused();

    // Moving back one tab stop we should be on the close button again
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'close' })).toBeFocused();
    // Press the close button on Enter or Space
    await page.keyboard.press('Enter');

    // The modal should no longer be open/visible
    await expect(page.getByRole('dialog')).toBeHidden();
    // Focus moves to the button that opened the Modal
    await expect(button).toBeFocused();
  });

  test('@avt-keyboard-nav danger modal', async ({ page }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--danger-modal',
      globals: {
        theme: 'white',
      },
    });

    // Danger modals should always have the non-destructive action focused first
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
  });

  test('@avt-keyboard-nav default state, no interactive elements in body', async ({
    page,
  }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--full-width',
      globals: {
        theme: 'white',
      },
    });

    // Non-danger modals with no interactive elements in the body should have the primary button focused by default
    await expect(page.getByRole('button', { name: 'Add' })).toBeFocused();
  });

  test('@avt-keyboard-nav passive modal', async ({ page }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--passive-modal',
      globals: {
        theme: 'white',
      },
    });

    // Passive modals should focus the close button by default
    await expect(page.getByRole('button', { name: 'close' })).toBeFocused();

    // Passive modals without any interactive elements should lock focus to the close button
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'close' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'close' })).toBeFocused();
  });

  test('@avt Escape closes the modal from a collapsed ComboBox', async ({
    page,
  }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--default',
    });

    const dialog = page.getByRole('dialog');
    const combobox = dialog.getByRole('combobox', { name: /^Permissions/ });

    await combobox.focus();
    await expect(combobox).toBeFocused();
    await expect(combobox).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
  });

  test('@avt Escape closes the ComboBox menu before closing the modal', async ({
    page,
  }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--default',
    });

    const dialog = page.getByRole('dialog');
    const combobox = dialog.getByRole('combobox', { name: /^Permissions/ });

    await combobox.fill('Edi');
    await expect(combobox).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');

    await expect(dialog).toBeVisible();
    await expect(combobox).toHaveAttribute('aria-expanded', 'false');
    await expect(combobox).toBeFocused();
    await expect(combobox).toHaveValue('Edi');

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: 'Launch modal' }).click();
    await expect(combobox).toHaveValue('Edi');
  });

  test('@avt Escape closes the Dropdown menu before closing the modal', async ({
    page,
  }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--default',
    });

    const dialog = page.getByRole('dialog');
    const dropdown = dialog.getByRole('combobox', { name: /^TLS/ });

    await dropdown.press('ArrowDown');
    await expect(dropdown).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await expect(dropdown).toHaveAttribute('aria-expanded', 'false');
    await expect(dropdown).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  for (const [component, label] of [
    ['MultiSelect', /^Permissions/],
    ['FilterableMultiSelect', /^Filterable permissions/],
  ]) {
    test(`@avt Escape closes the ${component} menu before closing the modal`, async ({
      page,
    }) => {
      await visitStory(page, {
        component: 'Modal',
        id: 'components-modal--with-multi-selects',
      });

      const dialog = page.getByRole('dialog');
      const combobox = dialog.getByRole('combobox', { name: label });
      const clearSelection = dialog.getByRole('button', {
        name: 'Clear selected item',
      });

      await combobox.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(
        dialog.getByRole('option', { selected: true })
      ).toBeVisible();
      await expect(combobox).toHaveAttribute('aria-expanded', 'true');

      await page.keyboard.press('Escape');
      await expect(dialog).toBeVisible();
      await expect(combobox).toHaveAttribute('aria-expanded', 'false');
      await expect(combobox).toBeFocused();
      await expect(clearSelection).toBeVisible();

      // The combobox handles Escape to clear selections. The clear button lets
      // the shared ListBox pass an unhandled Escape to the modal.
      await clearSelection.focus();
      await expect(clearSelection).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();

      await page.getByRole('button', { name: 'Launch modal' }).click();
      await expect(clearSelection).toBeVisible();
      await combobox.press('Escape');
      await expect(clearSelection).toBeHidden();
      await expect(dialog).toBeVisible();
    });
  }

  test('@avt-keyboard-nav should only scrollIntoView interactive elements if necessary', async ({
    page,
  }) => {
    await visitStory(page, {
      component: 'Modal',
      id: 'components-modal--with-scrolling-content',
      globals: {
        theme: 'white',
      },
    });

    const primaryInput = page.getByRole('textbox', { name: 'Domain name' });
    await expect(primaryInput).toBeFocused();

    const modalContent = page.locator('.cds--modal-content');
    await expect(modalContent).toHaveClass(/cds--modal-scroll-content/);

    const isScrollable = await modalContent.evaluate(
      (node) => node.scrollHeight > node.clientHeight
    );
    expect(isScrollable).toBe(true);

    const initialScrollTop = await modalContent.evaluate(
      (node) => node.scrollTop
    );

    await page.keyboard.press('Tab');
    await expect(page.getByRole('combobox', { name: 'Region' })).toBeFocused();

    // scrollIntoView should only run when needed, not on every tab stop.
    const scrollTopAfterFirstTab = await modalContent.evaluate(
      (node) => node.scrollTop
    );
    expect(scrollTopAfterFirstTab).toBe(initialScrollTop);

    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('combobox', {
        name: 'Permissions (Example of Floating UI)',
      })
    ).toBeFocused();

    const scrollTopAfterSecondTab = await modalContent.evaluate(
      (node) => node.scrollTop
    );
    expect(scrollTopAfterSecondTab).toBe(initialScrollTop);
  });
});
