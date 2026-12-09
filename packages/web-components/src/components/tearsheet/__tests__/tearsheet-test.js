/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { fixture, html, expect } from '@open-wc/testing';
import '@carbon/web-components/es/components/tearsheet/index.js';

const prefix = 'cds';
const blockClass = `${prefix}--tearsheet`;

describe('cds-tearsheet', () => {
  it('renders', async () => {
    const el = await fixture(html`<cds-tearsheet></cds-tearsheet>`);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet');
  });

  it('reflects open attribute', async () => {
    const el = await fixture(html`<cds-tearsheet open></cds-tearsheet>`);
    expect(el.open).to.be.true;
  });

  it('reflects variant attribute', async () => {
    const el = await fixture(
      html`<cds-tearsheet variant="narrow"></cds-tearsheet>`
    );
    expect(el.variant).to.equal('narrow');
  });

  it('defaults to wide variant', async () => {
    const el = await fixture(html`<cds-tearsheet></cds-tearsheet>`);
    expect(el.variant).to.equal('wide');
  });
});

describe('cds-tearsheet header action offset (v12)', () => {
  const offsetProperty = '--tearsheet-header-action-offset';
  const nextFrame = () =>
    new Promise((resolve) => requestAnimationFrame(resolve));

  const getOffset = () =>
    document.documentElement.style.getPropertyValue(offsetProperty);

  const renderTearsheet = (hideCloseButton = false) =>
    fixture(html`
      <feature-flags enable-v12-release>
        <cds-tearsheet open>
          <cds-tearsheet-header ?hide-close-button="${hideCloseButton}">
            <cds-tearsheet-header-content title="Title">
            </cds-tearsheet-header-content>
          </cds-tearsheet-header>
        </cds-tearsheet>
      </feature-flags>
    `);

  beforeEach(() => {
    document.documentElement.style.removeProperty(offsetProperty);
  });

  it('measures the rendered close button width after the first open', async () => {
    const el = await renderTearsheet();
    const content = el.querySelector('cds-tearsheet-header-content');
    await content.updateComplete;
    // The first measurement is deferred to the next frame so widths are
    // non-zero.
    await nextFrame();
    await nextFrame();

    const closeButton = content.shadowRoot.querySelector(
      `.${blockClass}__close-button`
    );
    expect(closeButton.offsetWidth).to.be.greaterThan(0);
    expect(getOffset()).to.equal(`${closeButton.offsetWidth + 8}px`);
  });

  it('does not include the close button when it is hidden', async () => {
    const el = await renderTearsheet(true);
    const content = el.querySelector('cds-tearsheet-header-content');
    await content.updateComplete;
    await nextFrame();
    await nextFrame();

    expect(content.shadowRoot.querySelector(`.${blockClass}__close-button`)).to
      .be.null;
    expect(getOffset()).to.equal('0px');
  });
});

describe('cds-tearsheet-header', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-header></cds-tearsheet-header>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-header');
  });
});

describe('cds-tearsheet-body', () => {
  it('renders', async () => {
    const el = await fixture(html`<cds-tearsheet-body></cds-tearsheet-body>`);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-body');
  });
});

describe('cds-tearsheet-footer', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-footer></cds-tearsheet-footer>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-footer');
  });
});

describe('cds-tearsheet-stack', () => {
  it('renders', async () => {
    const el = await fixture(html`<cds-tearsheet-stack></cds-tearsheet-stack>`);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-stack');
  });
});

describe('cds-tearsheet-influencer', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-influencer></cds-tearsheet-influencer>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-influencer');
  });
});

describe('cds-tearsheet-summary-content', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-summary-content></cds-tearsheet-summary-content>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-summary-content');
  });
});
