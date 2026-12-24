/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/button/index.js';
import '@carbon/web-components/es/components/tile/index.js';
import { expect, fixture, html } from '@open-wc/testing';

const HOVER = 'data-carbon-hover';
const PRESS = 'data-carbon-press';

const pointer = (type, init = {}) =>
  new PointerEvent(type, {
    bubbles: true,
    composed: true,
    pointerType: 'mouse',
    clientX: 5,
    clientY: 5,
    ...init,
  });

// The pointer arrives from somewhere else, as it does in a browser. A surface
// that comes to rest under a pointer that never moved does not hover.
const arrive = (target, init = {}) => {
  document.body.dispatchEvent(
    pointer('pointermove', { clientX: 1, clientY: 1 })
  );
  target.dispatchEvent(pointer('pointerover', init));
};

// A press leaves a mark on the painted part. Releasing before the animation
// has run clears it, so the mark is read straight after the press.
const pressed = (surface) => {
  surface.dispatchEvent(pointer('pointerdown'));
  return surface.hasAttribute(PRESS);
};

describe('hover and press', () => {
  describe('cds-button', () => {
    it('attaches to the painted button once connected', async () => {
      const el = await fixture(html`<cds-button>Save</cds-button>`);
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#button');

      arrive(surface);
      expect(surface).to.have.attribute(HOVER);
      expect(pressed(surface)).to.equal(true);
    });

    it('cleans up when removed', async () => {
      const el = await fixture(html`<cds-button>Save</cds-button>`);
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#button');
      arrive(surface);
      expect(surface).to.have.attribute(HOVER);

      el.remove();
      expect(surface).not.to.have.attribute(HOVER);
      expect(surface.style.getPropertyValue('--cds-motion-hover-x')).to.equal(
        ''
      );
    });

    it('attaches nothing to a disabled button', async () => {
      const el = await fixture(html`<cds-button disabled>Save</cds-button>`);
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#button');

      arrive(surface);
      expect(surface).not.to.have.attribute(HOVER);
      expect(pressed(surface)).to.equal(false);
    });

    it('attaches once the button is enabled', async () => {
      const el = await fixture(html`<cds-button disabled>Save</cds-button>`);
      await el.updateComplete;
      el.disabled = false;
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#button');

      arrive(surface);
      expect(surface).to.have.attribute(HOVER);
    });

    it('follows the painted part when it is replaced', async () => {
      const el = await fixture(html`<cds-button>Go</cds-button>`);
      await el.updateComplete;
      const before = el.shadowRoot.querySelector('#button');

      el.href = '/somewhere';
      await el.updateComplete;
      const after = el.shadowRoot.querySelector('#button');

      expect(after).not.to.equal(before);
      expect(after.tagName).to.equal('A');
      arrive(after);
      expect(after).to.have.attribute(HOVER);
    });

    it('never hovers on touch', async () => {
      const el = await fixture(html`<cds-button>Save</cds-button>`);
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#button');

      arrive(surface, { pointerType: 'touch' });
      expect(surface).not.to.have.attribute(HOVER);
    });
  });

  describe('tiles', () => {
    it('attaches to a clickable tile and cleans up', async () => {
      const el = await fixture(
        html`<cds-clickable-tile href="/x">Tile</cds-clickable-tile>`
      );
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#link');

      arrive(surface);
      expect(surface).to.have.attribute(HOVER);

      el.remove();
      expect(surface).not.to.have.attribute(HOVER);
    });

    it('attaches nothing to a disabled clickable tile', async () => {
      const el = await fixture(
        html`<cds-clickable-tile href="/x" disabled>Tile</cds-clickable-tile>`
      );
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('#link');

      arrive(surface);
      expect(surface).not.to.have.attribute(HOVER);
    });

    it('attaches to a selectable tile and cleans up', async () => {
      const el = await fixture(
        html`<cds-selectable-tile>Tile</cds-selectable-tile>`
      );
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('.cds--tile');

      arrive(surface);
      expect(surface).to.have.attribute(HOVER);

      el.remove();
      expect(surface).not.to.have.attribute(HOVER);
    });

    it('attaches to the label of a radio tile', async () => {
      const el = await fixture(
        html`<cds-radio-tile name="r" value="a">Tile</cds-radio-tile>`
      );
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('.cds--tile');

      expect(surface.tagName).to.equal('LABEL');
      arrive(surface);
      expect(surface).to.have.attribute(HOVER);
    });

    it('attaches nothing to a disabled selectable tile', async () => {
      const el = await fixture(
        html`<cds-selectable-tile disabled>Tile</cds-selectable-tile>`
      );
      await el.updateComplete;
      const surface = el.shadowRoot.querySelector('.cds--tile');

      arrive(surface);
      expect(surface).not.to.have.attribute(HOVER);
    });

    it('leaves a nested control to its own hover and press', async () => {
      const tile = await fixture(
        html`<cds-clickable-tile href="/x"
          ><cds-button id="inner">Inner</cds-button></cds-clickable-tile
        >`
      );
      const inner = tile.querySelector('#inner');
      await Promise.all([tile.updateComplete, inner.updateComplete]);
      const tileSurface = tile.shadowRoot.querySelector('#link');
      const innerSurface = inner.shadowRoot.querySelector('#button');

      arrive(innerSurface);

      expect(innerSurface.hasAttribute(HOVER), 'inner hovers').to.equal(true);
      expect(tileSurface.hasAttribute(HOVER), 'tile hovers').to.equal(false);
    });

    describe('cds-expandable-tile', () => {
      const expandable = (attrs = '') =>
        fixture(
          html`<cds-expandable-tile ${attrs}>
            <cds-tile-above-the-fold-content
              >Above</cds-tile-above-the-fold-content
            >
            <cds-tile-below-the-fold-content
              >Below</cds-tile-below-the-fold-content
            >
          </cds-expandable-tile>`
        );

      it('hovers the tile, and does not press', async () => {
        const el = await expandable();
        await el.updateComplete;

        arrive(el);
        expect(el.hasAttribute(HOVER)).to.equal(true);
        el.dispatchEvent(pointer('pointerdown'));
        expect(el.hasAttribute(PRESS)).to.equal(false);
      });

      it('hovers over its own chevron, which is the toggle', async () => {
        const el = await expandable();
        await el.updateComplete;
        const chevron = el.shadowRoot.querySelector('.cds--tile__chevron');

        arrive(chevron);

        expect(el.hasAttribute(HOVER)).to.equal(true);
      });

      it('attaches nothing to an interactive tile', async () => {
        const el = await fixture(
          html`<cds-expandable-tile with-interactive>
            <cds-tile-above-the-fold-content
              ><a href="/x">Link</a></cds-tile-above-the-fold-content
            >
            <cds-tile-below-the-fold-content
              >Below</cds-tile-below-the-fold-content
            >
          </cds-expandable-tile>`
        );
        await el.updateComplete;

        arrive(el);

        expect(el.hasAttribute(HOVER)).to.equal(false);
      });

      it('cleans up once it is made interactive', async () => {
        const el = await expandable();
        await el.updateComplete;
        arrive(el);
        expect(el.hasAttribute(HOVER)).to.equal(true);

        el.setAttribute('with-interactive', '');
        await el.updateComplete;

        expect(el.hasAttribute(HOVER)).to.equal(false);
      });
    });
  });
});
