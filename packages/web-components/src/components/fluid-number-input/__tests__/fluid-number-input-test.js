/**
 * Copyright IBM Corp. 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/fluid-number-input/index.js';
import { fixture, html, expect, oneEvent } from '@open-wc/testing';

describe('<cds-number-input>', () => {
  it('should render a number input with correct type', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input label="Label"></cds-fluid-number-input>`
    );
    expect(el.shadowRoot.querySelector('input').type).to.equal('number');
  });

  it('should place custom class on host', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        class="custom-class"
        label="Label"></cds-fluid-number-input>`
    );
    expect(el.classList.contains('custom-class')).to.be.true;
  });

  it('should set min, max, step attributes', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        min="1"
        max="10"
        step="2"
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.min).to.equal('1');
    expect(input.max).to.equal('10');
    expect(input.step).to.equal('2');
  });

  it('should respect disabled and readonly attributes', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        disabled
        readonly
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(el.hasAttribute('disabled') || input.disabled).to.be.true;
    expect(el.hasAttribute('readonly') || input.readOnly).to.be.true;
  });

  it('should emit cds-number-input event with value and direction', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        value="5"
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');

    setTimeout(() => {
      input.value = '6';
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true })
      );
    });

    const event = await oneEvent(el, 'cds-number-input');
    expect(event).to.exist;
    expect(event.detail.value).to.equal('6');
    expect(event.detail.direction).to.equal('up');
  });

  // From React parity
  it('should show helper text and invalid text', async () => {
    const el = await fixture(html`
      <cds-fluid-number-input invalid label="Label">
        <span slot="invalid-text">Invalid</span>
      </cds-fluid-number-input>
    `);
    const invalid = el.querySelector('[slot="invalid-text"]');
    expect(invalid?.textContent).to.include('Invalid');
  });

  it('should increment and decrement using buttons', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        value="1"
        step="1"
        min="0"
        max="3"
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

    increment.click();
    await el.updateComplete;
    expect(input.value).to.equal('2');

    decrement.click();
    await el.updateComplete;
    expect(input.value).to.equal('1');
  });

  // Ensures step decimal precision works as expected
  it('should support decimal step values accurately', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        value="1.1"
        step="0.1"
        label="Decimal"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    const [, increment] = el.shadowRoot.querySelectorAll('button');

    increment.click();
    await el.updateComplete;
    expect(input.value).to.equal('1.2');
  });

  it('should respect allow-empty attribute', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        allow-empty
        value=""
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('');
  });

  it('should hide the steppers when hide-steppers is set', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        hide-steppers
        label="No steppers"></cds-fluid-number-input>`
    );
    const buttons = el.shadowRoot.querySelectorAll('button');
    expect(buttons.length).to.equal(0);
  });

  it('should hide label visually when hide-label is set', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        hide-label
        label="Hidden label"></cds-fluid-number-input>`
    );
    const label = el.shadowRoot.querySelector('label');
    const classList = label?.classList || [];
    expect(
      Array.from(classList).some((cls) => cls.includes('--visually-hidden'))
    ).to.be.true;
  });

  it('should respect autocomplete attribute', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        autocomplete="on"
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.autocomplete).to.equal('on');
  });

  // Checks native input event handling
  it('should emit input and blur events from inner input', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');

    let inputFired = false;
    let blurFired = false;

    input.addEventListener('input', () => (inputFired = true));
    input.addEventListener('blur', () => (blurFired = true));

    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));

    expect(inputFired).to.be.true;
    expect(blurFired).to.be.true;
  });

  it('should not set disallowed role or aria-atomic on inner input and should be accessible', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.hasAttribute('role')).to.be.false;
    expect(input.hasAttribute('aria-atomic')).to.be.false;
    await expect(el).to.be.accessible();
  });

  it('should disable step buttons when disabled', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        disabled
        label="Label"></cds-fluid-number-input>`
    );
    const buttons = el.shadowRoot.querySelectorAll('button');
    buttons.forEach((btn) => expect(btn.disabled).to.be.true);
  });

  it('should apply aria-labels to step buttons', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input label="Label"></cds-fluid-number-input>`
    );
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');
    expect(decrement.getAttribute('aria-label')).to.equal(
      'decrease number input'
    );
    expect(increment.getAttribute('aria-label')).to.equal(
      'increase number input'
    );
  });

  it('should render defaultValue when value is not set', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        default-value="42"
        label="Label"></cds-fluid-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('42');
  });

  it('should apply custom assistive text for step buttons', async () => {
    const el = await fixture(
      html`<cds-fluid-number-input
        increment-button-assistive-text="More"
        decrement-button-assistive-text="Less"
        label="Label"></cds-fluid-number-input>`
    );
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');
    expect(decrement.getAttribute('aria-label')).to.equal('Less');
    expect(increment.getAttribute('aria-label')).to.equal('More');
  });
});
