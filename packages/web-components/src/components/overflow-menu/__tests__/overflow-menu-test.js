/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/overflow-menu/index.js';
import '@carbon/web-components/es/components/feature-flags/index.js';

import { expect, fixture, html } from '@open-wc/testing';
import { sendKeys, sendMouse } from '@web/test-runner-commands';

describe('cds-overflow-menu', () => {
  let originalBodyPosition;

  beforeEach(() => {
    originalBodyPosition = document.body.style.position;
    document.body.style.position = 'relative';
  });

  afterEach(() => {
    document.body.style.position = originalBodyPosition;
    document
      .querySelectorAll('body > cds-overflow-menu-body')
      .forEach((menuBody) => menuBody.remove());
  });

  const basicOverflowMenu = html`<cds-overflow-menu>
    <span slot="tooltip-content">Options</span>
    <cds-overflow-menu-body>
      <cds-overflow-menu-item>Filter A</cds-overflow-menu-item>
      <cds-overflow-menu-item>Filter B</cds-overflow-menu-item>
    </cds-overflow-menu-body>
  </cds-overflow-menu>`;

  const emulateFocusPseudoClass = (el, isFocused) => {
    const triggerButton = el.shadowRoot.querySelector('button');
    const matches = triggerButton.matches.bind(triggerButton);
    triggerButton.matches = (selector) =>
      selector === ':focus' ? isFocused : matches(selector);
    return () => {
      triggerButton.matches = matches;
    };
  };

  const emulateMissingFocusPseudoClass = (el) =>
    emulateFocusPseudoClass(el, false);

  const emulateNativeFocusPseudoClass = (el) =>
    emulateFocusPseudoClass(el, true);

  it('should render', async () => {
    const el = await fixture(basicOverflowMenu);
    expect(el);
  });

  it('should use the native programmatic focus state when available', async () => {
    const el = await fixture(basicOverflowMenu);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    const triggerButton = el.shadowRoot.querySelector('button');
    tooltip.keyboardOnly = true;
    const restoreMatches = emulateNativeFocusPseudoClass(el);

    try {
      el.focus();

      expect(document.activeElement).to.equal(el);
      expect(el.shadowRoot?.activeElement).to.equal(triggerButton);
      expect(el).not.to.have.attribute('data-programmatic-focus');
      expect(tooltip).not.to.have.attribute('data-programmatic-focus');
    } finally {
      restoreMatches();
      el.shadowRoot.querySelector('button').blur();
    }
  });

  it('should remove programmatic focus styling on outside pointerdown', async () => {
    const el = await fixture(basicOverflowMenu);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    tooltip.keyboardOnly = true;

    const restoreMatches = emulateMissingFocusPseudoClass(el);

    try {
      el.focus();
      expect(el).to.have.attribute('data-programmatic-focus');
      expect(tooltip).to.have.attribute('data-programmatic-focus');

      document.body.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, composed: true })
      );

      expect(el).not.to.have.attribute('data-programmatic-focus');
      expect(tooltip).not.to.have.attribute('data-programmatic-focus');
    } finally {
      restoreMatches();
      el.shadowRoot.querySelector('button').blur();
    }
  });

  it('should remove programmatic focus styling when focus moves outside', async () => {
    const el = await fixture(basicOverflowMenu);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    tooltip.keyboardOnly = true;

    const restoreMatches = emulateMissingFocusPseudoClass(el);

    try {
      el.focus();
      expect(el).to.have.attribute('data-programmatic-focus');
      expect(tooltip).to.have.attribute('data-programmatic-focus');

      document.body.dispatchEvent(
        new FocusEvent('focusin', { bubbles: true, composed: true })
      );

      expect(el).not.to.have.attribute('data-programmatic-focus');
      expect(tooltip).not.to.have.attribute('data-programmatic-focus');
    } finally {
      restoreMatches();
      el.shadowRoot.querySelector('button').blur();
    }
  });

  it('should open the tooltip when the native focus event is missing', async () => {
    const el = await fixture(html`
      <cds-overflow-menu enter-delay-ms="0">
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item>Filter A</cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    const restoreMatches = emulateMissingFocusPseudoClass(el);

    try {
      el.focus();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tooltip.updateComplete;

      expect(tooltip.open).to.be.true;
    } finally {
      restoreMatches();
      el.shadowRoot.querySelector('button').blur();
    }
  });

  it('should cancel a queued tooltip open when focus leaves early', async () => {
    const el = await fixture(html`
      <cds-overflow-menu enter-delay-ms="10">
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item>Filter A</cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    const restoreMatches = emulateMissingFocusPseudoClass(el);

    try {
      el.focus();
      document.body.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, composed: true })
      );

      await new Promise((resolve) => setTimeout(resolve, 20));
      await tooltip.updateComplete;

      expect(tooltip.open).to.be.false;
    } finally {
      restoreMatches();
      el.shadowRoot.querySelector('button').blur();
    }
  });

  it('should not style programmatic focus when disabled', async () => {
    const el = await fixture(html`
      <cds-overflow-menu disabled>
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item>Filter A</cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);
    const tooltip = el.shadowRoot.querySelector('cds-tooltip');
    tooltip.keyboardOnly = true;

    el.focus();

    expect(el).not.to.have.attribute('data-programmatic-focus');
    expect(tooltip).not.to.have.attribute('data-programmatic-focus');
  });

  describe('supports size', () => {
    const sizes = ['xs', 'sm', 'md', 'lg'];

    sizes.forEach((size) => {
      it(`size="${size}"`, async () => {
        const el = await fixture(html`
          <cds-overflow-menu size=${size}>
            <span slot="tooltip-content">Options</span>
            <cds-overflow-menu-body>
              <cds-overflow-menu-item>Filter A</cds-overflow-menu-item>
              <cds-overflow-menu-item>Filter B</cds-overflow-menu-item>
            </cds-overflow-menu-body>
          </cds-overflow-menu>
        `);

        expect(el).to.have.attribute('size', size);

        const button = el.shadowRoot?.querySelector('button');

        expect(button).to.have.class(`cds--overflow-menu--${size}`); // TODO: V12 - Remove this check
        expect(button).to.have.class(`cds--layout--size-${size}`);
      });
    });
  });

  it('should handle Escape key to close menu', async () => {
    const el = await fixture(basicOverflowMenu);
    const menuBody = el.querySelector('cds-overflow-menu-body');

    menuBody.open = true;

    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    menuBody.dispatchEvent(event);

    expect(menuBody.open).to.be.false;
  });

  it('should keep menu open when non-closing keys are pressed on a menu item', async () => {
    const el = await fixture(basicOverflowMenu);
    const menuBody = el.querySelector('cds-overflow-menu-body');
    const menuItem = menuBody.querySelector('cds-overflow-menu-item');

    el.open = true;
    menuBody.open = true;
    await el.updateComplete;
    await menuBody.updateComplete;
    menuItem.shadowRoot.querySelector('button').focus();

    ['Home', 'End', 'ArrowLeft', 'ArrowRight'].forEach((key) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        composed: true,
        cancelable: true,
      });

      menuItem.shadowRoot.querySelector('button').dispatchEvent(event);

      expect(event.defaultPrevented).to.be.true;
      expect(el.open).to.be.true;
      expect(menuBody.open).to.be.true;
    });
  });

  it('should keep menu open for non-closing keys when slotted menu item content has focus', async () => {
    const el = await fixture(html`
      <cds-overflow-menu>
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item>
            <span tabindex="0">Filter A</span>
          </cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);
    const menuBody = el.querySelector('cds-overflow-menu-body');
    const slottedContent = menuBody.querySelector('[tabindex="0"]');

    el.open = true;
    menuBody.open = true;
    await el.updateComplete;
    await menuBody.updateComplete;
    slottedContent.focus();

    const event = new KeyboardEvent('keydown', {
      key: 'Home',
      bubbles: true,
      composed: true,
      cancelable: true,
    });

    menuBody.dispatchEvent(event);

    expect(event.defaultPrevented).to.be.true;
    expect(el.open).to.be.true;
    expect(menuBody.open).to.be.true;
  });

  it('should close menu for closing keys when the menu item has focus', async () => {
    const el = await fixture(basicOverflowMenu);
    const menuBody = el.querySelector('cds-overflow-menu-body');
    const menuItem = menuBody.querySelector('cds-overflow-menu-item');

    el.open = true;
    menuBody.open = true;
    await el.updateComplete;
    await menuBody.updateComplete;
    menuItem.focus();

    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      composed: true,
      cancelable: true,
    });

    menuBody.dispatchEvent(event);

    expect(event.defaultPrevented).to.be.true;
    expect(el.open).to.be.false;
    expect(menuBody.open).to.be.false;
  });

  it('should close menu when a menu item is clicked', async () => {
    const el = await fixture(basicOverflowMenu);
    const menuBody = el.querySelector('cds-overflow-menu-body');

    el.open = true;
    await el.updateComplete;
    await menuBody.updateComplete;

    expect(el.open).to.be.true;
    expect(menuBody.open).to.be.true;

    const items = menuBody.querySelectorAll('cds-overflow-menu-item');

    items[0].click();

    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    await menuBody.updateComplete;

    expect(el.open).to.be.false;
    expect(menuBody.open).to.be.false;
  });

  it('should render icon slot in menu item', async () => {
    const el = await fixture(html`
      <cds-overflow-menu>
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item>
            Filter A
            <svg slot="icon" width="16" height="16" data-testid="icon">
              <rect width="16" height="16" />
            </svg>
          </cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);

    const menuItem = el.querySelector('cds-overflow-menu-item');
    const icon = menuItem.querySelector('[slot="icon"]');

    expect(icon).to.exist;
    expect(icon.getAttribute('slot')).to.equal('icon');
    expect(icon.getAttribute('data-testid')).to.equal('icon');
  });

  it('should render icon slot in menu item with href', async () => {
    const el = await fixture(html`
      <cds-overflow-menu>
        <span slot="tooltip-content">Options</span>
        <cds-overflow-menu-body>
          <cds-overflow-menu-item href="https://example.com">
            Filter A
            <svg slot="icon" width="16" height="16" data-testid="icon-link">
              <rect width="16" height="16" />
            </svg>
          </cds-overflow-menu-item>
        </cds-overflow-menu-body>
      </cds-overflow-menu>
    `);

    const menuItem = el.querySelector('cds-overflow-menu-item');
    const icon = menuItem.querySelector('[slot="icon"]');

    expect(icon).to.exist;
    expect(icon.getAttribute('slot')).to.equal('icon');
    expect(icon.getAttribute('data-testid')).to.equal('icon-link');
    expect(menuItem.href).to.equal('https://example.com');
  });

  describe('cds-overflow-menu-item', () => {
    it('should render danger description for button variant', async () => {
      const el = await fixture(html`
        <cds-overflow-menu-item danger danger-description="Delete action">
          Delete
        </cds-overflow-menu-item>
      `);

      await el.updateComplete;

      const dangerSpan = el.shadowRoot?.querySelector('#danger-description');
      expect(dangerSpan).to.exist;
      expect(dangerSpan).to.have.class('cds--visually-hidden');
      expect(dangerSpan?.textContent).to.equal('Delete action');
    });

    it('should render danger description for href variant', async () => {
      const el = await fixture(html`
        <cds-overflow-menu-item
          danger
          danger-description="Delete action"
          href="#delete">
          Delete
        </cds-overflow-menu-item>
      `);

      await el.updateComplete;

      const dangerSpan = el.shadowRoot?.querySelector('#danger-description');
      expect(dangerSpan).to.exist;
      expect(dangerSpan).to.have.class('cds--visually-hidden');
      expect(dangerSpan?.textContent).to.equal('Delete action');
    });

    it('should not render danger description when danger is false', async () => {
      const el = await fixture(html`
        <cds-overflow-menu-item>Normal action</cds-overflow-menu-item>
      `);

      await el.updateComplete;

      const dangerSpan = el.shadowRoot?.querySelector('#danger-description');
      expect(dangerSpan).to.not.exist;
    });

    it('should not render default danger description when none is provided', async () => {
      const el = await fixture(html`
        <cds-overflow-menu-item danger>Delete</cds-overflow-menu-item>
      `);

      await el.updateComplete;

      const dangerSpan = el.shadowRoot?.querySelector('#danger-description');
      expect(dangerSpan).to.not.exist;
    });
  });

  describe('enable-v12-overflowmenu', () => {
    it('should support align on the flagged path', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions" align="bottom">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      await el.updateComplete;

      const tooltip = el.shadowRoot?.querySelector('cds-tooltip');

      expect(el.align).to.equal('bottom');
      expect(tooltip).to.have.attribute('align', 'bottom');
    });

    it('should use the label prop for the trigger tooltip and menu label', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      await el.updateComplete;

      const button = el.shadowRoot?.querySelector('button');

      expect(button).to.have.attribute('aria-label', 'Actions');
    });

    it('should manage a cds-menu child when the feature flag is enabled', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
              <cds-menu-item-divider></cds-menu-item-divider>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      const menuNode = menu.shadowRoot?.querySelector('[role="menu"]');

      expect(menu).to.exist;
      expect(menu.open).to.be.true;
      expect(menuNode).to.have.attribute('aria-label', 'Actions');
      expect(el.shadowRoot?.querySelector('button')).to.have.attribute(
        'aria-controls',
        menu.id
      );
    });

    it('should propagate menu-alignment to the flagged cds-menu child', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions" menu-alignment="top-end">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      expect(el.menuAlignment).to.equal('top-end');
      expect(menu.menuAlignment).to.equal('top-end');
    });

    it('should accept all valid menu-alignment values', async () => {
      const validAlignments = [
        'bottom-start',
        'bottom-end',
        'top-start',
        'top-end',
      ];

      for (const alignment of validAlignments) {
        const featureFlag = await fixture(html`
          <feature-flags enable-v12-overflowmenu="true">
            <cds-overflow-menu label="Actions" menu-alignment="${alignment}">
              <cds-menu>
                <cds-menu-item label="Stop app"></cds-menu-item>
              </cds-menu>
            </cds-overflow-menu>
          </feature-flags>
        `);
        const el = featureFlag.querySelector('cds-overflow-menu');

        await el.updateComplete;

        expect(el.menuAlignment).to.equal(alignment);
      }
    });

    it('should not apply floating UI styles when dynamic floating styles are disabled', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      const menuSurface = menu.shadowRoot?.querySelector('.cds--menu');

      expect(menuSurface?.style.position).to.equal('');
      expect(menuSurface?.style.left).to.equal('');
      expect(menuSurface?.style.top).to.equal('');
    });

    ['ltr', 'rtl'].forEach((dir) => {
      it(`should align the menu with the inline start edge of the trigger in ${dir.toUpperCase()}`, async () => {
        const originalDir = document.dir;
        document.dir = dir;

        try {
          const featureFlag = await fixture(html`
            <feature-flags enable-v12-overflowmenu="true">
              <div style="padding-inline-start: 300px">
                <cds-overflow-menu label="Actions">
                  <cds-menu>
                    <cds-menu-item label="Stop app"></cds-menu-item>
                  </cds-menu>
                </cds-overflow-menu>
              </div>
            </feature-flags>
          `);
          const el = featureFlag.querySelector('cds-overflow-menu');

          el.open = true;
          await el.updateComplete;

          const menu = el.querySelector('cds-menu');
          await menu.updateComplete;

          const triggerRect = el.shadowRoot
            .querySelector('button')
            .getBoundingClientRect();
          const menuRect = menu.shadowRoot
            .querySelector('.cds--menu')
            .getBoundingClientRect();

          if (dir === 'rtl') {
            expect(menuRect.right).to.equal(triggerRect.right);
          } else {
            expect(menuRect.left).to.equal(triggerRect.left);
          }
          expect(menuRect.top).to.equal(triggerRect.bottom);
        } finally {
          document.dir = originalDir;
        }
      });
    });

    const renderNestedOverflowMenu = () =>
      fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions" size="md">
            <cds-menu>
              <cds-menu-item label="Level 1">
                <cds-menu-item-group slot="submenu">
                  <cds-menu-item label="Level 2"></cds-menu-item>
                </cds-menu-item-group>
              </cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);

    it('should render nested submenus with the overflow menu size', async () => {
      const featureFlag = await renderNestedOverflowMenu();
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      const level1 = menu.querySelector('cds-menu-item[label="Level 1"]');
      const level2 = menu.querySelector('cds-menu-item[label="Level 2"]');

      level1._openSubmenu();
      await level1.updateComplete;

      const submenu = level1.shadowRoot.querySelector('cds-menu');
      await submenu.updateComplete;

      expect(submenu.size).to.equal('md');
      expect(level2.getBoundingClientRect().height).to.equal(
        level1.getBoundingClientRect().height
      );
    });

    it('should update nested submenus when the overflow menu size changes', async () => {
      const featureFlag = await renderNestedOverflowMenu();
      const el = featureFlag.querySelector('cds-overflow-menu');
      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      el.size = 'xs';
      await el.updateComplete;
      await menu.updateComplete;

      const level1 = menu.querySelector('cds-menu-item[label="Level 1"]');
      await level1.updateComplete;

      expect(menu.size).to.equal('xs');
      expect(level1.shadowRoot.querySelector('cds-menu').size).to.equal('xs');
    });

    it('should apply floating UI styles when dynamic floating styles are enabled', async () => {
      const featureFlag = await fixture(html`
        <feature-flags
          enable-v12-overflowmenu="true"
          enable-v12-dynamic-floating-styles="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      const menuSurface = menu.shadowRoot?.querySelector('.cds--menu');

      expect(menuSurface?.style.position).to.equal('fixed');
      expect(menuSurface?.style.left).to.not.equal('');
      expect(menuSurface?.style.top).to.not.equal('');
    });

    it('should apply floating UI styles when autoalign is enabled', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions" autoalign>
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      const menuSurface = menu.shadowRoot?.querySelector('.cds--menu');

      expect(el.autoalign).to.be.true;
      expect(menuSurface?.style.position).to.equal('fixed');
      expect(menuSurface?.style.left).to.not.equal('');
      expect(menuSurface?.style.top).to.not.equal('');
    });

    it('should close the root menu when the managed menu emits a close event', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      menu.dispatchEvent(
        new CustomEvent('cds-menu-closed', {
          bubbles: true,
          composed: true,
          detail: {
            triggerEventType: 'click',
          },
        })
      );

      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
      await el.updateComplete;
      await menu.updateComplete;

      expect(el.open).to.be.false;
      expect(menu.open).to.be.false;
    });

    it('should focus the first enabled menu item when opened from the trigger', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');
      const triggerButton = el.shadowRoot?.querySelector('button');

      triggerButton?.click();
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      const firstItem = menu.querySelector('cds-menu-item');
      expect(document.activeElement).to.equal(firstItem);
    });

    it('should focus selectable composition when it is the first active item', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item-selectable
                label="Stop app"></cds-menu-item-selectable>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');
      const triggerButton = el.shadowRoot?.querySelector('button');

      triggerButton?.click();
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      const firstSelectable = menu.querySelector('cds-menu-item-selectable');
      const selectableInnerItem =
        firstSelectable?.shadowRoot?.querySelector('cds-menu-item');

      expect(document.activeElement).to.equal(firstSelectable);
      expect(firstSelectable?.shadowRoot?.activeElement).to.equal(
        selectableInnerItem
      );
    });

    it('should close when opened from the trigger and the menu emits focusout close', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');
      const triggerButton = el.shadowRoot?.querySelector('button');

      triggerButton?.click();
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });

      expect(el.open).to.be.true;
      menu.dispatchEvent(
        new CustomEvent('cds-menu-closed', {
          bubbles: true,
          composed: true,
          detail: {
            triggerEventType: 'focusout',
          },
        })
      );

      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
      await el.updateComplete;
      await menu.updateComplete;

      expect(el.open).to.be.false;
      expect(menu.open).to.be.false;
    });

    it('should keep trigger tooltip closed when hovering a v12 menu item', async () => {
      const featureFlag = await fixture(html`
        <feature-flags enable-v12-overflowmenu="true">
          <cds-overflow-menu label="Actions">
            <cds-menu>
              <cds-menu-item label="Stop app"></cds-menu-item>
              <cds-menu-item label="Delete app" kind="danger"></cds-menu-item>
            </cds-menu>
          </cds-overflow-menu>
        </feature-flags>
      `);
      const el = featureFlag.querySelector('cds-overflow-menu');

      el.open = true;
      await el.updateComplete;

      const menu = el.querySelector('cds-menu');
      await menu.updateComplete;

      const menuItem = menu.querySelector('cds-menu-item[kind="danger"]');
      const tooltip = el.shadowRoot?.querySelector('cds-tooltip');

      menuItem?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));

      await new Promise((resolve) => {
        setTimeout(resolve, 125);
      });

      const tooltipContent = el.shadowRoot?.querySelector(
        'cds-tooltip-content'
      );
      expect(tooltip?.open).to.be.false;
      expect(tooltipContent?.hidden).to.be.true;
    });

    describe('dismissal', () => {
      const centerOf = (element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [Math.round(x + width / 2), Math.round(y + height / 2)];
      };

      const renderOpenMenu = async ({
        disabled = false,
        openWith = 'keyboard',
      } = {}) => {
        const featureFlag = await fixture(html`
          <feature-flags enable-v12-overflowmenu="true">
            <cds-overflow-menu label="Actions">
              <cds-menu>
                <cds-menu-item
                  label="Stop app"
                  ?disabled=${disabled}></cds-menu-item>
                <cds-menu-item
                  label="Delete app"
                  ?disabled=${disabled}></cds-menu-item>
              </cds-menu>
            </cds-overflow-menu>
            <button id="outside">Outside</button>
          </feature-flags>
        `);
        const el = featureFlag.querySelector('cds-overflow-menu');
        const menu = el.querySelector('cds-menu');
        const outside = featureFlag.querySelector('#outside');
        const triggerButton = el.shadowRoot?.querySelector('button');

        await el.updateComplete;
        await menu.updateComplete;

        if (openWith === 'mouse') {
          await new Promise((resolve) => {
            requestAnimationFrame(resolve);
          });
          await sendMouse({ type: 'click', position: centerOf(triggerButton) });
        } else {
          triggerButton.focus();
          await sendKeys({ press: 'Enter' });
        }
        await el.updateComplete;
        await menu.updateComplete;
        await new Promise((resolve) => {
          setTimeout(resolve, 0);
        });

        expect(el.open).to.be.true;
        expect(menu.open).to.be.true;

        return { featureFlag, el, menu, outside, triggerButton };
      };

      it('should close on Escape when focus is on the trigger', async () => {
        const { featureFlag, el, menu, triggerButton } = await renderOpenMenu({
          disabled: true,
        });
        let escapeReachedAncestor = false;
        featureFlag.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') {
            escapeReachedAncestor = true;
          }
        });

        expect(el.shadowRoot.activeElement).to.equal(triggerButton);
        await sendKeys({ press: 'Escape' });
        await el.updateComplete;
        await menu.updateComplete;

        expect(el.open).to.be.false;
        expect(menu.open).to.be.false;
        expect(escapeReachedAncestor).to.be.false;
      });

      it('should close when Tab moves focus outside the overflow menu', async () => {
        const { el, menu, outside } = await renderOpenMenu({ disabled: true });

        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        await menu.updateComplete;

        expect(document.activeElement).to.equal(outside);
        expect(el.open).to.be.false;
        expect(menu.open).to.be.false;
      });

      it('should close when clicking outside the overflow menu', async () => {
        const { el, menu, outside } = await renderOpenMenu({ disabled: true });

        await sendMouse({ type: 'click', position: centerOf(outside) });
        await el.updateComplete;
        await menu.updateComplete;

        expect(el.open).to.be.false;
        expect(menu.open).to.be.false;
      });

      describe('when opened with a mouse click', () => {
        it('should focus the trigger', async () => {
          const { el, triggerButton } = await renderOpenMenu({
            disabled: true,
            openWith: 'mouse',
          });

          expect(el.shadowRoot.activeElement).to.equal(triggerButton);
        });

        it('should close on Escape', async () => {
          const { el, menu } = await renderOpenMenu({
            disabled: true,
            openWith: 'mouse',
          });

          await sendKeys({ press: 'Escape' });
          await el.updateComplete;
          await menu.updateComplete;

          expect(el.open).to.be.false;
          expect(menu.open).to.be.false;
        });

        it('should close when Tab moves focus outside the overflow menu', async () => {
          const { el, menu, outside } = await renderOpenMenu({
            disabled: true,
            openWith: 'mouse',
          });

          await sendKeys({ press: 'Tab' });
          await el.updateComplete;
          await menu.updateComplete;

          expect(document.activeElement).to.equal(outside);
          expect(el.open).to.be.false;
          expect(menu.open).to.be.false;
        });

        it('should close when clicking outside the overflow menu', async () => {
          const { el, menu, outside } = await renderOpenMenu({
            disabled: true,
            openWith: 'mouse',
          });

          await sendMouse({ type: 'click', position: centerOf(outside) });
          await el.updateComplete;
          await menu.updateComplete;

          expect(el.open).to.be.false;
          expect(menu.open).to.be.false;
        });

        it('should close when the trigger is clicked again', async () => {
          const { el, menu, triggerButton } = await renderOpenMenu({
            disabled: true,
            openWith: 'mouse',
          });

          await sendMouse({ type: 'click', position: centerOf(triggerButton) });
          await el.updateComplete;
          await menu.updateComplete;

          expect(el.open).to.be.false;
          expect(menu.open).to.be.false;
        });
      });

      it('should close the open menu when switching directly to another overflow menu', async () => {
        const featureFlag = await fixture(html`
          <feature-flags enable-v12-overflowmenu="true">
            <div style="display: flex; gap: 8rem;">
              ${['A', 'B'].map(
                (name) => html`
                  <cds-overflow-menu label=${`Actions ${name}`}>
                    <cds-menu>
                      <cds-menu-item label="Stop app" disabled></cds-menu-item>
                      <cds-menu-item
                        label="Delete app"
                        disabled></cds-menu-item>
                    </cds-menu>
                  </cds-overflow-menu>
                `
              )}
            </div>
          </feature-flags>
        `);
        const [elA, elB] = featureFlag.querySelectorAll('cds-overflow-menu');
        const triggerA = elA.shadowRoot?.querySelector('button');
        const triggerB = elB.shadowRoot?.querySelector('button');

        await elA.updateComplete;
        await elB.updateComplete;
        await new Promise((resolve) => {
          requestAnimationFrame(resolve);
        });

        // Use real pointer input. Calling `button.click()` skips the
        // `mousedown` step that focuses the trigger.
        await sendMouse({ type: 'click', position: centerOf(triggerA) });
        await elA.updateComplete;
        expect(elA.open).to.be.true;

        await sendMouse({ type: 'click', position: centerOf(triggerB) });
        await elA.updateComplete;
        await elB.updateComplete;

        expect(elA.open).to.be.false;
        expect(elB.open).to.be.true;

        await sendKeys({ press: 'Escape' });
        await elB.updateComplete;

        expect(elB.open).to.be.false;
        expect(elB.shadowRoot.activeElement).to.equal(triggerB);
      });

      it('should keep the menu open when focus moves from the trigger to a menu item', async () => {
        const { el, menu } = await renderOpenMenu();
        const menuItem = menu.querySelector('cds-menu-item');

        menuItem.focus();
        await el.updateComplete;
        await menu.updateComplete;

        expect(el.open).to.be.true;
        expect(menu.open).to.be.true;
      });
    });
  });
});
