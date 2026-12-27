/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/truncated-text/index.js';
import '@carbon/web-components/es/components/layer/index.js';
import { fixture, html, expect, nextFrame, waitUntil } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';

const prefix = 'cds';
const blockClass = `${prefix}--truncated-text`;

const longText =
  'Buttons are used to initialize an action, either in the background or foreground of an experience. There are several kinds of buttons. Primary buttons should be used for the principle call to action on the page.';

const shortText = 'Short.';

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('cds-truncated-text', () => {
  // ── Basic rendering ────────────────────────────────────────────────────────

  it('should render the component', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="tooltip">
      </cds-truncated-text>
    `);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-truncated-text');
  });

  it('should reflect attribute values back as properties', async () => {
    const el = await fixture(html`
      <cds-truncated-text
        value="${longText}"
        lines="3"
        align="bottom"
        type="expand"
        expand-label="More"
        collapse-label="Less"></cds-truncated-text>
    `);
    expect(el.value).to.equal(longText);
    expect(el.lines).to.equal(3);
    expect(el.align).to.equal('bottom');
    expect(el.type).to.equal('expand');
    expect(el.expandLabel).to.equal('More');
    expect(el.collapseLabel).to.equal('Less');
  });

  it('should default type to "tooltip"', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${shortText}" lines="2"></cds-truncated-text>
    `);
    expect(el.type).to.equal('tooltip');
  });

  it('should render the content div with the correct class', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="tooltip">
      </cds-truncated-text>
    `);
    await el.updateComplete;
    const content = el.shadowRoot.querySelector(`.${blockClass}_content`);
    expect(content).to.exist;
  });

  // ── Tooltip variant — state-driven ────────────────────────────────────────
  // In headless Puppeteer, layout is zero so ResizeObserver never detects
  // overflow. We force _isOverflowing to simulate the truncated condition.

  it('should render a cds-tooltip when _isOverflowing is true and type=tooltip', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="tooltip">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;
    const tooltip = el.shadowRoot.querySelector(`${prefix}-tooltip`);
    expect(tooltip).to.exist;
  });

  it('should not render a cds-tooltip when _isOverflowing is false and type=tooltip', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="tooltip">
      </cds-truncated-text>
    `);
    el._isOverflowing = false;
    await el.updateComplete;
    const tooltip = el.shadowRoot.querySelector(`${prefix}-tooltip`);
    expect(tooltip).to.not.exist;
  });

  it('should render plain content (no expand button) for type=tooltip regardless of overflow', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${shortText}" lines="2" type="tooltip">
      </cds-truncated-text>
    `);
    el._isOverflowing = false;
    await el.updateComplete;
    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn).to.not.exist;
  });

  // ── Expand variant ─────────────────────────────────────────────────────────

  it('should always render the expand button structure when type=expand', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    await el.updateComplete;
    // Button is always in DOM for expand type; hidden via CSS when not overflowing
    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn).to.exist;
  });

  it('should have _button-hide class on expand button when not overflowing', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = false;
    await el.updateComplete;
    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn.classList.contains(`${blockClass}_button-hide`)).to.be
      .true;
  });

  it('should not have _button-hide class when overflowing', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;
    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn.classList.contains(`${blockClass}_button-hide`)).to.be
      .false;
  });

  it('should toggle to collapse button after clicking expand', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot.querySelector(`.${blockClass}_button-expand`).click();
    await el.updateComplete;

    expect(el.shadowRoot.querySelector(`.${blockClass}_button-collapse`)).to
      .exist;
    expect(el.shadowRoot.querySelector(`.${blockClass}_button-expand`)).to.not
      .exist;
  });

  it('should apply _content--expanded class on the content div when expanded', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot.querySelector(`.${blockClass}_button-expand`).click();
    await el.updateComplete;

    const content = el.shadowRoot.querySelector(`.${blockClass}_content`);
    expect(content.classList.contains(`${blockClass}_content--expanded`)).to.be
      .true;
  });

  it('should collapse back to expand button when collapse is clicked', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot.querySelector(`.${blockClass}_button-expand`).click();
    await el.updateComplete;

    el.shadowRoot.querySelector(`.${blockClass}_button-collapse`).click();
    await el.updateComplete;

    expect(el.shadowRoot.querySelector(`.${blockClass}_button-expand`)).to
      .exist;
    const content = el.shadowRoot.querySelector(`.${blockClass}_content`);
    expect(content.classList.contains(`${blockClass}_content--expanded`)).to.be
      .false;
  });

  // ── Keyboard interaction ───────────────────────────────────────────────────

  it('should toggle expansion with Enter key on the expand button', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot
      .querySelector(`.${blockClass}_button-expand`)
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
      );
    await el.updateComplete;

    expect(el.shadowRoot.querySelector(`.${blockClass}_button-collapse`)).to
      .exist;
  });

  it('should toggle expansion with Space key on the expand button', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot
      .querySelector(`.${blockClass}_button-expand`)
      .dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await el.updateComplete;

    expect(el.shadowRoot.querySelector(`.${blockClass}_button-collapse`)).to
      .exist;
  });

  it('should not toggle expansion with an unrelated key', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot
      .querySelector(`.${blockClass}_button-expand`)
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })
      );
    await el.updateComplete;

    // Should still be showing expand button (not toggled)
    expect(el.shadowRoot.querySelector(`.${blockClass}_button-expand`)).to
      .exist;
  });

  // ── Focus ──────────────────────────────────────────────────────────────────

  describe('focus on the toggle', () => {
    const lines = 2;
    const lineHeight = 20;

    // The fixture is one word wide, so each word takes a line.
    const textOf = (count) => Array(count).fill('truncated').join(' ');

    const mountExpandable = async (value) => {
      const wrapper = await fixture(html`
        <div style="inline-size: 12ch; line-height: ${lineHeight}px">
          <cds-truncated-text
            value="${value}"
            lines="${lines}"
            type="expand"
            expand-label="More"
            collapse-label="Less"></cds-truncated-text>
        </div>
      `);
      const el = wrapper.querySelector('cds-truncated-text');
      const toggle = el.shadowRoot.querySelector('[role="button"]');
      const content = el.shadowRoot.querySelector(`.${blockClass}_content`);

      await waitUntil(() => toggle.offsetHeight > 0, 'the toggle shows');
      return { el, toggle, content };
    };

    // In a frame, ResizeObservers run after the animation callbacks. By the
    // second callback, the element has measured its last size.
    const untilMeasured = async () => {
      await nextFrame();
      await nextFrame();
    };

    const untilExpanded = async (content) => {
      await waitUntil(
        () =>
          content.clientHeight > lines * lineHeight &&
          content.clientHeight === content.scrollHeight,
        'the text expands'
      );
      await untilMeasured();
    };

    const untilCollapsed = async (content) => {
      await waitUntil(
        () => getComputedStyle(content).webkitLineClamp === String(lines),
        'the text collapses'
      );
      await untilMeasured();
    };

    // As text one line too long starts closing, too little is cut off to count.
    [20, lines + 1].forEach((count) => {
      it(`should stay when ${count} lines collapse`, async () => {
        const { toggle, content } = await mountExpandable(textOf(count));

        toggle.focus();
        await sendKeys({ press: 'Enter' });
        await untilExpanded(content);
        expect(toggle.matches(':focus')).to.be.true;

        await sendKeys({ press: 'Enter' });
        await untilCollapsed(content);
        expect(toggle.getAttribute('aria-expanded')).to.equal('false');
        expect(toggle.matches(':focus')).to.be.true;
      });
    });

    it('should hide the toggle if the text got short while expanded', async () => {
      const { el, toggle, content } = await mountExpandable(textOf(20));

      toggle.click();
      await untilExpanded(content);
      el.value = 'Short.';
      await el.updateComplete;
      expect(toggle.offsetHeight).to.be.above(0);

      toggle.click();
      await waitUntil(() => toggle.offsetHeight === 0, 'the toggle hides');
    });

    it('should drop the tooltip of text that got short while expanded', async () => {
      const { el, toggle, content } = await mountExpandable(textOf(20));

      toggle.click();
      await untilExpanded(content);
      el.value = 'Short.';
      el.type = 'tooltip';
      await el.updateComplete;
      await untilMeasured();
      expect(
        el.shadowRoot.querySelectorAll(`${prefix}-tooltip`).length
      ).to.equal(0);
    });
  });

  // ── Layer context ──────────────────────────────────────────────────────────

  it('should apply _button-layered class when inside a cds-layer', async () => {
    const wrapper = await fixture(html`
      <cds-layer>
        <cds-truncated-text
          value="${longText}"
          lines="2"
          type="expand"></cds-truncated-text>
      </cds-layer>
    `);
    const el = wrapper.querySelector('cds-truncated-text');
    el._isOverflowing = true;
    await el.updateComplete;

    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn.classList.contains(`${blockClass}_button-layered`)).to.be
      .true;
  });

  it('should not apply _button-layered class when not inside a cds-layer', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    const expandBtn = el.shadowRoot.querySelector(
      `.${blockClass}_button-expand`
    );
    expect(expandBtn.classList.contains(`${blockClass}_button-layered`)).to.be
      .false;
  });

  // ── Accessibility ──────────────────────────────────────────────────────────

  it('should set aria-expanded="false" on the expand button when collapsed', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    const btn = el.shadowRoot.querySelector(`.${blockClass}_button-expand`);
    expect(btn.getAttribute('aria-expanded')).to.equal('false');
  });

  it('should set aria-expanded="true" on the collapse button when expanded', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    el._isOverflowing = true;
    await el.updateComplete;

    el.shadowRoot.querySelector(`.${blockClass}_button-expand`).click();
    await el.updateComplete;

    const btn = el.shadowRoot.querySelector(`.${blockClass}_button-collapse`);
    expect(btn.getAttribute('aria-expanded')).to.equal('true');
  });

  it('should set role="button" and tabindex="0" on the toggle button', async () => {
    const el = await fixture(html`
      <cds-truncated-text value="${longText}" lines="2" type="expand">
      </cds-truncated-text>
    `);
    await el.updateComplete;
    const btn = el.shadowRoot.querySelector(`.${blockClass}_button-expand`);
    expect(btn.getAttribute('role')).to.equal('button');
    expect(btn.getAttribute('tabindex')).to.equal('0');
  });
});
