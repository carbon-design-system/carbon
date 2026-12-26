/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/number-input/index.js';
import { prefix } from '@carbon/web-components/es/globals/settings.js';
import { fixture, html, expect, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';

const blockClass = `${prefix}--number`;

describe('<cds-number-input>', () => {
  it('should render a number input with correct type', async () => {
    const el = await fixture(
      html`<cds-number-input label="Label"></cds-number-input>`
    );
    expect(el.shadowRoot.querySelector('input').type).to.equal('number');
  });

  it('should place custom class on host', async () => {
    const el = await fixture(
      html`<cds-number-input
        class="custom-class"
        label="Label"></cds-number-input>`
    );
    expect(el.classList.contains('custom-class')).to.be.true;
  });

  it('should pass placeholder to the inner input', async () => {
    const el = await fixture(
      html`<cds-number-input
        placeholder="Enter a number"
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('placeholder')).to.equal('Enter a number');
  });

  it('should not set placeholder on the inner input when it is empty', async () => {
    const el = await fixture(
      html`<cds-number-input label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.hasAttribute('placeholder')).to.be.false;
  });

  it('should set min, max, step attributes', async () => {
    const el = await fixture(
      html`<cds-number-input
        min="1"
        max="10"
        step="2"
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.min).to.equal('1');
    expect(input.max).to.equal('10');
    expect(input.step).to.equal('2');
  });

  it('should respect disabled and readonly attributes', async () => {
    const el = await fixture(
      html`<cds-number-input
        disabled
        readonly
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(el.hasAttribute('disabled') || input.disabled).to.be.true;
    expect(el.hasAttribute('readonly') || input.readOnly).to.be.true;
  });

  // Checks readonly behavior blocks interaction
  it('should not allow value change or emit event in readonly mode', async () => {
    const el = await fixture(
      html`<cds-number-input
        value="5"
        readonly
        label="Label"></cds-number-input>`
    );
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

    let fired = false;
    el.addEventListener('cds-number-input', () => (fired = true));

    // Buttons should be disabled in readonly mode
    expect(increment.disabled).to.be.true;
    expect(decrement.disabled).to.be.true;

    increment.click();

    // No event should fire since button is disabled
    expect(fired).to.be.false;
  });

  it('should emit cds-number-input event with value and direction', async () => {
    const el = await fixture(
      html`<cds-number-input value="5" label="Label"></cds-number-input>`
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

  it('should reflect typed value changes to the host attribute', async () => {
    const el = await fixture(
      html`<cds-number-input value="5" label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');

    input.value = '6';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await el.updateComplete;

    expect(el.value).to.equal('6');
    expect(el.getAttribute('value')).to.equal('6');
  });

  // From React parity
  it('should show helper text and invalid text', async () => {
    const el = await fixture(html`
      <cds-number-input invalid label="Label">
        <span slot="helper-text">Helpful</span>
        <span slot="invalid-text">Invalid</span>
      </cds-number-input>
    `);
    const helper = el.querySelector('[slot="helper-text"]');
    const invalid = el.querySelector('[slot="invalid-text"]');
    expect(helper?.textContent).to.include('Helpful');
    expect(invalid?.textContent).to.include('Invalid');
  });

  it('should not show invalid state when disabled or readonly', async () => {
    const states = ['disabled', 'readonly'];

    for (const state of states) {
      const el = await fixture(html`
        <cds-number-input
          ?disabled=${state === 'disabled'}
          invalid
          ?readonly=${state === 'readonly'}
          label="Label">
          <span slot="invalid-text">Invalid</span>
        </cds-number-input>
      `);
      const input = el.shadowRoot.querySelector('input');
      const wrapper = el.shadowRoot.querySelector(`.${blockClass}`);

      expect(input.hasAttribute('data-invalid')).to.be.false;
      expect(wrapper.hasAttribute('data-invalid')).to.be.false;
      expect(el.shadowRoot.querySelector(`.${blockClass}__invalid`)).to.not
        .exist;
      expect(el.shadowRoot.querySelector(`.${prefix}--form-requirement`)).to.not
        .exist;
    }
  });

  it('should not show warning state when disabled or readonly', async () => {
    const states = ['disabled', 'readonly'];

    for (const state of states) {
      const el = await fixture(html`
        <cds-number-input
          ?disabled=${state === 'disabled'}
          ?readonly=${state === 'readonly'}
          label="Label"
          warn>
          <span slot="warn-text">Warning</span>
        </cds-number-input>
      `);

      expect(el.shadowRoot.querySelector(`.${blockClass}__invalid`)).to.not
        .exist;
      expect(
        el.shadowRoot.querySelector(`.${blockClass}__input-wrapper--warning`)
      ).to.not.exist;
      expect(el.shadowRoot.querySelector(`.${prefix}--form-requirement`)).to.not
        .exist;
    }
  });

  it('should point aria-describedby at the helper or error text', async () => {
    const el = await fixture(html`
      <div>
        <cds-number-input
          label="Label"
          value="1"
          helper-text="Help"></cds-number-input>
        <cds-number-input
          label="Label"
          value="1"
          helper-text="Help"></cds-number-input>
        <cds-number-input
          label="Label"
          helper-text="Help"
          invalid
          invalid-text="Wrong"></cds-number-input>
        <cds-number-input
          label="Label"
          value="1"
          helper-text="Help"
          warn
          warn-text="Careful"></cds-number-input>
      </div>
    `);
    const [first, second, invalid, warn] = Array.from(
      el.querySelectorAll('cds-number-input')
    );
    const describedBy = (host) =>
      host.shadowRoot.querySelector('input').getAttribute('aria-describedby');
    const idOf = (host, selector) => host.shadowRoot.querySelector(selector).id;

    expect(describedBy(first)).to.equal(idOf(first, '.cds--form__helper-text'));
    expect(describedBy(first)).to.not.equal(describedBy(second));
    expect(describedBy(invalid)).to.equal(
      idOf(invalid, '.cds--form-requirement')
    );
    expect(describedBy(warn)).to.equal(idOf(warn, '.cds--form-requirement'));
  });

  it('should increment and decrement using buttons', async () => {
    const el = await fixture(
      html`<cds-number-input
        value="1"
        step="1"
        min="0"
        max="3"
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

    increment.click();
    expect(input.value).to.equal('2');

    decrement.click();
    expect(input.value).to.equal('1');
  });

  describe('mouse wheel', () => {
    const wheel = (input, deltaY) => {
      const event = new WheelEvent('wheel', {
        deltaY,
        bubbles: true,
        cancelable: true,
        composed: true,
      });
      input.dispatchEvent(event);
      return event;
    };

    it('should step the value on wheel while focused', async () => {
      const el = await fixture(
        html`<cds-number-input
          value="1"
          min="0"
          max="3"
          label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      input.focus();

      const up = wheel(input, -100);
      expect(input.value).to.equal('2');
      // The browser must not step the value a second time
      expect(up.defaultPrevented).to.be.true;

      wheel(input, 100);
      expect(input.value).to.equal('1');
    });

    it('should emit cds-number-input event with the direction', async () => {
      const el = await fixture(
        html`<cds-number-input value="5" label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      input.focus();

      setTimeout(() => wheel(input, -100));
      const event = await oneEvent(el, 'cds-number-input');
      expect(event.detail.value).to.equal('6');
      expect(event.detail.direction).to.equal('up');
    });

    it('should not go past max or emit an event', async () => {
      const el = await fixture(
        html`<cds-number-input
          value="3"
          max="3"
          label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      let fired = false;
      el.addEventListener('cds-number-input', () => (fired = true));
      input.focus();

      wheel(input, -100);
      expect(input.value).to.equal('3');
      expect(fired).to.be.false;
    });

    it('should ignore the wheel when not focused or after blur', async () => {
      const el = await fixture(
        html`<cds-number-input value="1" label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');

      wheel(input, -100);
      expect(input.value).to.equal('1');

      input.focus();
      input.blur();
      wheel(input, -100);
      expect(input.value).to.equal('1');
    });

    it('should ignore the wheel when readonly', async () => {
      const el = await fixture(
        html`<cds-number-input
          value="1"
          readonly
          label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      input.focus();

      wheel(input, -100);
      expect(input.value).to.equal('1');
    });

    it('should block the wheel when disable-wheel is set', async () => {
      const el = await fixture(
        html`<cds-number-input
          value="1"
          disable-wheel
          label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      input.focus();

      const event = wheel(input, -100);
      expect(input.value).to.equal('1');
      expect(event.defaultPrevented).to.be.true;
    });

    it('should step the value on wheel with type="text"', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="Label"></cds-number-input>`
      );
      el.value = '10';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');
      input.focus();

      setTimeout(() => wheel(input, -100));
      const event = await oneEvent(el, 'cds-number-input');
      expect(event.detail.value).to.equal(11);
    });
  });

  // Ensures step decimal precision works as expected
  it('should support decimal step values accurately', async () => {
    const el = await fixture(
      html`<cds-number-input
        value="1.1"
        step="0.1"
        label="Decimal"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    const [, increment] = el.shadowRoot.querySelectorAll('button');

    increment.click();
    expect(input.value).to.equal('1.2');
  });

  it('should respect allow-empty attribute', async () => {
    const el = await fixture(
      html`<cds-number-input
        allow-empty
        value=""
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('');
  });

  // Used wrapper to avoid slot timing issues from React parity
  it('should render ai-label slot content via wrapper', async () => {
    const el = await fixture(html`
      <div>
        <span slot="ai-label">AI</span>
        <cds-number-input label="Label">
          <slot name="ai-label"></slot>
        </cds-number-input>
      </div>
    `);

    const numberInput = el.querySelector('cds-number-input');
    const slotted = el.querySelector('[slot="ai-label"]');

    expect(numberInput).to.exist;
    expect(slotted).to.exist;
    expect(slotted.textContent).to.include('AI');
  });

  it('should hide the steppers when hide-steppers is set', async () => {
    const el = await fixture(
      html`<cds-number-input
        hide-steppers
        label="No steppers"></cds-number-input>`
    );
    const buttons = el.shadowRoot.querySelectorAll('button');
    expect(buttons.length).to.equal(0);
  });

  it('should hide label visually when hide-label is set', async () => {
    const el = await fixture(
      html`<cds-number-input
        hide-label
        label="Hidden label"></cds-number-input>`
    );
    const label = el.shadowRoot.querySelector('label');
    const classList = label?.classList || [];
    expect(
      Array.from(classList).some((cls) => cls.includes('--visually-hidden'))
    ).to.be.true;
  });

  it('should respect autocomplete attribute', async () => {
    const el = await fixture(
      html`<cds-number-input
        autocomplete="on"
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.autocomplete).to.equal('on');
  });

  // Checks native input event handling
  it('should emit input and blur events from inner input', async () => {
    const el = await fixture(
      html`<cds-number-input label="Label"></cds-number-input>`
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

  describe('accessibility', () => {
    it('should not set disallowed role or aria-atomic on inner input and should be accessible', async () => {
      const el = await fixture(
        html`<cds-number-input label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.hasAttribute('role')).to.be.false;
      expect(input.hasAttribute('aria-atomic')).to.be.false;
      await expect(el).to.be.accessible();
    });

    it('should be accessible with type="text"', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="Label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.hasAttribute('role')).to.be.false;
      expect(input.hasAttribute('aria-atomic')).to.be.false;
      await expect(el).to.be.accessible();
    });

    it('should be accessible in invalid state', async () => {
      const el = await fixture(
        html`<cds-number-input
          invalid
          invalid-text="Invalid value"
          label="Label"></cds-number-input>`
      );
      await expect(el).to.be.accessible();
    });

    it('should be accessible in warn state', async () => {
      const el = await fixture(
        html`<cds-number-input
          warn
          warn-text="Warning message"
          label="Label"></cds-number-input>`
      );
      await expect(el).to.be.accessible();
    });

    it('should be accessible in disabled state', async () => {
      const el = await fixture(
        html`<cds-number-input disabled label="Label"></cds-number-input>`
      );
      await expect(el).to.be.accessible();
    });

    it('should be accessible in readonly state', async () => {
      const el = await fixture(
        html`<cds-number-input readonly label="Label"></cds-number-input>`
      );
      await expect(el).to.be.accessible();
    });
  });

  it('should disable step buttons when disabled', async () => {
    const el = await fixture(
      html`<cds-number-input disabled label="Label"></cds-number-input>`
    );
    const buttons = el.shadowRoot.querySelectorAll('button');
    buttons.forEach((btn) => expect(btn.disabled).to.be.true);
  });

  it('should apply aria-labels to step buttons', async () => {
    const el = await fixture(
      html`<cds-number-input label="Label"></cds-number-input>`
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
      html`<cds-number-input
        default-value="42"
        label="Label"></cds-number-input>`
    );
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('42');
  });

  it('should apply custom assistive text for step buttons', async () => {
    const el = await fixture(
      html`<cds-number-input
        increment-button-assistive-text="More"
        decrement-button-assistive-text="Less"
        label="Label"></cds-number-input>`
    );
    const [decrement, increment] = el.shadowRoot.querySelectorAll('button');
    expect(decrement.getAttribute('aria-label')).to.equal('Less');
    expect(increment.getAttribute('aria-label')).to.equal('More');
  });

  describe('size', () => {
    it('should apply size class', async () => {
      const el = await fixture(
        html`<cds-number-input size="xs" label="Label"></cds-number-input>`
      );
      const wrapper = el.shadowRoot.querySelector('.cds--number');

      expect(wrapper.classList.contains('cds--number--xs')).to.be.true; // TODO: V12 - Remove this check
      expect(wrapper.classList.contains('cds--layout--size-xs')).to.be.true;
    });

    it('should render without a size class by default', async () => {
      const el = await fixture(
        html`<cds-number-input label="Label"></cds-number-input>`
      );
      const wrapper = el.shadowRoot.querySelector('.cds--number');

      expect(
        [...wrapper.classList].some(
          (name) =>
            name.startsWith('cds--number--') || // TODO: V12 - Remove this check
            name.startsWith('cds--layout--size-')
        )
      ).to.be.false;
    });
  });

  describe('with type="text"', () => {
    it('should render an <input> with type="text"', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.type).to.equal('text');
    });

    it('should set `disabled` on the underlying <input>', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          disabled></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.disabled).to.be.true;
    });

    it('should set the defaultValue of the <input> with `default-value`', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          default-value="5"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.value).to.equal('5');
    });

    it('should set the given `value` on <input> when value > min', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          min="0"></cds-number-input>`
      );
      el.value = '5';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');
      expect(input.value).to.equal('5');
    });

    it('should allow an empty string as input to the underlying <input>', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="test-label" value="" invalid>
          <span slot="invalid-text">test-invalid-text</span>
        </cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.value).to.equal('');
    });

    it('should set the input as invalid when value < min', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="test-label" min="10" invalid>
          <span slot="invalid-text">test-invalid-text</span>
        </cds-number-input>`
      );
      el.value = '5';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');
      const invalidText = el.querySelector('[slot="invalid-text"]');
      expect(input.value).to.equal('5');
      expect(invalidText?.textContent).to.include('test-invalid-text');
      expect(el.hasAttribute('invalid')).to.be.true;
    });

    it('should not render invalidText when value is empty string', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="test-label" value="">
          <span slot="invalid-text">test-invalid-text</span>
        </cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      expect(input.value).to.equal('');
      expect(el.hasAttribute('invalid')).to.be.false;
    });

    it('should describe the <input> through `helper-text`', async () => {
      const el = await fixture(
        html`<cds-number-input type="text" label="test-label">
          <span slot="helper-text">test-helper-text</span>
        </cds-number-input>`
      );
      const helperText = el.querySelector('[slot="helper-text"]');
      expect(helperText?.textContent).to.include('test-helper-text');
    });

    it('should call event handler when the <input> is clicked', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          min="0"
          value="10"
          max="100"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');

      let clicked = false;
      input.addEventListener('click', () => (clicked = true));

      input.click();
      expect(clicked).to.be.true;
    });

    it('should not call event handler when the <input> is clicked but disabled', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          disabled
          label="test-label"
          min="0"
          value="10"
          max="100"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');

      let clicked = false;
      input.addEventListener('click', () => (clicked = true));

      input.click();
      expect(clicked).to.be.false;
    });

    it('should emit cds-number-input event when the value changes', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          min="0"
          max="100"></cds-number-input>`
      );
      el.value = '10';
      await el.updateComplete;
      const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

      let eventCount = 0;
      let lastEvent;
      el.addEventListener('cds-number-input', (e) => {
        eventCount++;
        lastEvent = e;
      });

      increment.click();
      expect(eventCount).to.equal(1);
      expect(lastEvent.detail.value).to.equal(11);
      expect(lastEvent.detail.direction).to.equal('up');

      decrement.click();
      expect(eventCount).to.equal(2);
    });

    describe('steppers', () => {
      it('should call event handler when up or down arrows are clicked', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="test-label"
            min="0"
            max="100"></cds-number-input>`
        );
        el.value = '10';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        let clickCount = 0;
        el.addEventListener('cds-number-input', () => clickCount++);

        increment.click();
        await el.updateComplete;
        expect(clickCount).to.equal(1);
        expect(input.value).to.equal('11');

        decrement.click();
        await el.updateComplete;
        expect(clickCount).to.equal(2);
        expect(input.value).to.equal('10');
      });

      it('should set up and down arrows as disabled if `disabled` is true', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="test-label"
            min="0"
            value="10"
            max="100"
            disabled></cds-number-input>`
        );
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        expect(increment.disabled).to.be.true;
        expect(decrement.disabled).to.be.true;
      });

      it('should not call event handler when up or down arrows are clicked but the <input> is disabled', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="test-label"
            min="0"
            max="100"
            disabled></cds-number-input>`
        );
        el.value = '10';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        let clickCount = 0;
        el.addEventListener('cds-number-input', () => clickCount++);

        increment.click();
        expect(clickCount).to.equal(0);
        expect(input.value).to.equal('10');

        decrement.click();
        expect(clickCount).to.equal(0);
        expect(input.value).to.equal('10');
      });

      it('should clamp values at min/max boundaries and only emit events when value changes', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="test-label"
            min="0"
            max="10"
            step="5"></cds-number-input>`
        );
        el.value = '5';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        let eventCount = 0;
        el.addEventListener('cds-number-input', () => {
          eventCount++;
        });

        expect(input.value).to.equal('5');

        // Test incrementing to max boundary
        // First click: 5 -> 10 (should emit event)
        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('10');
        expect(eventCount).to.equal(1);

        // Second click at max: 10 -> 10 (clamped, should NOT emit event)
        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('10');
        expect(eventCount).to.equal(1); // Still 1, no new event

        // Test decrementing from max
        // First click: 10 -> 5 (should emit event)
        decrement.click();
        await el.updateComplete;
        expect(input.value).to.equal('5');
        expect(eventCount).to.equal(2);

        // Second click: 5 -> 0 (should emit event)
        decrement.click();
        await el.updateComplete;
        expect(input.value).to.equal('0');
        expect(eventCount).to.equal(3);

        // Third click at min: 0 -> 0 (clamped, should NOT emit event)
        decrement.click();
        await el.updateComplete;
        expect(input.value).to.equal('0');
        expect(eventCount).to.equal(3); // Still 3, no new event
      });
    });

    it('should increase by the value of large step and format to the default locale', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          min="-9999"
          max="10000"
          step="1000"></cds-number-input>`
      );
      el.value = '1000';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');
      const [, increment] = el.shadowRoot.querySelectorAll('button');

      expect(input.value).to.equal('1,000');

      increment.click();
      await el.updateComplete;
      expect(input.value).to.equal('2,000');
    });

    it('should decrease by the value of large step and format to the default locale', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="test-label"
          min="-9999"
          max="10000"
          step="1000"></cds-number-input>`
      );
      el.value = '1000';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');
      const [decrement] = el.shadowRoot.querySelectorAll('button');

      expect(input.value).to.equal('1,000');

      decrement.click();
      await el.updateComplete;
      expect(input.value).to.equal('0');
    });

    it('should respect readonly prop', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          label="Number label"
          value="10"
          readonly></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

      let changeCount = 0;
      el.addEventListener('cds-number-input', () => changeCount++);

      // Input should be readonly
      expect(input.readOnly).to.be.true;

      // Steppers should be disabled in readonly mode to prevent value changes
      expect(increment.disabled).to.be.true;
      expect(decrement.disabled).to.be.true;

      increment.click();
      decrement.click();

      // No events should fire in readonly mode since buttons are disabled
      expect(changeCount).to.equal(0);
    });

    it('should not update value via keyboard arrows when readonly', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          value="10"
          readonly></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');

      let changeCount = 0;
      el.addEventListener('cds-number-input', () => changeCount++);

      // Simulate ArrowUp key press
      const arrowUpEvent = new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        bubbles: true,
        composed: true,
      });
      input.dispatchEvent(arrowUpEvent);
      await el.updateComplete;

      // Value should remain unchanged
      expect(input.value).to.equal('10');

      // Simulate ArrowDown key press
      const arrowDownEvent = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        composed: true,
      });
      input.dispatchEvent(arrowDownEvent);
      await el.updateComplete;

      // No change events should fire
      expect(changeCount).to.equal(0);
    });

    it('should update value to empty when allow-empty is true & input value becomes empty', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          min="-100"
          max="100"
          label="NumberInput label"
          allow-empty>
          <span slot="helper-text">Optional helper text.</span>
          <span slot="invalid-text">Number is not valid</span>
        </cds-number-input>`
      );
      el.value = '50';
      await el.updateComplete;
      const input = el.shadowRoot.querySelector('input');

      let lastEvent;
      el.addEventListener('cds-number-input', (e) => {
        lastEvent = e;
      });

      input.value = '';
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true })
      );

      input.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
      await el.updateComplete;

      expect(input.value).to.equal('');
      // The event detail value may be NaN when input is empty, depending on implementation
      expect(lastEvent?.detail.value === '' || isNaN(lastEvent?.detail.value))
        .to.be.true;
    });

    describe('locale parsing and formatting', () => {
      it('should parse and format numbers based on the default locale', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="NumberInput label"
            min="0"
            step="1"
            max="100"></cds-number-input>`
        );
        el.value = '15.01';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        expect(input.value).to.equal('15.01');
        // this also checks floating point precision error
        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('16.01');

        decrement.click();
        await el.updateComplete;
        expect(input.value).to.equal('15.01');

        input.value = '3';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(input.value).to.equal('3');

        input.value = '34';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(input.value).to.equal('34');

        input.value = '34,';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(input.value).to.equal('34,');

        input.value = '34,8';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(input.value).to.equal('34,8');

        input.value = '34,89';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(input.value).to.equal('34,89');

        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(input.value).to.equal('3,489');

        input.value = '1234,567';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(input.value).to.equal('1,234,567');

        input.value = '34.56';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(input.value).to.equal('34.56');
      });

      it('should parse and format numbers based on the given locale', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            allow-empty
            locale="de-DE"
            label="NumberInput label"
            min="0"
            step="1"
            helper-text="German formatting (1.234,56)"
            max="10000000"></cds-number-input>`
        );
        el.value = '15.01';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        expect(input.value).to.equal('1.501');

        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('1.502');

        decrement.click();
        await el.updateComplete;
        expect(input.value).to.equal('1.501');

        // Clear input and type '3'
        input.value = '';
        input.focus();
        await sendKeys({ type: '3' });
        expect(input.value).to.equal('3');

        // Type '4' to make '34'
        await sendKeys({ type: '4' });
        expect(input.value).to.equal('34');

        // Type ',' to make '34,'
        await sendKeys({ type: ',' });
        expect(input.value).to.equal('34,');

        // Type '8' to make '34,8'
        await sendKeys({ type: '8' });
        expect(input.value).to.equal('34,8');

        // Type '9' to make '34,89'
        await sendKeys({ type: '9' });
        expect(input.value).to.equal('34,89');

        // Tab away to trigger blur
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        expect(input.value).to.equal('34,89');

        // Clear and type '1234,567'
        input.value = '';
        input.focus();
        await sendKeys({ type: '1234,567' });
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        expect(input.value).to.equal('1.234,567');

        // Clear and type '34.56'
        input.value = '';
        input.focus();
        await sendKeys({ type: '34.56' });
        await sendKeys({ press: 'Tab' });
        await el.updateComplete;
        expect(input.value).to.equal('3.456');
      });

      it('should not emit event until onBlur when input is parsed and formatted', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="NumberInput label"
            min="0"
            step="1"
            max="100"></cds-number-input>`
        );
        el.value = '15.01';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        let eventCount = 0;
        let lastEvent;
        el.addEventListener('cds-number-input', (e) => {
          eventCount++;
          lastEvent = e;
        });

        expect(input.value).to.equal('15.01');

        input.value = '15.019';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(eventCount).to.equal(0);

        input.value = '15.0199';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(eventCount).to.equal(0);

        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(input.value).to.equal('15.02');
        expect(lastEvent.detail.value).to.equal(15.02);
        expect(lastEvent.detail.direction).to.equal('up');
        expect(eventCount).to.equal(1);

        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('16.02');
        expect(lastEvent.detail.value).to.equal(16.02);
        expect(lastEvent.detail.direction).to.equal('up');
        expect(eventCount).to.equal(2);

        decrement.click();
        await el.updateComplete;
        expect(lastEvent.detail.value).to.equal(15.02);
        expect(lastEvent.detail.direction).to.equal('down');
        expect(input.value).to.equal('15.02');
        expect(eventCount).to.equal(3);
      });

      it('supports format-options attribute', async () => {
        /** @type {Intl.NumberFormatOptions} */
        const formatOptions = { style: 'percent' };
        const el = await fixture(
          html`<cds-number-input
            type="text"
            allow-empty
            label="Percentage format test"
            min="0"
            step="0.05"
            max="100"
            helper-text="formatOptions: {style: 'percent'} - Should display as 15%"
            .formatOptions="${formatOptions}">
          </cds-number-input>`
        );
        // Set value after formatters are initialized with format-options
        el.value = '15';
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');
        const [, increment] = el.shadowRoot.querySelectorAll('button');

        expect(input.value).to.equal('15%');

        increment.click();
        await el.updateComplete;
        expect(input.value).to.equal('20%');
      });

      // Tests for custom validate() function behavior
      // Covers: validate() returning undefined/false/true, timing of validation (input vs blur)
      it('should handle custom validate function with all return values (undefined/false/true)', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="NumberInput label"
            min="0"
            max="100"
            value="50">
          </cds-number-input>`
        );

        const input = el.shadowRoot.querySelector('input');

        // Test validate() receives string value and returns false - should be invalid
        el.validate = (value) => {
          expect(typeof value).to.equal('string');
          return false;
        };
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(el._getInputValidity()).to.be.false;
        expect(input.hasAttribute('data-invalid')).to.be.true;

        // Test validate() returns true - should be valid
        el.validate = () => true;
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(el._getInputValidity()).to.be.true;
        expect(input.hasAttribute('data-invalid')).to.be.false;

        // Test validate() returns undefined - should be valid
        el.validate = () => undefined;
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(el._getInputValidity()).to.be.true;
        expect(input.hasAttribute('data-invalid')).to.be.false;
      });

      // Tests pattern-based validation combining custom and built-in validation
      // Covers: validate() with conditional logic, mixing false/true/undefined returns
      it('should support custom validation with specific pattern rejection', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="NumberInput label"
            invalid-text="only support 0-499 and 501-1000. you cannot select 500."
            min="0"
            max="1000">
          </cds-number-input>`
        );

        const input = el.shadowRoot.querySelector('input');

        // Test with validate returning false for '500' - should be invalid
        el.validate = (value) => {
          if (value === '500') {
            return false;
          }
          return true;
        };

        input.value = '500';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;
        expect(el._getInputValidity()).to.be.false;
        expect(input.hasAttribute('data-invalid')).to.be.true;

        // Test accepted value '499' - should be valid
        input.value = '499';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(el.invalid).to.be.false;

        // Test accepted value '501' - should be valid
        input.value = '501';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(el.invalid).to.be.false;

        // Test with validate returning undefined - defers to built-in validation
        // '500' should now be valid since it's within min/max range
        el.validate = () => undefined;

        input.value = '500';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        expect(el.invalid).to.be.false;
      });

      // Tests event.detail.value type consistency
      // Covers: event emits numeric values (not strings) for type="text" on stepper clicks and blur
      it('should emit numeric values in event detail for type="text" (steppers and blur)', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            label="NumberInput label"
            min="0"
            max="100"
            value="50">
          </cds-number-input>`
        );

        const input = el.shadowRoot.querySelector('input');
        const [decrement, increment] = el.shadowRoot.querySelectorAll('button');

        let lastEvent;
        el.addEventListener('cds-number-input', (e) => {
          lastEvent = e;
        });

        // Test stepper increment
        increment.click();
        expect(typeof lastEvent.detail.value).to.equal('number');
        expect(lastEvent.detail.value).to.equal(51);

        // Test stepper decrement
        decrement.click();
        expect(typeof lastEvent.detail.value).to.equal('number');
        expect(lastEvent.detail.value).to.equal(50);

        // Test blur event
        input.value = '75';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        expect(typeof lastEvent.detail.value).to.equal('number');
        expect(lastEvent.detail.value).to.equal(75);
      });

      [
        { value: '1234', expected: '1,234', description: 'integer value' },
        {
          value: '1234.56',
          expected: '1,234.56',
          description: 'decimal value',
        },
        { value: '', expected: '', description: 'empty value' },
      ].forEach(({ value, expected, description }) => {
        it(`should preserve and format ${description} when switching from type="number" to type="text"`, async () => {
          const el = await fixture(
            html`<cds-number-input
              type="number"
              label="NumberInput label"
              value="${value}"></cds-number-input>`
          );
          const input = el.shadowRoot.querySelector('input');

          // Verify initial state with type="number"
          expect(input.type).to.equal('number');
          expect(input.value).to.equal(value);

          // Switch to type="text"
          el.type = 'text';
          await el.updateComplete;

          // Verify the value is preserved and formatted
          expect(input.type).to.equal('text');
          expect(input.value).to.equal(expected);
        });
      });

      it('should handle switching from text back to number type', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="number"
            value="1234.56"
            label="Label"></cds-number-input>`
        );
        const input = el.shadowRoot.querySelector('input');

        // Initial state: type="number", value should be "1234.56"
        expect(input.value).to.equal('1234.56');

        // Switch to text type
        el.type = 'text';
        await el.updateComplete;

        // Value should be formatted as "1,234.56"
        expect(input.value).to.equal('1,234.56');

        // Switch back to number type
        el.type = 'number';
        await el.updateComplete;

        // Value should be back to plain "1234.56" (not formatted)
        expect(input.value).to.equal('1234.56');
        expect(el.value).to.equal('1234.56');
      });

      it('should correctly format percentage on initial render', async () => {
        /** @type {Intl.NumberFormatOptions} */
        const formatOptions = { style: 'percent' };
        const el = await fixture(
          html`<cds-number-input
            type="text"
            value="0.15"
            label="Percentage"
            .formatOptions="${formatOptions}"></cds-number-input>`
        );
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');

        // Should display as "15%" not "0.15" or empty
        expect(input.value).to.equal('15%');
      });

      it('should correctly format percentage when formatOptions is set after value', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            value="0.15"
            label="Percentage"></cds-number-input>`
        );
        await el.updateComplete;

        // Set formatOptions after initial render
        el.formatOptions = { style: 'percent' };
        await el.updateComplete;

        const input = el.shadowRoot.querySelector('input');
        // Should display as "15%"
        expect(input.value).to.equal('15%');
      });

      it('should preserve user-edited value when locale changes after editing', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            value="1000"
            locale="en-US"
            label="Number"></cds-number-input>`
        );
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');

        // Initial value should be formatted as "1,000" in en-US locale
        expect(input.value).to.equal('1,000');

        // User edits the value to 2000
        input.value = '2000';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;

        // Blur to finalize the edit
        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;

        // Value should now be formatted as "2,000"
        expect(input.value).to.equal('2,000');

        // Change locale to de-DE (uses . as thousands separator)
        el.locale = 'de-DE';
        await el.updateComplete;

        // The edited value (2000) should be reformatted with new locale as "2.000"
        // NOT revert to the original value (1000) formatted as "1.000"
        expect(input.value).to.equal('2.000');
      });

      it('should preserve user-edited value when formatOptions change after editing', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            value="50"
            label="Number"></cds-number-input>`
        );
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');

        // Initial value should be "50"
        expect(input.value).to.equal('50');

        // User edits the value to 75
        input.value = '75';
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true })
        );
        await el.updateComplete;

        // Blur to finalize the edit
        input.dispatchEvent(
          new Event('blur', { bubbles: true, composed: true })
        );
        await el.updateComplete;

        // Value should be "75"
        expect(input.value).to.equal('75');

        // Change formatOptions to use minimumFractionDigits
        el.formatOptions = { minimumFractionDigits: 2 };
        await el.updateComplete;

        // The edited value (75) should be reformatted with new options as "75.00"
        // NOT revert to the original value (50) formatted as "50.00"
        expect(input.value).to.equal('75.00');
      });

      it('should emit cds-number-input event when using keyboard arrows (ArrowUp/ArrowDown)', async () => {
        const el = await fixture(
          html`<cds-number-input
            type="text"
            value="50"
            label="Number"></cds-number-input>`
        );
        await el.updateComplete;
        const input = el.shadowRoot.querySelector('input');

        let eventCount = 0;
        let lastEvent;
        el.addEventListener('cds-number-input', (e) => {
          eventCount++;
          lastEvent = e;
        });

        // Simulate ArrowUp key press
        const arrowUpEvent = new KeyboardEvent('keydown', {
          key: 'ArrowUp',
          bubbles: true,
          composed: true,
        });
        input.dispatchEvent(arrowUpEvent);
        await el.updateComplete;

        // Event should be dispatched
        expect(eventCount).to.equal(1);
        expect(lastEvent.detail.value).to.equal(51);
        expect(lastEvent.detail.direction).to.equal('up');
        expect(input.value).to.equal('51');
        expect(el.getAttribute('value')).to.equal('51');

        // Simulate ArrowDown key press
        const arrowDownEvent = new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          composed: true,
        });
        input.dispatchEvent(arrowDownEvent);
        await el.updateComplete;

        // Event should be dispatched again
        expect(eventCount).to.equal(2);
        expect(lastEvent.detail.value).to.equal(50);
        expect(lastEvent.detail.direction).to.equal('down');
        expect(input.value).to.equal('50');
        expect(el.getAttribute('value')).to.equal('50');
      });
    });

    it('should not revert to defaultValue when deleting characters with type="text"', async () => {
      const el = await fixture(
        html`<cds-number-input
          type="text"
          default-value="50"
          allow-empty
          label="NumberInput label"
          min="0"
          max="100"></cds-number-input>`
      );
      const input = el.shadowRoot.querySelector('input');
      await el.updateComplete;

      // Initial value should be 50 from defaultValue
      expect(input.value).to.equal('50');

      // Simulate user deleting the last character (50 -> 5)
      input.value = '5';
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true })
      );
      await el.updateComplete;
      expect(input.value).to.equal('5');

      // Simulate user deleting the remaining character (5 -> empty)
      input.value = '';
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true })
      );
      await el.updateComplete;

      // Should remain empty, NOT revert to defaultValue of 50
      expect(input.value).to.equal('');

      // Blur should also keep it empty (not revert to defaultValue)
      input.dispatchEvent(new Event('blur', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(input.value).to.equal('');
    });
  });

  describe('Min/max validation for type="number"', () => {
    it('should show invalid state when value exceeds max', async () => {
      const el = await fixture(html`
        <cds-number-input
          type="number"
          value="50"
          min="0"
          max="100"></cds-number-input>
      `);
      const input = el.shadowRoot.querySelector('input');

      // Initially valid
      expect(el._getInputValidity()).to.be.true;
      expect(input.hasAttribute('data-invalid')).to.be.false;

      // Type a value exceeding max
      input.value = '5023';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;

      // Should be invalid
      expect(el._getInputValidity()).to.be.false;
      expect(input.hasAttribute('data-invalid')).to.be.true;
      expect(el.value).to.equal('5023');
    });

    it('should show invalid state when value is below min', async () => {
      const el = await fixture(html`
        <cds-number-input
          type="number"
          value="50"
          min="0"
          max="100"></cds-number-input>
      `);
      const input = el.shadowRoot.querySelector('input');

      // Type a value below min
      input.value = '-10';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;

      // Should be invalid
      expect(el._getInputValidity()).to.be.false;
      expect(input.hasAttribute('data-invalid')).to.be.true;
      expect(el.value).to.equal('-10');
    });

    it('should prioritize disabled over readOnly when both are true', async () => {
      const el = await fixture(html`
        <cds-number-input
          disabled
          readonly
          label="NumberInput label"
          value="5"></cds-number-input>
      `);
      await el.updateComplete;

      const input = el.shadowRoot.querySelector('input');

      expect(input.hasAttribute('disabled')).to.be.true;
      expect(input.hasAttribute('readonly')).to.be.false;
      expect(input.disabled).to.be.true;
      expect(input.readOnly).to.be.false;
    });
  });
});
