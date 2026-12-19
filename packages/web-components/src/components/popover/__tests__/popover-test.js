/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html, nextFrame } from '@open-wc/testing';
import { resetMouse, sendKeys, sendMouse } from '@web/test-runner-commands';
import '@carbon/web-components/es/components/popover/index.js';
import '@carbon/web-components/es/components/feature-flags/index.js';

describe('cds-popover', () => {
  it('should support a custom class', async () => {
    const el = await fixture(
      html`<cds-popover class="test-class"></cds-popover>`
    );
    expect(el.classList.contains('test-class')).to.be.true;
  });

  it('should forward additional attributes on the outermost element', async () => {
    const el = await fixture(html`
      <cds-popover data-testid="test-id"></cds-popover>
    `);

    expect(el).to.have.attribute('data-testid', 'test-id');
  });

  it('should clean up the floating controller when disconnected', async () => {
    const el = await fixture(html`
      <cds-popover open>
        <button type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);
    const originalHostDisconnected = el.popoverController.hostDisconnected;
    let hostDisconnectedCalled = 0;
    el.popoverController.hostDisconnected = () => {
      hostDisconnectedCalled += 1;
    };

    try {
      el.remove();
      expect(hostDisconnectedCalled).to.equal(1);
    } finally {
      el.popoverController.hostDisconnected = originalHostDisconnected;
    }
  });
});
describe('cds-popover-content', () => {
  it('should support a custom class', async () => {
    const el = await fixture(
      html`<cds-popover-content class="test-class"></cds-popover-content>`
    );
    expect(el.classList.contains('test-class')).to.be.true;
  });

  it('should forward additional attributes on the outermost element', async () => {
    const el = await fixture(html`
      <cds-popover-content data-testid="test-id"></cds-popover-content>
    `);

    expect(el).to.have.attribute('data-testid', 'test-id');
  });

  it('should have 6px caret height and 12px caret width', async () => {
    const el = await fixture(html`
      <cds-popover open align="bottom">
        <button type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;

    const caret = el
      .querySelector(`cds-popover-content`)
      .shadowRoot?.querySelector('.cds--popover-caret');
    const after = getComputedStyle(caret, '::after');
    expect(after.width).to.equal('12px');
    expect(after.height).to.equal('6px');
  });

  it('should respect tabTip attribute', async () => {
    const el = await fixture(html`
        <cds-popover tabTip open></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) => cls.includes('--popover--tab-tip'))
    ).to.be.true;
  });

  it('should respect border attribute', async () => {
    const el = await fixture(html`
        <cds-popover border open></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) => cls.includes('--popover--border'))
    ).to.be.true;
  });

  it('should respect backgroundToken attribute', async () => {
    const el = await fixture(html`
        <cds-popover backgroundToken="background"></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) =>
        cls.includes('--popover--background-token__background')
      )
    ).to.be.true;
  });

  it('should not add background token class when backgroundToken is "layer"', async () => {
    const el = await fixture(html`
        <cds-popover backgroundToken="layer"></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) =>
        cls.includes('--popover--background-token__background')
      )
    ).to.be.false;
  });

  it('should not add background token class when highContrast is true', async () => {
    const el = await fixture(html`
        <cds-popover backgroundToken="background" highContrast></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) =>
        cls.includes('--popover--background-token__background')
      )
    ).to.be.false;
  });

  it('should respect dropShadow attribute', async () => {
    const el = await fixture(html`
        <cds-popover dropShadow></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) =>
        cls.includes('--popover--drop-shadow')
      )
    ).to.be.true;
  });

  it('should respect caret attribute', async () => {
    const el = await fixture(html`
        <cds-popover caret></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) => cls.includes('--popover--caret'))
    ).to.be.true;
  });

  it('should respect highContrast attribute', async () => {
    const el = await fixture(html`
        <cds-popover highContrast></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;

    const content = el.shadowRoot?.querySelector('[part="popover-container"]');

    const classList = content?.classList || [];
    expect(
      Array.from(classList).some((cls) =>
        cls.includes('--popover--high-contrast')
      )
    ).to.be.true;
  });

  it('should only allow bottom-start or bottom-end alignments for tabTip variant ', async () => {
    const el = await fixture(html`
        <cds-popover tabTip open align="bottom"></cds-popover>
          <button type="button">Test</button
          ><cds-popover-content></cds-popover-content
        ></cds-popover>
      `);
    await el.updateComplete;
    expect(el.getAttribute('align')).to.be.oneOf([
      'bottom-start',
      'bottom-end',
    ]);
  });

  it('tabTip should not close when interacting with form elements inside the content', async () => {
    const el = await fixture(html`
      <cds-popover tabTip open>
        <button type="button">Test</button>
        <cds-popover-content>
          <div>
            <cds-form-item>
              <cds-radio-button-group
                legend-text="Row height 1"
                name="radio-button-group-1"
                value="small"
                orientation="vertical">
                <cds-radio-button
                  label-text="Small"
                  value="small"
                  id="radio-small"></cds-radio-button>
                <cds-radio-button
                  label-text="Large"
                  value="large"
                  id="radio-large"></cds-radio-button>
              </cds-radio-button-group>
            </cds-form-item>
            <hr />
            <cds-checkbox-group legend-text="Edit columns">
              <cds-checkbox
                label-text="Name"
                id="checkbox-label-1"></cds-checkbox>
              <cds-checkbox
                label-text="Type"
                id="checkbox-label-2"></cds-checkbox>
              <cds-checkbox
                label-text="Location"
                id="checkbox-label-3"></cds-checkbox>
            </cds-checkbox-group>
          </div>
        </cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;

    const slotElements = el
      .querySelector('cds-popover-content')
      .shadowRoot.querySelector('slot');
    const container = slotElements.assignedElements()[0];

    const radioLarge = container.querySelector('cds-radio-button#radio-large');
    radioLarge.click();
    await el.updateComplete;

    const checkbox = container.querySelector('cds-checkbox#checkbox-label-2');
    checkbox.click();
    await el.updateComplete;

    expect(el.hasAttribute('open')).to.be.true;
  });

  it('only adds the tab-tip button class to a slotted <button>', async () => {
    const el_button = await fixture(html`
      <cds-popover tabTip open>
        <button type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);

    await el_button.updateComplete;

    const btn = el_button.querySelector('button');
    expect(
      Array.from(btn.classList).some((c) =>
        c.includes('--popover--tab-tip__button')
      )
    ).to.be.true;

    const el_icon_button = await fixture(html`
      <cds-popover tabTip open>
        <cds-icon-button type="button">Test</cds-icon-button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);

    await el_icon_button.updateComplete;

    const iconButton = el_icon_button.querySelector('cds-icon-button');

    expect(
      Array.from(iconButton.classList).some((c) =>
        c.includes('--popover--tab-tip__button')
      )
    ).to.be.false;
  });

  describe('tab tip trigger interaction styles', () => {
    const center = (node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [Math.round(x + width / 2), Math.round(y + height / 2)];
    };

    // define tokens for the test since the test page doesn't load themes
    const renderTabTip = () =>
      fixture(html`
        <cds-popover
          tabTip
          style="--cds-layer-hover: rgb(1, 2, 3); --cds-focus: rgb(4, 5, 6)">
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
      `);

    afterEach(async () => {
      await resetMouse();
    });

    it('applies the hover background to the slotted trigger', async () => {
      const el = await renderTabTip();
      await el.updateComplete;
      const btn = el.querySelector('button');

      await sendMouse({ type: 'move', position: center(btn) });

      expect(getComputedStyle(btn).backgroundColor).to.equal('rgb(1, 2, 3)');
    });

    it('applies the focus outline to the slotted trigger', async () => {
      const el = await renderTabTip();
      await el.updateComplete;
      const btn = el.querySelector('button');

      // simulate user click; focus the trigger and give the page window focus
      await sendMouse({ type: 'click', position: center(btn) });
      expect(document.activeElement).to.equal(btn);

      const { outlineColor, outlineStyle, outlineWidth, outlineOffset } =
        getComputedStyle(btn);
      expect(outlineColor).to.equal('rgb(4, 5, 6)');
      expect(outlineStyle).to.equal('solid');
      expect(outlineWidth).to.equal('2px');
      expect(outlineOffset).to.equal('-2px');
    });
  });
});
describe('cds-popover focusout/outsideclick', () => {
  it('does not close when clicking the trigger button', async () => {
    const el = await fixture(html`
      <cds-popover open>
        <button id="trigger" type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;
    expect(el.hasAttribute('open')).to.be.true;

    const trigger = el.querySelector('#trigger');
    trigger.click();

    await el.updateComplete;
    expect(el.hasAttribute('open')).to.be.true;
  });

  it('does not close when clicking the popover content', async () => {
    const el = await fixture(html`
      <cds-popover open>
        <button type="button">Test</button>
        <cds-popover-content>
          <div>Content</div>
        </cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;
    expect(el.hasAttribute('open')).to.be.true;

    const content = el
      .querySelector('cds-popover-content')
      .shadowRoot?.querySelector('.cds--popover-content');

    content.click();

    await el.updateComplete;
    expect(el.hasAttribute('open')).to.be.true;
  });

  it('closes on outside click', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
        <button id="outside"></button>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const outside = el.querySelector('#outside');
    expect(popover.hasAttribute('open')).to.be.true;

    outside.click();
    await el.updateComplete;
    expect(popover.hasAttribute('open')).to.be.false;
  });

  it('fires cds-popover-closed event when closing on outside click', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
        <button id="outside"></button>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const outside = el.querySelector('#outside');

    let eventFired = false;
    popover.addEventListener('cds-popover-closed', () => {
      eventFired = true;
    });

    outside.click();
    await el.updateComplete;

    expect(eventFired).to.be.true;
    expect(popover.hasAttribute('open')).to.be.false;
  });

  it('fires cds-popover-closed event on focusout to outside element', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content>
            <button id="inside">Inside</button>
          </cds-popover-content>
        </cds-popover>
        <button id="outside"></button>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const inside = popover.querySelector('#inside');
    const outside = el.querySelector('#outside');

    let eventFired = false;
    popover.addEventListener('cds-popover-closed', () => {
      eventFired = true;
    });

    // focus the inside button first
    inside.focus();
    await el.updateComplete;

    // tab to the outside button
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;

    // popover should close and event should fire
    expect(eventFired).to.be.true;
    expect(popover.hasAttribute('open')).to.be.false;
    expect(document.activeElement).to.equal(outside);
  });

  it('does not fire cds-popover-closed event when clicking trigger button', async () => {
    const el = await fixture(html`
      <cds-popover open>
        <button id="trigger" type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;

    let eventFired = false;
    el.addEventListener('cds-popover-closed', () => {
      eventFired = true;
    });

    const trigger = el.querySelector('#trigger');
    trigger.click();
    await el.updateComplete;

    expect(eventFired).to.be.false;
  });

  it('does not fire cds-popover-closed event when focus moves to trigger', async () => {
    const el = await fixture(html`
      <cds-popover open id="popover">
        <button id="trigger" type="button">Test</button>
        <cds-popover-content>
          <button id="inside">Inside</button>
        </cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;
    const inside = el.querySelector('#inside');
    const trigger = el.querySelector('#trigger');

    let eventFired = false;
    el.addEventListener('cds-popover-closed', () => {
      eventFired = true;
    });

    // Focus inside first, then move focus to trigger
    inside.focus();
    await el.updateComplete;
    trigger.focus();

    await el.updateComplete;
    expect(eventFired).to.be.false;
  });

  it('closes on focusout when focus moves outside', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content>
            <button id="inside">Inside</button>
          </cds-popover-content>
        </cds-popover>
        <button id="outside"></button>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const inside = popover.querySelector('#inside');
    const outside = el.querySelector('#outside');

    expect(popover.hasAttribute('open')).to.be.true;

    // focus the inside button first
    inside.focus();
    await el.updateComplete;

    // tab to the outside button
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;

    // popover should close and outside button should receive focus
    expect(popover.hasAttribute('open')).to.be.false;
    expect(document.activeElement).to.equal(outside);
  });

  it('should allow preventing close via beingclosed event', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content>
            <button id="inside">Inside</button>
          </cds-popover-content>
        </cds-popover>
        <button id="outside"></button>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const inside = popover.querySelector('#inside');
    const outside = el.querySelector('#outside');

    let beingClosedEventFired = false;
    popover.addEventListener('cds-popover-beingclosed', (event) => {
      beingClosedEventFired = true;
      event.preventDefault();
    });

    expect(popover.hasAttribute('open')).to.be.true;

    // Focus the inside button first
    inside.focus();
    await el.updateComplete;

    // Tab to the outside button
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;

    // Event should have fired but popover should still be open
    expect(beingClosedEventFired).to.be.true;
    expect(popover.hasAttribute('open')).to.be.true;
    expect(document.activeElement).to.equal(outside);
  });

  it('closes when pressing Escape while focus is inside the popover content', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content>
            <button id="inside">Inside</button>
          </cds-popover-content>
        </cds-popover>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const trigger = popover.querySelector('#trigger');
    const inside = popover.querySelector('#inside');

    let eventFired = false;
    popover.addEventListener('cds-popover-closed', () => {
      eventFired = true;
    });

    expect(popover.hasAttribute('open')).to.be.true;

    inside.focus();
    await el.updateComplete;

    await sendKeys({ press: 'Escape' });
    await el.updateComplete;

    expect(eventFired).to.be.true;
    expect(popover.hasAttribute('open')).to.be.false;

    // focus should return to trigger
    expect(document.activeElement).to.equal(trigger);
  });

  it('does NOT close when pressing Escape while the trigger is focused', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const trigger = popover.querySelector('#trigger');

    expect(popover.hasAttribute('open')).to.be.true;

    trigger.focus();
    await el.updateComplete;

    await sendKeys({ press: 'Escape' });
    await el.updateComplete;

    expect(popover.hasAttribute('open')).to.be.true;

    // focus should remain on trigger
    expect(document.activeElement).to.equal(trigger);
  });

  it('does NOT close when a control inside the content handles Escape via preventDefault', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="popover">
          <button id="trigger" type="button">Test</button>
          <cds-popover-content>
            <button id="inside">Inside</button>
          </cds-popover-content>
        </cds-popover>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#popover');
    const inside = popover.querySelector('#inside');

    inside.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
      }
    });

    inside.focus();
    await el.updateComplete;

    await sendKeys({ press: 'Escape' });
    await el.updateComplete;

    expect(popover.hasAttribute('open')).to.be.true;
  });

  it('only closes the innermost popover when nested and pressing Escape', async () => {
    const el = await fixture(html`
      <div>
        <cds-popover open id="outer">
          <button id="outer-trigger" type="button">Outer</button>
          <cds-popover-content>
            <cds-popover open id="inner">
              <button id="inner-trigger" type="button">Inner</button>
              <cds-popover-content>
                <button id="inner-button">Inner button</button>
              </cds-popover-content>
            </cds-popover>
          </cds-popover-content>
        </cds-popover>
      </div>
    `);

    await el.updateComplete;
    const outer = el.querySelector('#outer');
    const inner = el.querySelector('#inner');
    const innerButton = el.querySelector('#inner-button');

    innerButton.focus();
    await el.updateComplete;

    await sendKeys({ press: 'Escape' });
    await el.updateComplete;

    expect(inner.hasAttribute('open')).to.be.false;
    expect(outer.hasAttribute('open')).to.be.true;
  });

  it('should properly handle keyboard nav within elements inside popover', async () => {
    const el = await fixture(html`
      <cds-popover open id="popover">
        <button id="trigger" type="button">Test</button>
        <cds-popover-content>
          <button id="first">First</button>
          <button id="second">Second</button>
        </cds-popover-content>
      </cds-popover>
    `);

    await el.updateComplete;

    const first = el.querySelector('#first');
    const second = el.querySelector('#second');

    expect(el.hasAttribute('open')).to.be.true;

    // Focus first button and tab to second button
    first.focus();
    await el.updateComplete;
    expect(document.activeElement).to.equal(first);

    await sendKeys({ press: 'Tab' });
    await el.updateComplete;

    // Popover should remain open and second button should be focused
    expect(el.hasAttribute('open')).to.be.true;
    expect(document.activeElement).to.equal(second);

    // Press Enter key while focused on the second button
    await sendKeys({ press: 'Enter' });
    await el.updateComplete;

    // _tabKeyPressed flag should update to false so focusout (if fired) will return early and popover will remain open
    expect(el.hasAttribute('open')).to.be.true;
    expect(document.activeElement).to.equal(second);

    // Click Tab key, the _tabKeyPressed flag will be true and popover will close
    await sendKeys({ press: 'Tab' });
    await el.updateComplete;
    expect(el.hasAttribute('open')).to.be.false;
  });
});

describe('cds-popover autoAlignBoundary', () => {
  it('should use viewport rect as default boundary when autoAlignBoundary is not defined', async () => {
    const el = await fixture(html`
      <div
        style="position: relative; width: 200px; height: 200px; overflow: hidden;">
        <cds-popover open autoalign id="test-popover">
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
      </div>
    `);

    await el.updateComplete;
    const popover = el.querySelector('#test-popover');
    await popover.updateComplete;

    // When autoAlignBoundary is not set, a Rect calculated from the Visual Viewport API
    // or window dimensions should be used as the boundary
    const resolvedBoundary = popover._resolveAutoAlignBoundary();

    // Verify it returns a Rect object with the expected properties
    expect(resolvedBoundary).to.be.an('object');
    expect(resolvedBoundary).to.have.property('x').that.is.a('number');
    expect(resolvedBoundary).to.have.property('y').that.is.a('number');
    expect(resolvedBoundary).to.have.property('width').that.is.a('number');
    expect(resolvedBoundary).to.have.property('height').that.is.a('number');
  });
});

describe('cds-popover autoalign with a forwarded trigger slot', () => {
  it('should position against the real trigger, not the forwarding <slot>', async () => {
    // Mirrors components such as `cds-coachmark` that re-slot their trigger:
    // the popover's first assigned element is a `<slot>`, not the trigger.
    const host = await fixture(html`
      <div style="padding: 200px;">
        <div id="host">
          <button type="button" slot="trigger">Trigger</button>
        </div>
      </div>
    `);
    const hostEl = host.querySelector('#host');
    hostEl.attachShadow({ mode: 'open' }).innerHTML = `
      <cds-popover open autoalign align="bottom">
        <slot name="trigger"></slot>
        <cds-popover-content>Content</cds-popover-content>
      </cds-popover>
    `;
    const popover = hostEl.shadowRoot.querySelector('cds-popover');
    await popover.updateComplete;
    await nextFrame();
    await nextFrame();

    const content = popover
      .querySelector('cds-popover-content')
      .shadowRoot.querySelector('.cds--popover-content');
    const trigger = hostEl.querySelector('button').getBoundingClientRect();

    expect(content.style.visibility).to.equal('visible');
    expect(parseFloat(content.style.left)).to.be.greaterThan(0);
    expect(parseFloat(content.style.top)).to.be.greaterThan(trigger.top);
  });
});

describe('cds-popover autoalign default', () => {
  it('should default autoalign to true with enable-v12-release', async () => {
    const featureFlag = await fixture(html`
      <feature-flags enable-v12-release="true">
        <cds-popover>
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
      </feature-flags>
    `);
    const el = featureFlag.querySelector('cds-popover');

    await el.updateComplete;

    expect(el.autoalign).to.be.true;
    expect(el).to.have.attribute('autoalign');
    expect(el.querySelector('cds-popover-content').autoalign).to.be.true;
  });

  it('should keep autoalign disabled when set to false with enable-v12-release', async () => {
    const featureFlag = await fixture(html`
      <feature-flags enable-v12-release="true">
        <cds-popover .autoalign=${false}>
          <button type="button">Test</button>
          <cds-popover-content></cds-popover-content>
        </cds-popover>
      </feature-flags>
    `);
    const el = featureFlag.querySelector('cds-popover');

    await el.updateComplete;

    expect(el.autoalign).to.be.false;
    expect(el).to.not.have.attribute('autoalign');
    expect(el.querySelector('cds-popover-content').autoalign).to.not.be.true;
  });
});

describe('cds-popover anchor', () => {
  const template = (anchor) => html`
    <div style="padding: 200px;">
      <button id="anchor" type="button">Anchor</button>
      <button id="outside" type="button">Outside</button>
      <cds-popover open .anchor=${anchor} align="bottom">
        <cds-popover-content>
          <button id="inside" type="button">Inside</button>
        </cds-popover-content>
      </cds-popover>
    </div>
  `;

  const setup = async () => {
    const wrapper = await fixture(template(null));
    const popover = wrapper.querySelector('cds-popover');
    popover.anchor = wrapper.querySelector('#anchor');
    await popover.updateComplete;
    await nextFrame();
    await nextFrame();
    return { wrapper, popover, anchor: popover.anchor };
  };

  it('should position against the anchor without the autoalign property', async () => {
    const { popover, anchor } = await setup();
    const content = popover
      .querySelector('cds-popover-content')
      .shadowRoot.querySelector('.cds--popover-content');
    const anchorRect = anchor.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    expect(popover.autoalign).to.not.be.true;
    expect(content.style.visibility).to.equal('visible');
    // `style.top` is relative to the offset parent, so compare rendered boxes
    expect(contentRect.top).to.be.at.least(anchorRect.bottom);
  });

  it('should render the caret inside the content, as auto-align does', async () => {
    const { popover } = await setup();
    const popoverContent = popover.querySelector('cds-popover-content');
    const content = popoverContent.shadowRoot.querySelector(
      '.cds--popover-content'
    );

    expect(popoverContent.autoalign).to.be.true;
    expect(content.querySelector('.cds--popover-caret')).to.exist;
    expect(
      popoverContent.shadowRoot.querySelectorAll('.cds--popover-caret').length
    ).to.equal(1);
  });

  it('should not close when the anchor is clicked', async () => {
    const { popover, anchor } = await setup();

    anchor.click();
    await popover.updateComplete;

    expect(popover.open).to.be.true;
  });

  it('should close on a click outside of the popover and the anchor', async () => {
    const { wrapper, popover } = await setup();

    wrapper.querySelector('#outside').click();
    await popover.updateComplete;

    expect(popover.open).to.be.false;
  });

  // Closing on focusout only applies after a Tab keypress inside the popover.
  // Dispatch the events rather than pressing Tab, which would move real focus.
  const tabOutOfPopover = (popover, wrapper, relatedTarget) => {
    const inside = wrapper.querySelector('#inside');
    inside.focus();
    inside.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        composed: true,
      })
    );
    inside.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        composed: true,
        relatedTarget,
      })
    );
    return popover.updateComplete;
  };

  it('should not close when focus moves to the anchor', async () => {
    const { wrapper, popover, anchor } = await setup();

    await tabOutOfPopover(popover, wrapper, anchor);

    expect(popover.open).to.be.true;
  });

  it('should close when focus moves to an element that is not the anchor', async () => {
    const { wrapper, popover } = await setup();

    await tabOutOfPopover(popover, wrapper, wrapper.querySelector('#outside'));

    expect(popover.open).to.be.false;
  });

  it('should return focus to the anchor when Escape closes the popover', async () => {
    const { wrapper, popover, anchor } = await setup();
    wrapper.querySelector('#inside').focus();

    await sendKeys({ press: 'Escape' });
    await popover.updateComplete;

    expect(popover.open).to.be.false;
    expect(document.activeElement).to.equal(anchor);
  });

  it('should keep using the default slot when no anchor is set', async () => {
    const el = await fixture(html`
      <cds-popover open>
        <button id="trigger" type="button">Test</button>
        <cds-popover-content></cds-popover-content>
      </cds-popover>
    `);
    await el.updateComplete;

    expect(el.anchor).to.be.null;
    expect(el.querySelector('cds-popover-content').autoalign).to.not.be.true;
  });
});
