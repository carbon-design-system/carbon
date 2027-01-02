/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { expect, fixture, html } from '@open-wc/testing';
import '@carbon/web-components/es/components/shape-indicator/index.js';
import '@carbon/web-components/es/components/feature-flags/index.js';

describe('cds-shape-indicator', () => {
  const shapeIndicator = html`<cds-shape-indicator
    kind="failed"
    label="test label"></cds-shape-indicator>`;

  it('should render', async () => {
    const el = await fixture(shapeIndicator);
    expect(el).to.exist;
  });

  it('should use a custom label', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="custom label"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.label).to.equal('custom label');
    expect(el.shadowRoot.textContent.trim()).to.include('custom label');
  });

  it('should update with the textSize attribute', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="test label"
        text-size="14"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.textSize).to.equal('14');

    expect(el.getAttribute('text-size')).to.equal('14');
  });

  it('should render default textSize 12 when no textSize is specified', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="test label"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.textSize).to.equal(12);
    expect(el.hasAttribute('text-size')).to.be.false;
  });

  it('should update with the kind attribute', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="critical"
        label="test label"
        text-size="14"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.kind).to.equal('critical');

    const svgElement = el.shadowRoot.querySelector('svg');
    expect(svgElement).to.exist;
  });

  it('should support a custom class name on the outermost element', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="test label"
        class="custom-class"></cds-shape-indicator>`
    );

    expect(el.classList.contains('custom-class')).to.be.true;
  });

  it('should render different textSizes correctly', async () => {
    const textSizes = [12, 14];

    for (const textSize of textSizes) {
      const el = await fixture(
        html`<cds-shape-indicator
          kind="failed"
          label="test"
          text-size="${textSize}"></cds-shape-indicator>`
      );
      await el.updateComplete;

      expect(el.textSize).to.equal(textSize.toString());
      expect(el.getAttribute('text-size')).to.equal(textSize.toString());

      // Should render an SVG for both text sizes
      const svgElement = el.shadowRoot.querySelector('svg');
      expect(svgElement).to.exist;
    }
  });

  it('should update color and font size when kind and textSize change', async () => {
    const el = await fixture(shapeIndicator);
    const { fontSize } = getComputedStyle(el);
    const { fill } = getComputedStyle(el.shadowRoot.querySelector('svg'));

    el.kind = 'stable';
    el.textSize = 14;
    await el.updateComplete;

    expect(el.getAttribute('kind')).to.equal('stable');
    expect(el.getAttribute('text-size')).to.equal('14');
    expect(getComputedStyle(el).fontSize).to.not.equal(fontSize);
    expect(
      getComputedStyle(el.shadowRoot.querySelector('svg')).fill
    ).to.not.equal(fill);

    el.kind = undefined;
    el.textSize = 12;
    await el.updateComplete;

    expect(el.hasAttribute('kind')).to.be.false;
    expect(el.hasAttribute('text-size')).to.be.false;
    expect(getComputedStyle(el).fontSize).to.equal(fontSize);
  });

  it('should render compact mode with tooltip', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="test label"
        compact></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.compact).to.be.true;
    const tooltip = el.shadowRoot.querySelector('cds-definition-tooltip');
    expect(tooltip).to.exist;
  });

  it('should use custom shapeDescription in compact mode', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="failed"
        label="test label"
        compact
        shape-description="Custom description"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.shapeDescription).to.equal('Custom description');
    const hiddenText = el.shadowRoot.querySelector('.cds--visually-hidden');
    expect(hiddenText).to.exist;
    expect(hiddenText.textContent).to.equal('Custom description');
  });

  it('should render incomplete kind with custom SVG string', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="incomplete"
        label="test label"></cds-shape-indicator>`
    );
    await el.updateComplete;

    expect(el.kind).to.equal('incomplete');
    const svgElement = el.shadowRoot.querySelector('svg');
    expect(svgElement).to.exist;
  });

  it('should return null for invalid kind', async () => {
    const el = await fixture(
      html`<cds-shape-indicator
        kind="invalid-kind"
        label="test label"></cds-shape-indicator>`
    );
    await el.updateComplete;

    // When kind is invalid, render should return null
    const svgElement = el.shadowRoot.querySelector('svg');
    expect(svgElement).to.not.exist;
  });

  it('should default the compact tooltip autoalign to true with enable-v12-release', async () => {
    const featureFlag = await fixture(html`
      <feature-flags enable-v12-release="true">
        <cds-shape-indicator
          compact
          kind="failed"
          label="test label"></cds-shape-indicator>
      </feature-flags>
    `);
    const el = featureFlag.querySelector('cds-shape-indicator');

    await el.updateComplete;

    expect(el.autoalign).to.be.true;
    expect(el.shadowRoot.querySelector('cds-definition-tooltip').autoalign).to
      .be.true;
  });

  it('should keep the compact tooltip autoalign disabled when set to false with enable-v12-release', async () => {
    const featureFlag = await fixture(html`
      <feature-flags enable-v12-release="true">
        <cds-shape-indicator
          compact
          .autoalign=${false}
          kind="failed"
          label="test label"></cds-shape-indicator>
      </feature-flags>
    `);
    const el = featureFlag.querySelector('cds-shape-indicator');

    await el.updateComplete;

    expect(el.autoalign).to.be.false;
    expect(el.shadowRoot.querySelector('cds-definition-tooltip').autoalign).to
      .be.false;
  });
});
