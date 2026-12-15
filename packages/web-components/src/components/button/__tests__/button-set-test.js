/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/button/index.js';
import '@carbon/web-components/es/components/feature-flags/index.js';
import { aTimeout, expect, fixture, html, waitUntil } from '@open-wc/testing';

const GAP = 16;

/**
 * Renders a set of two buttons with fixed widths, inside a container of a
 * given width, with `enable-v12-release` on or off. The buttons have an
 * explicit width, so the sum of their natural widths is known.
 *
 * The v12 styles are chosen when the Sass is compiled, and the test build is
 * compiled without them, so the one layout property the measurement depends on,
 * the gap, is applied here the way the v12 styles apply it.
 */
const renderSet = async ({
  containerWidth = 400,
  flag = true,
  attributes = '',
  buttonWidth = 100,
} = {}) => {
  const wrapper = await fixture(html`
    <feature-flags enable-v12-release="${flag ? 'true' : 'false'}">
      <div style="inline-size: ${containerWidth}px">
        <cds-button-set>
          <cds-button style="flex: none; inline-size: ${buttonWidth}px"
            >Cancel</cds-button
          >
          <cds-button style="flex: none; inline-size: ${buttonWidth}px"
            >Save</cds-button
          >
        </cds-button-set>
      </div>
    </feature-flags>
  `);
  const container = wrapper.querySelector('div');
  const set = wrapper.querySelector('cds-button-set');
  if (attributes) {
    attributes.split(' ').forEach((attribute) => {
      const [name, value] = attribute.split('=');
      set.setAttribute(name, value ?? '');
    });
  }
  await set.updateComplete;
  if (flag) {
    set.shadowRoot.querySelector('slot').style.gap = `${GAP}px`;
    // The gap changed after the first measurement, so the buttons' own width
    // observers do not fire. A slot change measures again, as a real change of
    // buttons would.
    const button = document.createElement('cds-button');
    button.style.display = 'none';
    set.appendChild(button);
    set.removeChild(button);
  }
  // Let the observers deliver their first callback and the set re-render.
  await aTimeout(50);
  await set.updateComplete;
  return { wrapper, container, set };
};

const slotOf = (set) => set.shadowRoot.querySelector('slot');

const isStacked = (set) =>
  slotOf(set).classList.contains('cds--btn-set--stacked');

describe('cds-button-set', () => {
  describe('with enable-v12-release', () => {
    it('should stay horizontal when the natural widths fit', async () => {
      // 100 + 100 + one 16px gap = 216, which fits in 400
      const { set } = await renderSet({ containerWidth: 400 });
      expect(isStacked(set)).to.be.false;
      expect(set.hasAttribute('data-auto-stacked')).to.be.false;
    });

    it('should stack when the natural widths do not fit', async () => {
      const { set } = await renderSet({ containerWidth: 200 });
      expect(isStacked(set)).to.be.true;
      expect(set.hasAttribute('data-auto-stacked')).to.be.true;
    });

    it('should stay horizontal when the buttons exactly fit', async () => {
      const { set } = await renderSet({ containerWidth: 100 + 100 + GAP });
      expect(isStacked(set)).to.be.false;
    });

    it('should stack when the container becomes narrower', async () => {
      const { set, container } = await renderSet({ containerWidth: 400 });
      expect(isStacked(set)).to.be.false;

      container.style.inlineSize = '200px';
      await waitUntil(() => isStacked(set), 'the set should stack');
      expect(isStacked(set)).to.be.true;
    });

    it('should return to horizontal when the container becomes wider', async () => {
      const { set, container } = await renderSet({ containerWidth: 200 });
      expect(isStacked(set)).to.be.true;

      container.style.inlineSize = '400px';
      await waitUntil(() => !isStacked(set), 'the set should be horizontal');
      expect(isStacked(set)).to.be.false;
    });

    it('should re-measure when a button changes width', async () => {
      const { set } = await renderSet({ containerWidth: 300 });
      expect(isStacked(set)).to.be.false;

      // 100 + 250 + 16 = 366, more than 300
      set.querySelectorAll('cds-button')[1].style.inlineSize = '250px';
      await waitUntil(() => isStacked(set), 'the set should stack');
      expect(isStacked(set)).to.be.true;
    });

    it('should re-measure when a button is added', async () => {
      const { set } = await renderSet({ containerWidth: 300 });
      expect(isStacked(set)).to.be.false;

      const button = document.createElement('cds-button');
      button.style.inlineSize = '100px';
      button.textContent = 'Extra';
      set.appendChild(button);

      // 100 + 100 + 100 + two 16px gaps = 332, more than 300
      await waitUntil(() => isStacked(set), 'the set should stack');
      expect(isStacked(set)).to.be.true;
    });

    it('should let `stacked=false` win over a narrow container', async () => {
      const { set } = await renderSet({ containerWidth: 100 });
      set.stacked = false;
      await set.updateComplete;
      await aTimeout(50);
      expect(isStacked(set)).to.be.false;
      expect(set.hasAttribute('data-auto-stacked')).to.be.false;
    });

    it('should let `stacked` win over a wide container', async () => {
      const { set } = await renderSet({ containerWidth: 1000 });
      set.stacked = true;
      await set.updateComplete;
      expect(isStacked(set)).to.be.true;
      expect(set).to.have.attribute('stacked');
    });

    it('should return to automatic layout when `stacked` is unset', async () => {
      const { set } = await renderSet({ containerWidth: 200 });
      set.stacked = false;
      await set.updateComplete;
      expect(isStacked(set)).to.be.false;

      set.stacked = undefined;
      await waitUntil(() => isStacked(set), 'the set should stack again');
      expect(isStacked(set)).to.be.true;
    });

    it('should count the gap between the buttons', async () => {
      // 100 + 100 + one 16px gap = 216, so 215 does not fit
      const { set } = await renderSet({ containerWidth: 100 + 100 + GAP - 1 });
      expect(isStacked(set)).to.be.true;
    });

    it('should disconnect when removed and measure again when added back', async () => {
      const { set, container } = await renderSet({ containerWidth: 400 });
      container.removeChild(set);
      container.style.inlineSize = '200px';
      container.appendChild(set);
      await waitUntil(() => isStacked(set), 'the set should stack');
      expect(isStacked(set)).to.be.true;
    });
  });

  describe('without enable-v12-release', () => {
    it('should not stack on its own when the container is narrow', async () => {
      const { set } = await renderSet({ containerWidth: 100, flag: false });
      expect(isStacked(set)).to.be.false;
      expect(set.hasAttribute('data-auto-stacked')).to.be.false;
    });

    it('should still stack with the `stacked` attribute', async () => {
      const { set } = await renderSet({
        containerWidth: 1000,
        flag: false,
        attributes: 'stacked',
      });
      expect(isStacked(set)).to.be.true;
    });
  });
});
