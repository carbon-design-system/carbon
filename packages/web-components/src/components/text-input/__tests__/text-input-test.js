/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/text-input/index.js';
import '@carbon/web-components/es/components/ai-label/index.js';
import '@carbon/web-components/es/components/slug/index.js';
import { html, fixture, expect, oneEvent } from '@open-wc/testing';

describe('cds-text-input', () => {
  const defaultInput = html`
    <cds-text-input
      label="Text input label"
      placeholder="Placeholder text"></cds-text-input>
  `;

  it('should render', async () => {
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');
    expect(input).to.exist;
  });

  it('should render label and placeholder', async () => {
    const el = await fixture(defaultInput);
    const label = el.shadowRoot.querySelector('label');
    const input = el.shadowRoot.querySelector('input');
    expect(label.textContent).to.include('Text input label');
    expect(input.placeholder).to.equal('Placeholder text');
  });

  it('should reflect value attribute to input', async () => {
    const el = await fixture(html`
      <cds-text-input value="hello" label-text="With value">
        <cds-text-input-label slot="label-text"
          >With value</cds-text-input-label
        >
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('hello');
  });

  it('should render helper text', async () => {
    const el = await fixture(html`
      <cds-text-input label-text="Text input" helper-text="Helpful info">
        <cds-text-input-label slot="label-text"
          >Text input</cds-text-input-label
        >
        <cds-text-input-helper slot="helper-text"
          >Helpful info</cds-text-input-helper
        >
      </cds-text-input>
    `);
    const helper = el.shadowRoot.querySelector('.cds--form__helper-text');
    expect(helper.textContent).to.include('Helpful info');
  });

  it('should render helper text from slot without helper-text attribute', async () => {
    const el = await fixture(html`
      <cds-text-input label-text="Text input">
        <cds-text-input-label slot="label-text"
          >Text input</cds-text-input-label
        >
        <span slot="helper-text"><strong>Rich</strong> helper text</span>
      </cds-text-input>
    `);
    await el.updateComplete;
    const helper = el.shadowRoot.querySelector('.cds--form__helper-text');
    expect(helper).to.exist;
    expect(helper.hidden).to.be.false;
  });

  it('should apply disabled attribute', async () => {
    const el = await fixture(html`
      <cds-text-input disabled label-text="Disabled">
        <cds-text-input-label slot="label-text">Disabled</cds-text-input-label>
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    expect(input.disabled).to.be.true;
  });

  it('should apply readonly attribute', async () => {
    const el = await fixture(html`
      <cds-text-input readonly label-text="Readonly">
        <cds-text-input-label slot="label-text">Readonly</cds-text-input-label>
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    expect(input.readOnly).to.be.true;
  });

  it('should render invalid text', async () => {
    const el = await fixture(html`
      <cds-text-input
        invalid
        invalid-text="This is an error"
        label-text="Invalid input">
        <cds-text-input-label slot="label-text"
          >Invalid input</cds-text-input-label
        >
      </cds-text-input>
    `);
    const error = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(error.textContent).to.include('This is an error');
  });

  it('should not have invalid classname when is disabled', async () => {
    const el = await fixture(html`
      <cds-text-input
        label="test-label"
        invalid
        invalid-text="Invalid message"
        disabled>
      </cds-text-input>
    `);

    const input = el.shadowRoot.querySelector('input');
    expect(input.classList.contains('cds--text-input--invalid')).to.be.false;
    expect(input.hasAttribute('data-invalid')).to.be.false;
    const fieldWrapper = el.shadowRoot.querySelector(
      '.cds--text-input__field-wrapper'
    );
    expect(fieldWrapper.hasAttribute('data-invalid')).to.be.false;
    expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.be.null;
    expect(el.shadowRoot.querySelector('.cds--text-input__invalid-icon')).to.be
      .null;
  });

  it('should not have invalid classname when is readonly', async () => {
    const el = await fixture(html`
      <cds-text-input
        label="test-label"
        invalid
        invalid-text="Invalid message"
        readonly>
      </cds-text-input>
    `);

    const input = el.shadowRoot.querySelector('input');
    expect(input.classList.contains('cds--text-input--invalid')).to.be.false;
    expect(input.hasAttribute('data-invalid')).to.be.false;
    const fieldWrapper = el.shadowRoot.querySelector(
      '.cds--text-input__field-wrapper'
    );
    expect(fieldWrapper.hasAttribute('data-invalid')).to.be.false;
    expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.be.null;
    expect(el.shadowRoot.querySelector('.cds--text-input__invalid-icon')).to.be
      .null;
  });

  it('should not have warn classname when is disabled', async () => {
    const el = await fixture(html`
      <cds-text-input label="test-label" warn warn-text="Warn message" disabled>
      </cds-text-input>
    `);

    const input = el.shadowRoot.querySelector('input');
    expect(input.classList.contains('cds--text-input--warning')).to.be.false;
    const fieldWrapper = el.shadowRoot.querySelector(
      '.cds--text-input__field-wrapper'
    );
    expect(
      fieldWrapper.classList.contains('cds--text-input__field-wrapper--warning')
    ).to.be.false;
    expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.be.null;
    expect(
      el.shadowRoot.querySelector('.cds--text-input__invalid-icon--warning')
    ).to.be.null;
  });

  it('should not have warn classname when is readonly', async () => {
    const el = await fixture(html`
      <cds-text-input label="test-label" warn warn-text="Warn message" readonly>
      </cds-text-input>
    `);

    const input = el.shadowRoot.querySelector('input');
    expect(input.classList.contains('cds--text-input--warning')).to.be.false;
    const fieldWrapper = el.shadowRoot.querySelector(
      '.cds--text-input__field-wrapper'
    );
    expect(
      fieldWrapper.classList.contains('cds--text-input__field-wrapper--warning')
    ).to.be.false;
    expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.be.null;
    expect(
      el.shadowRoot.querySelector('.cds--text-input__invalid-icon--warning')
    ).to.be.null;
  });

  it('should render warning text', async () => {
    const el = await fixture(html`
      <cds-text-input
        warn
        warn-text="This is a warning"
        label-text="Warn input">
        <cds-text-input-label slot="label-text"
          >Warn input</cds-text-input-label
        >
      </cds-text-input>
    `);
    const warning = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(warning.textContent).to.include('This is a warning');
  });

  it('should reflect size attribute', async () => {
    const el = await fixture(html`
      <cds-text-input size="sm" label-text="Small input">
        <cds-text-input-label slot="label-text"
          >Small input</cds-text-input-label
        >
      </cds-text-input>
    `);
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('should dispatch input event', async () => {
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');
    const inputEvent = oneEvent(el, 'input');

    input.value = 'updated';
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true })
    );
    const event = await inputEvent;
    expect(event).to.exist;
  });

  it('should re-dispatch change event', async () => {
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');
    const changeEvent = oneEvent(el, 'change');

    input.value = 'text';
    input.dispatchEvent(new Event('change', { bubbles: true }));

    const event = await changeEvent;
    expect(event).to.exist;
    expect(event.composed).to.be.true;

    expect(event.target).to.equal(el);
    expect(event.target.value).to.equal('text');
    expect(el.value).to.equal('text');
  });

  it('should reflect value set via attribute', async () => {
    // Setting the value property directly should update the internal input,
    // useful for controlled components (React-like behavior)
    const el = await fixture(html`
      <cds-text-input value="a" label-text="Controlled input">
        <cds-text-input-label slot="label-text"
          >Controlled input</cds-text-input-label
        >
      </cds-text-input>
    `);
    el.value = 'b';
    await el.updateComplete;
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).to.equal('b');
  });

  it('should receive focus via keyboard', async () => {
    // This test is for parity with React keyboard behavior
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');
    input.focus();
    expect(document.activeElement.shadowRoot.activeElement).to.equal(input);
  });

  it('should apply class to outer host element', async () => {
    // For parity with React where className is forwarded
    const el = await fixture(html`
      <cds-text-input class="custom-class" label-text="Class test">
        <cds-text-input-label slot="label-text"
          >Class test</cds-text-input-label
        >
      </cds-text-input>
    `);
    expect(el.classList.contains('custom-class')).to.be.true;
  });

  it('should support data-* attributes', async () => {
    // Extra attributes are passed to host for parity with React
    const el = await fixture(html`
      <cds-text-input data-testid="my-input" label-text="Test ID">
        <cds-text-input-label slot="label-text">Test ID</cds-text-input-label>
      </cds-text-input>
    `);
    expect(el.getAttribute('data-testid')).to.equal('my-input');
  });

  it('should forward autocomplete attribute to input', async () => {
    // Ensures autocomplete prop is passed through for parity with React
    const el = await fixture(html`
      <cds-text-input autocomplete="on" label-text="Autocomplete">
        <cds-text-input-label slot="label-text"
          >Autocomplete</cds-text-input-label
        >
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    expect(input.autocomplete).to.equal('on');
  });

  it('should reflect password type on input', async () => {
    // Mirrors React parity — confirm password type is respected
    const el = await fixture(html`
      <cds-text-input type="password" label-text="Password">
        <cds-text-input-label slot="label-text">Password</cds-text-input-label>
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    expect(input.type).to.equal('password');
  });

  it('should be accessible', async () => {
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');
    input.setAttribute('aria-label', 'Text input label');
    await expect(el).to.be.accessible();
  });

  it('should show password visibility toggle button and toggle type', async () => {
    const el = await fixture(html`
      <cds-text-input
        type="password"
        show-password-visibility-toggle
        label-text="Password">
        <cds-text-input-label slot="label-text">Password</cds-text-input-label>
      </cds-text-input>
    `);
    const button = el.shadowRoot.querySelector('button');
    const input = el.shadowRoot.querySelector('input');

    expect(button).to.exist;
    expect(input.type).to.equal('password');

    button.click();
    await el.updateComplete;

    expect(input.type).to.equal('text');
  });

  it('should not trigger click handler when disabled', async () => {
    let clicked = false;
    const el = await fixture(html`
      <cds-text-input
        disabled
        label-text="Disabled"
        @click=${() => {
          clicked = true;
        }}>
        <cds-text-input-label slot="label-text">Disabled</cds-text-input-label>
      </cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    input.click();
    expect(clicked).to.be.false;
  });

  it('should render counter when enable-counter and max-count are set', async () => {
    const el = await fixture(html`
      <cds-text-input
        enable-counter
        max-count="10"
        value="1234"
        label-text="Counter test">
        <cds-text-input-label slot="label-text"
          >Counter test</cds-text-input-label
        >
      </cds-text-input>
    `);
    const counter = el.shadowRoot.querySelector(
      '.cds--text-input__label-counter'
    );
    expect(counter.textContent).to.include('4/10');
  });

  it('should apply hideLabel and visually hide the label', async () => {
    const el = await fixture(html`
      <cds-text-input hide-label label-text="Hidden label">
        <cds-text-input-label slot="label-text"
          >Hidden label</cds-text-input-label
        >
      </cds-text-input>
    `);
    const label = el.shadowRoot.querySelector('label');
    expect(label.classList.contains('cds--visually-hidden')).to.be.true;
  });

  it('should apply inline class', async () => {
    const el = await fixture(html`
      <cds-text-input inline label-text="Inline label">
        <cds-text-input-label slot="label-text"
          >Inline label</cds-text-input-label
        >
      </cds-text-input>
    `);
    const wrapper = el.shadowRoot.querySelector('.cds--text-input-wrapper');
    expect(wrapper.classList.contains('cds--text-input-wrapper--inline')).to.be
      .true;
  });

  it('should associate the label with the input via matching for/id', async () => {
    const el = await fixture(defaultInput);
    const label = el.shadowRoot.querySelector('label');
    const input = el.shadowRoot.querySelector('input');

    expect(input.id).to.exist;
    expect(label.getAttribute('for')).to.equal(input.id);
  });

  it('should describe the input with the helper text', async () => {
    const el = await fixture(html`
      <cds-text-input
        label="Text input label"
        helper-text="Helpful info"></cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    const helper = el.shadowRoot.querySelector('.cds--form__helper-text');

    expect(helper.id).to.exist;
    expect(input.getAttribute('aria-describedby')).to.equal(helper.id);
  });

  it('should give each instance its own helper and error text ids', async () => {
    const el = await fixture(html`
      <div>
        <cds-text-input label="First" helper-text="Help"></cds-text-input>
        <cds-text-input label="Second" helper-text="Help"></cds-text-input>
        <cds-text-input
          label="Third"
          invalid
          invalid-text="Wrong"></cds-text-input>
        <cds-text-input
          label="Fourth"
          invalid
          invalid-text="Wrong"></cds-text-input>
      </div>
    `);
    const [first, second, third, fourth] = Array.from(
      el.querySelectorAll('cds-text-input')
    ).map((input) =>
      input.shadowRoot.querySelector('input').getAttribute('aria-describedby')
    );

    expect(first).to.not.equal('helper-text');
    expect(first).to.not.equal(second);
    expect(third).to.not.equal('error-text');
    expect(third).to.not.equal(fourth);
  });

  it('should not set aria-describedby when there is no helper text', async () => {
    const el = await fixture(defaultInput);
    const input = el.shadowRoot.querySelector('input');

    expect(input.hasAttribute('aria-describedby')).to.be.false;
  });

  it('should not reference the helper text when isFluid hides it', async () => {
    const el = await fixture(html`
      <cds-text-input
        label="Text input label"
        isFluid
        helper-text="Helpful info"></cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');

    expect(el.shadowRoot.querySelector('.cds--form__helper-text')).to.not.exist;
    expect(input.hasAttribute('aria-describedby')).to.be.false;
  });

  it('should describe the input with the validation message when invalid', async () => {
    const el = await fixture(html`
      <cds-text-input
        label="Text input label"
        helper-text="Helpful info"
        invalid
        invalid-text="Something is wrong"></cds-text-input>
    `);
    const input = el.shadowRoot.querySelector('input');
    const errorText = el.shadowRoot.querySelector('.cds--form-requirement');

    expect(errorText.id).to.exist;
    expect(input.getAttribute('aria-describedby')).to.equal(errorText.id);
  });

  describe('AI label and slug slot (@query decorator)', () => {
    it('should set ai-label attribute when cds-ai-label is slotted', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
        </cds-text-input>
      `);
      await el.updateComplete;

      expect(el.hasAttribute('ai-label')).to.be.true;
    });

    it('should resolve ai-label slot node via @query decorator', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
        </cds-text-input>
      `);
      await el.updateComplete;

      const slotNode = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(slotNode).to.exist;
    });

    it('should resolve slug slot node via @query decorator', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With Slug">
          <cds-slug slot="slug"></cds-slug>
        </cds-text-input>
      `);
      await el.updateComplete;

      const slotNode = el.shadowRoot.querySelector("slot[name='slug']");
      expect(slotNode).to.exist;
    });

    it('should toggle cds--slug--revert class on ai-label slot when revert-active is set', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With AI">
          <cds-ai-label slot="ai-label" revert-active></cds-ai-label>
        </cds-text-input>
      `);
      await el.updateComplete;

      const aiLabelSlot = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(aiLabelSlot.classList.contains('cds--slug--revert')).to.be.true;
    });

    it('should not add cds--slug--revert to slug slot when only cds-slug is present (ai-label slot takes precedence in shadow DOM)', async () => {
      // The ai-label slot element always exists in shadow DOM, so the else-branch
      // for the slug slot is never reached when only cds-slug is slotted.
      const el = await fixture(html`
        <cds-text-input label-text="With Slug">
          <cds-slug slot="slug" revert-active></cds-slug>
        </cds-text-input>
      `);
      await el.updateComplete;

      const slugSlot = el.shadowRoot.querySelector("slot[name='slug']");
      expect(slugSlot.classList.contains('cds--slug--revert')).to.be.false;
    });

    it('should not set cds--slug--revert on ai-label slot when revert-active is absent', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
        </cds-text-input>
      `);
      await el.updateComplete;

      const aiLabelSlot = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(aiLabelSlot.classList.contains('cds--slug--revert')).to.be.false;
    });

    it('should not have ai-label attribute without cds-ai-label', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="Plain input"></cds-text-input>
      `);
      await el.updateComplete;

      expect(el.hasAttribute('ai-label')).to.be.false;
    });

    it('should toggle cds--slug--revert on slug slot when ai-label slot node is absent', async () => {
      const el = await fixture(html`
        <cds-text-input label-text="With Slug">
          <cds-slug slot="slug" revert-active></cds-slug>
        </cds-text-input>
      `);
      await el.updateComplete;

      // Remove the ai-label slot from shadow DOM so _slotAILabelNode returns null,
      // forcing the else-branch in updated() to run for the slug slot.
      const aiLabelSlot = el.shadowRoot.querySelector("slot[name='ai-label']");
      aiLabelSlot.remove();

      el.requestUpdate();
      await el.updateComplete;

      const slugSlot = el.shadowRoot.querySelector("slot[name='slug']");
      expect(slugSlot.classList.contains('cds--slug--revert')).to.be.true;
    });
  });

  it('should prioritize disabled over readOnly when both are true', async () => {
    const el = await fixture(html`
      <cds-text-input
        disabled
        readonly
        label-text="TextInput label"
        placeholder="Placeholder text"></cds-text-input>
    `);
    await el.updateComplete;

    const input = el.shadowRoot.querySelector('input');

    expect(input.hasAttribute('disabled')).to.be.true;
    expect(input.hasAttribute('readonly')).to.be.false;
    expect(input.disabled).to.be.true;
    expect(input.readOnly).to.be.false;
  });

  describe('validation state transitions', () => {
    for (const state of ['disabled', 'readonly']) {
      for (const validation of ['invalid', 'warn']) {
        it(`should restore ${validation} feedback after removing ${state}`, async () => {
          const el = await fixture(html`
            <cds-text-input
              label="TextInput"
              invalid-text="Some error"
              warn-text="Some warning"
              helper-text="Helper text"></cds-text-input>
          `);
          el[validation] = true;
          await el.updateComplete;
          const input = el.shadowRoot.querySelector('input');
          const message =
            validation === 'invalid' ? 'Some error' : 'Some warning';
          const feedback = () =>
            el.shadowRoot.querySelector('.cds--form-requirement');
          expect(feedback().textContent.trim()).to.equal(message);

          el[state] = true;
          await el.updateComplete;
          expect(feedback()).to.not.exist;
          const helper = el.shadowRoot.querySelector('.cds--form__helper-text');
          expect(helper.hidden).to.be.false;
          expect(input.getAttribute('aria-describedby')).to.equal(helper.id);
          expect(el[validation]).to.be.true;

          el[state] = false;
          await el.updateComplete;
          expect(feedback().textContent.trim()).to.equal(message);
          expect(input.getAttribute('aria-describedby')).to.equal(
            feedback().id
          );
          expect(
            input.classList.contains(
              `cds--text-input--${validation === 'invalid' ? 'invalid' : 'warning'}`
            )
          ).to.be.true;
        });
      }
    }

    it('should keep disabled readonly inputs unfocusable and suppress validation', async () => {
      const el = await fixture(html`
        <cds-text-input
          label="TextInput"
          disabled
          readonly
          invalid
          warn
          invalid-text="Some error"
          warn-text="Some warning"></cds-text-input>
      `);
      const input = el.shadowRoot.querySelector('input');

      expect(input.disabled).to.be.true;
      input.focus();
      expect(el.shadowRoot.activeElement).to.not.equal(input);
      expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.not
        .exist;
      expect(el.shadowRoot.querySelector('.cds--text-input__invalid-icon')).to
        .not.exist;

      el.disabled = false;
      await el.updateComplete;
      expect(input.readOnly).to.be.true;
      expect(el.shadowRoot.querySelector('.cds--form-requirement')).to.not
        .exist;

      el.readonly = false;
      await el.updateComplete;
      const feedback = el.shadowRoot.querySelector('.cds--form-requirement');
      expect(feedback.textContent.trim()).to.equal('Some error');
      expect(input.getAttribute('aria-describedby')).to.equal(feedback.id);
      expect(input.classList.contains('cds--text-input--invalid')).to.be.true;
      expect(input.classList.contains('cds--text-input--warning')).to.be.false;
    });
  });
});
