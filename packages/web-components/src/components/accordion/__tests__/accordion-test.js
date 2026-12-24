/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html, triggerFocusFor } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import '@carbon/web-components/es/components/accordion/index.js';

const accordion = html`
  <cds-accordion>
    <cds-accordion-item title="Heading A">
      <p>Panel A</p>
    </cds-accordion-item>
    <cds-accordion-item title="Heading B">
      <p>Panel B</p>
    </cds-accordion-item>
    <cds-accordion-item title="Heading C">
      <p>Panel C</p>
    </cds-accordion-item>
  </cds-accordion>
`;

describe('cds-accordion', () => {
  it('should render', async () => {
    await fixture(accordion);
  });

  describe('automated verification testing', () => {
    it('should have no Axe violations', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;

      await expect(firstItem).to.be.accessible();

      // click to open
      await firstItem.click();

      // test when open
      await expect(firstItem).to.be.accessible();
    });
  });

  describe('basic keyboard accessibility testing', () => {
    it('should receive focus', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;

      await triggerFocusFor(firstItem);
      expect(document.activeElement).to.equal(firstItem);
    });

    it('should open with enter', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;

      await triggerFocusFor(firstItem);
      await sendKeys({ press: 'Enter' });

      expect(firstItem.hasAttribute('open')).to.be.true;
    });

    it('should open with spacebar', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;

      await triggerFocusFor(firstItem);
      await sendKeys({ press: 'Space' });

      expect(firstItem.hasAttribute('open')).to.be.true;
    });

    it('should not close an open item when Escape is pressed', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;

      await triggerFocusFor(firstItem);
      await sendKeys({ press: 'Enter' });
      expect(firstItem.hasAttribute('open')).to.be.true;

      await sendKeys({ press: 'Escape' });

      expect(firstItem.hasAttribute('open')).to.be.true;
    });
  });

  describe('Flush align', () => {
    it('should align to the left if prop isFlush is passed', async () => {
      const el = await fixture(
        html`<cds-accordion isFlush>
          <cds-accordion-item title="Heading A">
            <p>Panel A</p>
          </cds-accordion-item>
          <cds-accordion-item title="Heading B">
            <p>Panel B</p>
          </cds-accordion-item>
          <cds-accordion-item title="Heading C">
            <p>Panel C</p>
          </cds-accordion-item>
        </cds-accordion>`
      );

      expect(el.hasAttribute('isFlush')).to.be.true;
    });

    it('should not align to left if alignment="start"', async () => {
      const el = await fixture(
        html`<cds-accordion isFlush alignment="start">
          <cds-accordion-item title="Heading A" alignment="start">
            <p>Panel A</p>
          </cds-accordion-item>
          <cds-accordion-item title="Heading B" alignment="start">
            <p>Panel B</p>
          </cds-accordion-item>
          <cds-accordion-item title="Heading C" alignment="start">
            <p>Panel C</p>
          </cds-accordion-item>
        </cds-accordion>`
      );
      const firstItem = el.firstElementChild;

      expect(firstItem.hasAttribute('isFlush')).to.be.false;
    });
  });

  describe('Expand/Collapse All', () => {
    it('should expand and collapse All on click to button', async () => {
      const el = await fixture(accordion);
      const elItems = el.querySelectorAll('cds-accordion-item');
      const expandAllButton = document.createElement('cds-button');
      const collapseAllButton = document.createElement('cds-button');

      expandAllButton.addEventListener('click', () => {
        elItems.forEach((item) => {
          item.setAttribute('open', '');
        });
      });

      collapseAllButton.addEventListener('click', () => {
        elItems.forEach((item) => {
          item.removeAttribute('open');
        });
      });

      await expandAllButton.click();
      elItems.forEach((item) => {
        expect(item.hasAttribute('open')).to.be.true;
      });

      await collapseAllButton.click();
      elItems.forEach((item) => {
        expect(item.hasAttribute('open')).to.be.false;
      });
    });
  });

  describe('Toggle transition state', () => {
    it('should clear the transition state attributes when the transition ends', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;
      const heading = firstItem.shadowRoot.querySelector(
        '.cds--accordion__heading'
      );
      const wrapper = firstItem.shadowRoot.querySelector(
        '.cds--accordion__wrapper'
      );

      heading.click();
      expect(firstItem.hasAttribute('expanding')).to.be.true;

      wrapper.dispatchEvent(new Event('transitionend'));

      expect(firstItem.hasAttribute('expanding')).to.be.false;
      expect(firstItem.hasAttribute('collapsing')).to.be.false;
    });

    it('should not accumulate transition listeners across repeated toggles', async () => {
      const el = await fixture(accordion);
      const firstItem = el.firstElementChild;
      const heading = firstItem.shadowRoot.querySelector(
        '.cds--accordion__heading'
      );
      const wrapper = firstItem.shadowRoot.querySelector(
        '.cds--accordion__wrapper'
      );

      let active = 0;
      let maxActive = 0;
      const registered = new Set();
      const originalAddEventListener = wrapper.addEventListener.bind(wrapper);
      const originalRemoveEventListener =
        wrapper.removeEventListener.bind(wrapper);
      wrapper.addEventListener = (type, listener, options) => {
        if (type === 'transitionend') {
          registered.add(listener);
          active += 1;
          maxActive = Math.max(maxActive, active);
        }
        return originalAddEventListener(type, listener, options);
      };
      wrapper.removeEventListener = (type, listener, options) => {
        if (type === 'transitionend' && registered.has(listener)) {
          registered.delete(listener);
          active -= 1;
        }
        return originalRemoveEventListener(type, listener, options);
      };

      heading.click();
      heading.click();
      heading.click();

      // Each toggle removes the listener from the previous toggle before
      // adding its own, so only a single listener is ever registered.
      expect(maxActive).to.equal(1);
      expect(registered.size).to.equal(1);
    });

    it('should keep expanding and collapsing mutually exclusive on rapid retoggle', async () => {
      const el = await fixture(html`
        <cds-accordion>
          <cds-accordion-item title="Section 1">
            <p>Content</p>
          </cds-accordion-item>
        </cds-accordion>
      `);
      const item = el.querySelector('cds-accordion-item');
      const heading = item.shadowRoot.querySelector('button');

      heading.click();
      expect(item.hasAttribute('expanding')).to.be.true;
      expect(item.hasAttribute('collapsing')).to.be.false;

      heading.click();
      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.true;

      await item.updateComplete;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      expect(item.open).to.be.false;
      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.false;
    });

    it('should ignore child transitionend events until wrapper transition ends', async () => {
      const el = await fixture(html`
        <cds-accordion>
          <cds-accordion-item title="Section 1">
            <p>Content</p>
          </cds-accordion-item>
        </cds-accordion>
      `);
      const item = el.querySelector('cds-accordion-item');
      const heading = item.shadowRoot.querySelector('button');
      const wrapper = item.shadowRoot.querySelector('.cds--accordion__wrapper');
      const child = item.shadowRoot.querySelector('.cds--accordion__content');

      heading.click();
      expect(item.hasAttribute('expanding')).to.be.true;

      child.dispatchEvent(new Event('transitionend', { bubbles: true }));
      expect(item.hasAttribute('expanding')).to.be.true;

      wrapper.dispatchEvent(new Event('transitionend'));
      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.false;
    });

    it('should clear transition state on wrapper transitioncancel', async () => {
      const el = await fixture(html`
        <cds-accordion>
          <cds-accordion-item title="Section 1">
            <p>Content</p>
          </cds-accordion-item>
        </cds-accordion>
      `);
      const item = el.querySelector('cds-accordion-item');
      const heading = item.shadowRoot.querySelector('button');
      const wrapper = item.shadowRoot.querySelector('.cds--accordion__wrapper');
      const child = item.shadowRoot.querySelector('.cds--accordion__content');

      heading.click();
      expect(item.hasAttribute('expanding')).to.be.true;

      child.dispatchEvent(new Event('transitioncancel', { bubbles: true }));
      expect(item.hasAttribute('expanding')).to.be.true;

      wrapper.dispatchEvent(new Event('transitioncancel'));
      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.false;
    });

    it('should clear transition state when disconnected mid-transition', async () => {
      const el = await fixture(html`
        <cds-accordion>
          <cds-accordion-item title="Section 1">
            <p>Content</p>
          </cds-accordion-item>
        </cds-accordion>
      `);
      const item = el.querySelector('cds-accordion-item');
      const heading = item.shadowRoot.querySelector('button');

      heading.click();
      expect(item.hasAttribute('expanding')).to.be.true;

      item.remove();
      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.false;
    });

    it('should clear collapsing after a collapse cycle without synthetic transition events', async () => {
      const el = await fixture(html`
        <cds-accordion>
          <cds-accordion-item open title="Section 1">
            <p>Content</p>
          </cds-accordion-item>
        </cds-accordion>
      `);
      const item = el.querySelector('cds-accordion-item');
      const heading = item.shadowRoot.querySelector('button');
      await item.updateComplete;

      heading.click();
      expect(item.open).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.true;

      const deadline = Date.now() + 1500;
      while (item.hasAttribute('collapsing') && Date.now() < deadline) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }

      expect(item.hasAttribute('expanding')).to.be.false;
      expect(item.hasAttribute('collapsing')).to.be.false;
    });
  });

  // The 'ordered' feature has not yet been added to the web component.
  // See the React component for more information.
  xdescribe('Ordered List', () => {
    it('should be an ol if prop ordered is passed as true', () => {});
    it('should be a ul if prop ordered is passed as false', () => {});
  });
});
