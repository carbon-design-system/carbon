/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import Add16 from '@carbon/icons/es/add/16.js';
import { iconLoader } from '@carbon/web-components/es/globals/internal/icon-loader.js';
import '@carbon/web-components/es/components/tag/index.js';

describe('cds-tag', () => {
  const tag = html`<cds-tag type="red">test-tag</cds-tag>`;
  it('should render', async () => {
    const el = await fixture(tag);
    await expect(el).dom.to.equalSnapshot();
  });

  describe('automated accessibility testing', () => {
    it('should have no Axe violations', async () => {
      const el = await fixture(tag);
      await expect(el).to.be.accessible();
    });
  });

  describe('cds-dismissible-tag', () => {
    const dismissibleTag = html`<cds-dismissible-tag
      tag-title="Close tag"
      text="Tag content"></cds-dismissible-tag>`;

    it('should render', async () => {
      const el = await fixture(dismissibleTag);
      await expect(el).dom.to.equalSnapshot();
    });

    it('does not render a dismiss tooltip when disabled', async () => {
      const el = await fixture(
        html`<cds-dismissible-tag
          disabled
          text="Tag content"></cds-dismissible-tag>`
      );
      await el.updateComplete;

      expect(el.shadowRoot.querySelector('cds-tooltip')).to.equal(null);
      expect(el.shadowRoot.querySelector('button').disabled).to.equal(true);
    });

    it('should support onClose event', async () => {
      const el = await fixture(dismissibleTag);
      await el.updateComplete;

      const buttonElement = el.shadowRoot.querySelector('button');
      const listener = oneEvent(el, 'cds-dismissible-tag-closed');
      buttonElement.click();
      const event = await listener;

      expect(event).to.exist;
      expect(event.detail).to.deep.equal({
        triggeredBy: buttonElement,
      });
    });

    it('should respect decorator prop', async () => {
      const dismissibleTag = html` <cds-dismissible-tag
        tag-title="Close tag"
        text="Tag content">
        <cds-ai-label slot="decorator" alignment="bottom-left">
          <div slot="body-text">
            <p class="secondary">AI Explained</p>
            <h2 class="ai-label-heading">84%</h2>
            <p class="secondary bold">Confidence score</p>
            <p class="secondary">
              Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed
              do eiusmod tempor incididunt ut fsil labore et dolore magna
              aliqua.
            </p>
            <hr />
            <p class="secondary">Model type</p>
            <p class="bold">Foundation model</p>
          </div>
        </cds-ai-label>
      </cds-dismissible-tag>`;

      const el = await fixture(dismissibleTag);

      const slot = el.shadowRoot.querySelector('slot[name="decorator"]');
      const assigned = slot.assignedNodes({ flatten: true });

      const aiLabel = assigned.find(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE &&
          node.tagName.toLowerCase() === 'cds-ai-label'
      );

      expect(aiLabel).to.exist;
    });

    it('should respect deprecated slug prop', async () => {
      const dismissibleTag = html` <cds-dismissible-tag
        tag-title="Close tag"
        text="Tag content">
        <cds-ai-label slot="slug" alignment="bottom-left">
          <div slot="body-text">
            <p class="secondary">AI Explained</p>
            <h2 class="ai-label-heading">84%</h2>
            <p class="secondary bold">Confidence score</p>
            <p class="secondary">
              Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed
              do eiusmod tempor incididunt ut fsil labore et dolore magna
              aliqua.
            </p>
            <hr />
            <p class="secondary">Model type</p>
            <p class="bold">Foundation model</p>
          </div>
        </cds-ai-label>
      </cds-dismissible-tag>`;

      const el = await fixture(dismissibleTag);

      const slot = el.shadowRoot.querySelector('slot[name="slug"]');
      const assigned = slot.assignedNodes({ flatten: true });

      const aiLabel = assigned.find(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE &&
          node.tagName.toLowerCase() === 'cds-ai-label'
      );

      expect(aiLabel).to.exist;
    });
  });

  describe('ellipsis measurement', () => {
    function spyLabelScrollWidth(label) {
      let gets = 0;
      Object.defineProperty(label, 'scrollWidth', {
        configurable: true,
        get() {
          gets += 1;
          return 200;
        },
      });
      Object.defineProperty(label, 'clientWidth', {
        configurable: true,
        get() {
          return 50;
        },
      });
      return {
        get gets() {
          return gets;
        },
      };
    }

    it('does not measure text width on plain cds-tag', async () => {
      const el = document.createElement('cds-tag');
      el.setAttribute('type', 'red');
      el.textContent = 'test-tag';

      // Spy on the label before the first `updated()` so an initial
      // scrollWidth read during list rendering would be detected.
      let spy;
      const originalUpdated = Object.getPrototypeOf(el).updated;
      el.updated = function (changedProperties) {
        const label = this.shadowRoot?.querySelector('.cds--tag__label');
        if (label && !spy) {
          spy = spyLabelScrollWidth(label);
        }
        return originalUpdated.call(this, changedProperties);
      };

      const parent = await fixture(html`<div></div>`);
      parent.appendChild(el);
      await el.updateComplete;

      expect(el._shouldMeasureEllipsis()).to.equal(false);
      expect(spy.gets).to.equal(0);
      expect(el._hasEllipsisApplied).to.equal(false);

      el.type = 'blue';
      await el.updateComplete;
      expect(spy.gets).to.equal(0);
    });

    it('measures text width on cds-dismissible-tag', async () => {
      const el = await fixture(
        html`<cds-dismissible-tag text="Tag content"></cds-dismissible-tag>`
      );
      await el.updateComplete;

      expect(el._shouldMeasureEllipsis()).to.equal(true);

      const spy = spyLabelScrollWidth(el._textContainer);
      el._hasEllipsisApplied = false;
      el.requestUpdate();
      await el.updateComplete;

      expect(spy.gets).to.be.greaterThan(0);
      expect(el._hasEllipsisApplied).to.equal(true);
    });

    it('measures text width on cds-operational-tag', async () => {
      const el = await fixture(
        html`<cds-operational-tag text="Tag content"></cds-operational-tag>`
      );
      await el.updateComplete;

      const tag = el.shadowRoot.querySelector('cds-tag');
      const spy = spyLabelScrollWidth(tag._textContainer);
      el._hasEllipsisApplied = false;
      el.requestUpdate();
      await el.updateComplete;
      await el.updateComplete;

      expect(spy.gets).to.be.greaterThan(0);
      expect(el._hasEllipsisApplied).to.equal(true);
    });

    it('measures text width on cds-selectable-tag', async () => {
      const el = await fixture(
        html`<cds-selectable-tag text="Tag content"></cds-selectable-tag>`
      );
      await el.updateComplete;

      const tag = el.shadowRoot.querySelector('cds-tag');
      const spy = spyLabelScrollWidth(tag._textContainer);
      el._hasEllipsisApplied = false;
      el.requestUpdate();
      await el.updateComplete;
      await el.updateComplete;

      expect(spy.gets).to.be.greaterThan(0);
      expect(el._hasEllipsisApplied).to.equal(true);
    });
  });

  it('should allow for a custom label', async () => {
    const tag = html`<cds-tag type="red">Johnny Ramone</cds-tag>`;
    const el = await fixture(tag);

    const slot = el.shadowRoot.querySelector('.cds--tag__label slot');
    const assigned = slot.assignedNodes({ flatten: true });

    const label = assigned.find(
      (node) => node.textContent.trim() === 'Johnny Ramone'
    );

    expect(label).to.exist;
  });

  it('should allow for a custom icon', async () => {
    const tag = html`<cds-tag type="red"
      >${iconLoader(Add16, { slot: 'icon' })} Dee Dee Ramone</cds-tag
    >`;
    const el = await fixture(tag);

    await el.updateComplete;

    const slot = el.shadowRoot.querySelector('slot[name="icon"]');
    const assigned = slot.assignedNodes({ flatten: true });

    const icon = assigned.find(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName.toLowerCase() === 'svg'
    );

    expect(icon).to.exist;
  });

  it('should respect decorator prop', async () => {
    const tag = html` <cds-tag type="red">
      <cds-ai-label slot="decorator" alignment="bottom-left">
        <div slot="body-text">
          <p class="secondary">AI Explained</p>
          <h2 class="ai-label-heading">84%</h2>
          <p class="secondary bold">Confidence score</p>
          <p class="secondary">
            Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed
            do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.
          </p>
          <hr />
          <p class="secondary">Model type</p>
          <p class="bold">Foundation model</p>
        </div>
      </cds-ai-label>
    </cds-tag>`;
    const el = await fixture(tag);

    const slot = el.shadowRoot.querySelector('slot[name="decorator"]');
    const assigned = slot.assignedNodes({ flatten: true });

    const aiLabel = assigned.find(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName.toLowerCase() === 'cds-ai-label'
    );

    expect(aiLabel).to.exist;
  });

  it('should respect deprecated slug prop', async () => {
    const tag = html` <cds-tag type="red">
      <cds-ai-label slot="slug" alignment="bottom-left">
        <div slot="body-text">
          <p class="secondary">AI Explained</p>
          <h2 class="ai-label-heading">84%</h2>
          <p class="secondary bold">Confidence score</p>
          <p class="secondary">
            Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed
            do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.
          </p>
          <hr />
          <p class="secondary">Model type</p>
          <p class="bold">Foundation model</p>
        </div>
      </cds-ai-label>
    </cds-tag>`;
    const el = await fixture(tag);

    const slot = el.shadowRoot.querySelector('slot[name="slug"]');
    const assigned = slot.assignedNodes({ flatten: true });

    const aiLabel = assigned.find(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName.toLowerCase() === 'cds-ai-label'
    );

    expect(aiLabel).to.exist;
  });

  describe('cds-selectable-tag', () => {
    const selectableTag = html`<cds-selectable-tag
      text="Tag content"></cds-selectable-tag>`;

    it('should render a selectable tag', async () => {
      const el = await fixture(selectableTag);

      await expect(el).dom.to.equalSnapshot();
    });

    it('should select the selectable tag', async () => {
      const el = await fixture(selectableTag);

      const buttonElement = el.shadowRoot.querySelector('cds-tag');
      buttonElement.click();

      await el.updateComplete;

      expect(el.hasAttribute('selected')).to.be.true;

      const tag = el.shadowRoot.querySelector('cds-tag');
      expect(tag.hasAttribute('aria-pressed')).to.be.true;
    });

    it('should call cds-selectable-tag-beingselected', async () => {
      const el = await fixture(selectableTag);
      await el.updateComplete;

      const buttonElement = el.shadowRoot.querySelector('cds-tag');
      const listener = oneEvent(el, 'cds-selectable-tag-beingselected');
      buttonElement.click();
      const event = await listener;

      expect(event).to.exist;
      expect(event.detail).to.deep.equal({
        triggeredBy: buttonElement,
      });
    });

    it('should call cds-selectable-tag-selected', async () => {
      const el = await fixture(selectableTag);
      await el.updateComplete;

      const buttonElement = el.shadowRoot.querySelector('cds-tag');
      const listener = oneEvent(el, 'cds-selectable-tag-selected');
      buttonElement.click();
      const event = await listener;

      expect(event).to.exist;
      expect(event.detail).to.deep.equal({
        triggeredBy: buttonElement,
      });
    });
  });

  describe('cds-skeleton-tag', () => {
    it('should render a skeleton state', async () => {
      const skeletonTag = html`<cds-tag-skeleton></cds-tag-skeleton>`;
      const el = await fixture(skeletonTag);

      await expect(el).dom.to.equalSnapshot();
    });

    it('should render a skeleton state with a small size', async () => {
      const skeletonTag = html`<cds-tag-skeleton size="sm"></cds-tag-skeleton>`;
      const el = await fixture(skeletonTag);

      const spanElement = el.shadowRoot.querySelector('span');

      expect(spanElement.classList.contains('cds--layout--size-sm')).to.be.true;
    });
  });

  describe('cds-operational-tag', () => {
    it('should render a operational state', async () => {
      const operationalTag = html`<cds-operational-tag
        type="red"
        text="Tag content"></cds-operational-tag>`;
      const el = await fixture(operationalTag);

      await expect(el).dom.to.equalSnapshot();
    });

    it('should expose part on tag', async () => {
      const operationalTag = html`<cds-operational-tag
        text="Tag content"></cds-operational-tag>`;
      const el = await fixture(operationalTag);

      expect(el.shadowRoot.querySelector('[part="tag"]')).to.exist;
    });

    it('should not set icon styles for label-only operational tag', async () => {
      const el = await fixture(html`
        <cds-operational-tag text="Tag content"></cds-operational-tag>
      `);
      const tag = el.shadowRoot.querySelector('cds-tag');

      expect(tag.hasAttribute('has-custom-icon')).to.be.false;
    });

    it('should set icon styles when operational tag has an icon', async () => {
      const el = await fixture(html`
        <cds-operational-tag text="Tag content">
          <span slot="icon"></span>
        </cds-operational-tag>
      `);
      await el.updateComplete;
      const tag = el.shadowRoot.querySelector('cds-tag');
      await tag.updateComplete;

      expect(tag.hasAttribute('has-custom-icon')).to.be.true;
    });

    it('keeps the custom icon when a replaced slot reports no assigned nodes', async () => {
      const el = await fixture(html`
        <cds-operational-tag text="Tag content">
          <span slot="icon"></span>
        </cds-operational-tag>
      `);
      const replacedSlot = document.createElement('slot');

      el._handleIconSlotChange({ target: replacedSlot });
      await el.updateComplete;

      expect(el.shadowRoot.querySelector('cds-tag slot[name="icon"]')).to.exist;
    });
  });

  describe('cds-selectable-tag', () => {
    it('should not set icon styles for label-only selectable tag', async () => {
      const el = await fixture(html`
        <cds-selectable-tag text="Tag content"></cds-selectable-tag>
      `);
      const tag = el.shadowRoot.querySelector('cds-tag');

      expect(tag.hasAttribute('has-custom-icon')).to.be.false;
    });

    it('should set icon styles when selectable tag has an icon', async () => {
      const el = await fixture(html`
        <cds-selectable-tag text="Tag content">
          <span slot="icon"></span>
        </cds-selectable-tag>
      `);
      await el.updateComplete;
      const tag = el.shadowRoot.querySelector('cds-tag');
      await tag.updateComplete;

      expect(tag.hasAttribute('has-custom-icon')).to.be.true;
    });

    it('keeps the custom icon when a replaced slot reports no assigned nodes', async () => {
      const el = await fixture(html`
        <cds-selectable-tag text="Tag content">
          <span slot="icon"></span>
        </cds-selectable-tag>
      `);
      const replacedSlot = document.createElement('slot');

      el._handleIconSlotChange({ target: replacedSlot });
      await el.updateComplete;

      expect(el.shadowRoot.querySelector('cds-tag slot[name="icon"]')).to.exist;
    });
  });

  it('should render as a filter tag', async () => {
    const tag = html`<cds-tag filter>Tag content</cds-tag>`;
    const el = await fixture(tag);

    const closeIcon = el.shadowRoot.querySelector(
      'button.cds--tag__close-icon'
    );

    expect(closeIcon).to.exist;
  });

  it('should handle close button click', async () => {
    const tag = html`<cds-tag filter title="Close tag">onClose</cds-tag>`;
    const el = await fixture(tag);
    await el.updateComplete;

    const buttonElement = el.shadowRoot.querySelector(
      'button.cds--tag__close-icon'
    );
    const listener = oneEvent(el, 'cds-tag-closed');
    buttonElement.click();
    const event = await listener;

    expect(event).to.exist;
    expect(event.detail).to.deep.equal({
      triggeredBy: buttonElement,
    });
  });
});
