/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/menu/index.js';
import CaretRight16 from '@carbon/icons/es/caret--right/16.js';
import { expect, fixture, html } from '@open-wc/testing';

describe('cds-menu-item', () => {
  it('should render with default properties', async () => {
    const el = await fixture(html`<cds-menu-item></cds-menu-item>`);
    expect(el).to.exist;
  });

  it('should render with a label', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item"></cds-menu-item>`
    );
    const labelElement = el.shadowRoot.querySelector('.cds--menu-item__label');
    expect(labelElement.textContent).to.equal('Test Item');
  });

  it('should render with a shortcut', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" shortcut="Ctrl+S"></cds-menu-item>`
    );
    const shortcutElement = el.shadowRoot.querySelector(
      '.cds--menu-item__shortcut'
    );
    expect(shortcutElement.textContent.trim()).to.equal('Ctrl+S');
  });

  it('should be disabled when disabled attribute is set', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" disabled></cds-menu-item>`
    );
    await el.updateComplete;
    expect(el).to.have.attribute('aria-disabled', 'true');
    expect(el).to.have.attribute('tabindex', '-1');
  });

  it('should apply danger kind class when kind is set to danger', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" kind="danger"></cds-menu-item>`
    );
    await el.updateComplete;
    expect(el).to.have.class('cds--menu-item--danger');
  });

  it('should keep danger kind class when disabled changes', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" kind="danger"></cds-menu-item>`
    );
    await el.updateComplete;
    expect(el.classList.contains('cds--menu-item--danger')).to.be.true;

    el.disabled = true;
    await el.updateComplete;
    expect(el.classList.contains('cds--menu-item--danger')).to.be.true;

    el.disabled = false;
    await el.updateComplete;
    expect(el.classList.contains('cds--menu-item--danger')).to.be.true;
  });

  it('should remove danger kind class when kind changes from danger to default', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" kind="danger"></cds-menu-item>`
    );
    await el.updateComplete;
    expect(el.classList.contains('cds--menu-item--danger')).to.be.true;

    el.kind = 'default';
    await el.updateComplete;
    expect(el.classList.contains('cds--menu-item--danger')).to.be.false;
  });

  it('should update aria-disabled and tabindex when disabled changes while menu is open', async () => {
    const menu = await fixture(html`
      <cds-menu open>
        <cds-menu-item label="Test Item"></cds-menu-item>
      </cds-menu>
    `);
    await menu.updateComplete;

    const el = menu.querySelector('cds-menu-item');
    expect(el).to.not.have.attribute('aria-disabled');
    expect(el).to.have.attribute('tabindex', '0');

    el.disabled = true;
    await el.updateComplete;
    expect(el).to.have.attribute('aria-disabled', 'true');
    expect(el).to.have.attribute('tabindex', '-1');

    el.disabled = false;
    await el.updateComplete;
    expect(el).to.not.have.attribute('aria-disabled');
    expect(el).to.have.attribute('tabindex', '0');
  });

  it('should not render default danger description when none is provided', async () => {
    const el = await fixture(
      html`<cds-menu-item label="Test Item" kind="danger"></cds-menu-item>`
    );
    await el.updateComplete;

    const dangerSpan = el.shadowRoot.querySelector('#danger-description');
    expect(dangerSpan).to.not.exist;
  });

  it('should render provided danger description', async () => {
    const el = await fixture(html`
      <cds-menu-item
        label="Test Item"
        kind="danger"
        danger-description="gefahr"></cds-menu-item>
    `);
    await el.updateComplete;

    const dangerSpan = el.shadowRoot.querySelector('#danger-description');
    expect(dangerSpan).to.exist;
    expect(dangerSpan.textContent).to.equal('gefahr');
  });

  describe('firstUpdated', () => {
    it('should detect submenu', async () => {
      const el = await fixture(html`
        <cds-menu-item label="Parent Item">
          <cds-menu-item slot="submenu" label="Child Item"></cds-menu-item>
        </cds-menu-item>
      `);
      await el.updateComplete;
      expect(el.hasSubmenu).to.be.true;
      expect(el).to.have.attribute('aria-haspopup', 'true');
      expect(el).to.have.attribute('aria-expanded', 'true');
    });

    it('should detect RTL direction', async () => {
      // Save original document direction
      const originalDir = document.dir;

      // Set document direction to RTL
      document.dir = 'rtl';

      const el = await fixture(
        html`<cds-menu-item label="RTL Item"></cds-menu-item>`
      );
      await el.updateComplete;

      expect(el.isRtl).to.be.true;

      // Restore original document direction
      document.dir = originalDir;
    });

    it('should set role to menuitem by default', async () => {
      const el = await fixture(
        html`<cds-menu-item label="Test Item"></cds-menu-item>`
      );
      await el.updateComplete;
      expect(el).to.have.attribute('role', 'menuitem');
    });
  });

  describe('event handling', () => {
    it('should handle click events', async () => {
      const el = await fixture(
        html`<cds-menu-item label="Test Item"></cds-menu-item>`
      );

      // Create a mock for _handleClick
      const originalHandleClick = el._handleClick;
      let handleClickCalled = false;

      el._handleClick = function (event) {
        handleClickCalled = true;
        originalHandleClick.call(this, event);
      };

      el.click();

      expect(handleClickCalled).to.be.true;

      // Restore original method
      el._handleClick = originalHandleClick;
    });

    it('should open submenu on mouseenter after delay', async () => {
      const el = await fixture(html`
        <cds-menu-item label="Parent Item">
          <cds-menu-item slot="submenu" label="Child Item"></cds-menu-item>
        </cds-menu-item>
      `);
      await el.updateComplete;

      // Create a mock for _openSubmenu
      const originalOpenSubmenu = el._openSubmenu;
      let openSubmenuCalled = false;

      el._openSubmenu = function () {
        openSubmenuCalled = true;
        originalOpenSubmenu.call(this);
      };

      // Trigger mouseenter
      el.dispatchEvent(new MouseEvent('mouseenter'));

      // Fast-forward time to trigger the timeout
      await new Promise((resolve) =>
        setTimeout(resolve, el.hoverIntentDelay + 10)
      );

      expect(openSubmenuCalled).to.be.true;

      // Restore original method
      el._openSubmenu = originalOpenSubmenu;
    });

    it('should handle keydown events for submenu navigation', async () => {
      const el = await fixture(html`
        <cds-menu-item label="Parent Item">
          <cds-menu-item slot="submenu" label="Child Item"></cds-menu-item>
        </cds-menu-item>
      `);
      await el.updateComplete;

      // Create a mock for _openSubmenu
      const originalOpenSubmenu = el._openSubmenu;
      let openSubmenuCalled = false;

      el._openSubmenu = function () {
        openSubmenuCalled = true;
        originalOpenSubmenu.call(this);
      };

      // Trigger ArrowRight keydown
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

      expect(openSubmenuCalled).to.be.true;

      // Restore original method
      el._openSubmenu = originalOpenSubmenu;
    });

    it('should handle Enter key to trigger click', async () => {
      const el = await fixture(
        html`<cds-menu-item label="Test Item"></cds-menu-item>`
      );

      // Create a mock for _handleClick
      const originalHandleClick = el._handleClick;
      let handleClickCalled = false;

      el._handleClick = function (event) {
        handleClickCalled = true;
        originalHandleClick.call(this, event);
      };

      // Trigger Enter keydown
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

      expect(handleClickCalled).to.be.true;

      // Restore original method
      el._handleClick = originalHandleClick;
    });

    it('should dispatch a close request when activated without a submenu', async () => {
      const el = await fixture(
        html`<cds-menu-item label="Test Item"></cds-menu-item>`
      );

      const events = [];
      el.addEventListener('cds-menu-close-root-request', (event) => {
        events.push(event);
      });

      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      expect(events.length).to.equal(1);
      expect(events[0].detail.triggerEvent).to.be.instanceOf(MouseEvent);
    });
  });

  describe('submenu positioning', () => {
    it('should calculate correct boundaries for submenu in LTR mode', async () => {
      const el = await fixture(html`
        <cds-menu-item label="Parent Item">
          <cds-menu-item slot="submenu" label="Child Item"></cds-menu-item>
        </cds-menu-item>
      `);
      await el.updateComplete;

      // Mock getBoundingClientRect
      el.getBoundingClientRect = () => ({
        x: 100,
        y: 200,
        width: 150,
        height: 40,
      });

      el._openSubmenu();

      expect(el.boundaries.x).to.deep.equal([100, 250]);
      expect(el.boundaries.y).to.deep.equal([200, 240]);
    });

    it('should report physical boundaries for submenu in RTL mode', async () => {
      // Save original document direction
      const originalDir = document.dir;

      // Set document direction to RTL
      document.dir = 'rtl';

      const el = await fixture(html`
        <cds-menu-item label="Parent Item">
          <cds-menu-item slot="submenu" label="Child Item"></cds-menu-item>
        </cds-menu-item>
      `);
      await el.updateComplete;

      // Mock getBoundingClientRect
      el.getBoundingClientRect = () => ({
        x: 100,
        y: 200,
        width: 150,
        height: 40,
      });

      el._openSubmenu();

      // Boundaries stay in viewport coordinates regardless of direction.
      // `cds-menu` converts them to inline-relative values.
      expect(el.boundaries.x).to.deep.equal([100, 250]);
      expect(el.boundaries.y).to.deep.equal([200, 240]);

      // Restore original document direction
      document.dir = originalDir;
    });
  });

  describe('submenu indicator', () => {
    let originalDir;

    beforeEach(() => {
      originalDir = document.dir;
    });

    afterEach(() => {
      document.dir = originalDir;
    });

    const renderNested = () =>
      fixture(html`
        <cds-menu-item label="Level 1">
          <cds-menu-item-group slot="submenu">
            <cds-menu-item label="Level 2">
              <cds-menu-item slot="submenu" label="Level 3"></cds-menu-item>
            </cds-menu-item>
          </cds-menu-item-group>
        </cds-menu-item>
      `);

    const getIndicators = (el) =>
      [el, el.querySelector('cds-menu-item[label="Level 2"]')].map((item) =>
        item.shadowRoot.querySelector('.cds--menu-item__shortcut svg')
      );

    const pointsRight = (svg) => {
      const d = svg.querySelector('path').getAttribute('d');
      const isMirrored =
        new DOMMatrix(getComputedStyle(svg).transform).a === -1;
      return (d === CaretRight16.content[0].attrs.d) !== isMirrored;
    };

    it('should point towards the inline end in LTR', async () => {
      document.dir = 'ltr';
      const el = await renderNested();
      await el.updateComplete;

      getIndicators(el).forEach((svg) => {
        expect(pointsRight(svg)).to.be.true;
      });
    });

    it('should point towards the inline end in RTL', async () => {
      document.dir = 'rtl';
      const el = await renderNested();
      await el.updateComplete;

      getIndicators(el).forEach((svg) => {
        expect(pointsRight(svg)).to.be.false;
      });
    });

    it('should follow direction changes after the first render', async () => {
      document.dir = 'ltr';
      const el = await renderNested();
      await el.updateComplete;

      document.dir = 'rtl';
      getIndicators(el).forEach((svg) => {
        expect(pointsRight(svg)).to.be.false;
      });

      document.dir = 'ltr';
      getIndicators(el).forEach((svg) => {
        expect(pointsRight(svg)).to.be.true;
      });
    });
  });
});
