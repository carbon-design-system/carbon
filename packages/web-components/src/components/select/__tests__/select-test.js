/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/select/index.js';
import '@carbon/web-components/es/components/fluid-select/index.js';
import '@carbon/web-components/es/components/ai-label/index.js';
import '@carbon/web-components/es/components/slug/index.js';
import { html, fixture, expect } from '@open-wc/testing';

describe('cds-select', () => {
  for (const tag of ['cds-select', 'cds-fluid-select']) {
    it(`${tag} displays the AI label divider without inline styles`, async () => {
      const el = await fixture(
        `<${tag} label-text="Select"><cds-ai-label slot="ai-label"></cds-ai-label><cds-select-item value="1">One</cds-select-item></${tag}>`
      );
      const slot = el.shadowRoot.querySelector('slot[name="ai-label"]');
      const label = el.querySelector('cds-ai-label');
      const divider = () => getComputedStyle(label, '::before').display;

      expect(slot.hasAttribute('style')).to.be.false;
      expect(divider()).to.equal('none');
      el.warn = true;
      await el.updateComplete;
      expect(divider()).to.equal('block');
      el.disabled = true;
      await el.updateComplete;
      expect(divider()).to.equal('none');
      el.disabled = false;
      el.warn = false;
      el.invalid = true;
      await el.updateComplete;
      expect(divider()).to.equal('block');
      el.readonly = true;
      await el.updateComplete;
      expect(divider()).to.equal('none');
    });
  }

  const basicSelect = html`
    <cds-form-item>
      <cds-select label-text="Select label" helper-text="Helper text">
        <cds-select-item value="">Choose an option</cds-select-item>
        <cds-select-item value="option-1">Option 1</cds-select-item>
        <cds-select-item value="option-2" selected>Option 2</cds-select-item>
      </cds-select>
    </cds-form-item>
  `;

  it('should render default markup correctly', async () => {
    const el = await fixture(basicSelect);
    const select = el.querySelector('cds-select');
    expect(select).to.exist;
  });

  it('should reflect the selected option', async () => {
    const el = await fixture(basicSelect);
    const select = el.querySelector('cds-select');
    const internalSelect = select.shadowRoot.querySelector('select');
    expect(internalSelect.value).to.equal('option-2');
  });

  it('should render helper and label text', async () => {
    const el = await fixture(basicSelect);
    const select = el.querySelector('cds-select');
    const helper = select.shadowRoot.querySelector('.cds--form__helper-text');
    const label = select.shadowRoot.querySelector('label');
    expect(helper.textContent).to.include('Helper text');
    expect(label.textContent).to.include('Select label');
  });

  it('should give each instance its own helper text id', async () => {
    const el = await fixture(html`
      <div>
        <cds-select label-text="First" helper-text="Help">
          <cds-select-item value="option-1">Option 1</cds-select-item>
        </cds-select>
        <cds-select label-text="Second" helper-text="Help">
          <cds-select-item value="option-1">Option 1</cds-select-item>
        </cds-select>
      </div>
    `);
    const [first, second] = Array.from(el.querySelectorAll('cds-select'));
    const describedBy = (select) =>
      select.shadowRoot
        .querySelector('select')
        .getAttribute('aria-describedby');

    expect(describedBy(first)).to.equal(
      first.shadowRoot.querySelector('.cds--form__helper-text').id
    );
    expect(describedBy(first)).to.not.equal('helper-text');
    expect(describedBy(first)).to.not.equal(describedBy(second));
  });

  it('should support the disabled attribute', async () => {
    const el = await fixture(html`
      <cds-select disabled label-text="Select label">
        <cds-select-item value="option-1">Option 1</cds-select-item>
      </cds-select>
    `);
    const select = el.shadowRoot.querySelector('select');
    expect(select).to.have.attribute('disabled');
  });

  it('should support the hide-label attribute', async () => {
    const el = await fixture(html`
      <cds-select label-text="Hidden label" hide-label>
        <cds-select-item value="option-1">Option 1</cds-select-item>
      </cds-select>
    `);
    const label = el.shadowRoot.querySelector('label');
    expect(label).to.exist;
    expect(label.classList.contains('cds--visually-hidden')).to.be.true;
  });

  it('should render invalid text when invalid attribute is set', async () => {
    const el = await fixture(html`
      <cds-select label-text="Select" invalid invalid-text="This is an error">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const error = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(error).to.exist;
    expect(error.textContent).to.include('This is an error');
  });

  it('should render warning text when warn attribute is set', async () => {
    const el = await fixture(html`
      <cds-select label-text="Select" warn warn-text="This is a warning">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const warning = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(warning).to.exist;
    expect(warning.textContent).to.include('This is a warning');
  });

  it('should dispatch cds-select-selected when changed', async () => {
    const el = await fixture(html`
      <cds-select label-text="Select">
        <cds-select-item value="a">A</cds-select-item>
        <cds-select-item value="b">B</cds-select-item>
      </cds-select>
    `);

    const select = el.shadowRoot.querySelector('select');
    let receivedValue = null;
    el.addEventListener('cds-select-selected', (e) => {
      receivedValue = e.detail.value;
    });

    select.value = 'b';
    select.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;

    expect(receivedValue).to.equal('b');
  });

  it('should support the inline attribute', async () => {
    const el = await fixture(html`
      <cds-select label-text="Inline select" inline>
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    expect(el.hasAttribute('inline')).to.be.true;
  });

  it('should render cds-select-skeleton correctly', async () => {
    const el = await fixture(html`<cds-select-skeleton></cds-select-skeleton>`);
    expect(el).to.exist;
  });

  it('should support AI label slot and apply slug', async () => {
    const el = await fixture(html`
      <cds-select label-text="With AI">
        <cds-ai-label slot="ai-label">AI Confidence</cds-ai-label>
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    expect(el.hasAttribute('slug')).to.be.true;
    const ai = el.querySelector('cds-ai-label');
    expect(ai).to.exist;
    expect(ai.textContent).to.include('AI Confidence');
  });

  it('should support the size attribute', async () => {
    const el = await fixture(html`
      <cds-select label-text="Sized select" size="sm">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('should receive focus via keyboard', async () => {
    // Simulates focus via tab to match keyboard accessibility behavior from React parity
    const el = await fixture(html`
      <cds-select label-text="Focusable">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const internalSelect = el.shadowRoot.querySelector('select');
    internalSelect.focus();
    expect(document.activeElement.shadowRoot.activeElement).to.equal(
      internalSelect
    );
  });

  it('should reflect the value attribute when changed via code', async () => {
    // Ensures selection works when value is set via script (React parity)
    const el = await fixture(html`
      <cds-select label-text="Default value">
        <cds-select-item value="a">A</cds-select-item>
        <cds-select-item value="b">B</cds-select-item>
      </cds-select>
    `);
    el.value = 'b';
    await el.updateComplete;

    const internalSelect = el.shadowRoot.querySelector('select');
    expect(internalSelect.value).to.equal('b');
  });

  it('should be accessible', async () => {
    const el = await fixture(basicSelect);
    await expect(el).to.be.accessible();
  });

  it('should not display invalid message if disabled', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        disabled
        invalid
        invalid-text="This is an error">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const error = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(error).to.not.exist;
  });

  it('should not display invalid message if readonly', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        readonly
        invalid
        invalid-text="This is an error">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const error = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(error).to.not.exist;
  });

  it('should not display warning message if disabled', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        disabled
        warn
        warn-text="This is a warning">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const warning = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(warning).to.not.exist;
  });

  it('should not display warning message if readonly', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        readonly
        warn
        warn-text="This is a warning">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const warning = el.shadowRoot.querySelector('.cds--form-requirement');
    expect(warning).to.not.exist;
  });

  it('should not display warning styles if disabled', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        disabled
        warn
        warn-text="This is a warning">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const selectWrapper = el.shadowRoot.querySelector(
      '.cds--select-input__wrapper'
    );
    expect(
      selectWrapper.classList.contains('cds--select-input__wrapper--warning')
    ).to.be.false;
  });

  it('should not display warning styles if readonly', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        readonly
        warn
        warn-text="This is a warning">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const selectWrapper = el.shadowRoot.querySelector(
      '.cds--select-input__wrapper'
    );
    expect(
      selectWrapper.classList.contains('cds--select-input__wrapper--warning')
    ).to.be.false;
  });

  it('should not set aria-invalid if disabled', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        disabled
        invalid
        invalid-text="This is an error">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const internalSelect = el.shadowRoot.querySelector('select');
    expect(internalSelect.getAttribute('aria-invalid')).to.equal('false');
  });

  it('should not set aria-invalid if readonly', async () => {
    const el = await fixture(html`
      <cds-select
        label-text="Select"
        readonly
        invalid
        invalid-text="This is an error">
        <cds-select-item value="1">One</cds-select-item>
      </cds-select>
    `);
    const internalSelect = el.shadowRoot.querySelector('select');
    expect(internalSelect.getAttribute('aria-invalid')).to.equal('false');
  });

  describe('AI label and slug slot (@query decorator)', () => {
    it('should resolve ai-label slot node via @query decorator', async () => {
      const el = await fixture(html`
        <cds-select label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const slotNode = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(slotNode).to.exist;
    });

    it('should resolve slug slot node via @query decorator', async () => {
      const el = await fixture(html`
        <cds-select label-text="With Slug">
          <cds-slug slot="slug"></cds-slug>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const slotNode = el.shadowRoot.querySelector("slot[name='slug']");
      expect(slotNode).to.exist;
    });

    it('should toggle cds--slug--revert class on ai-label slot when revert-active is set', async () => {
      const el = await fixture(html`
        <cds-select label-text="With AI">
          <cds-ai-label slot="ai-label" revert-active></cds-ai-label>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const aiLabelSlot = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(aiLabelSlot.classList.contains('cds--slug--revert')).to.be.true;
    });

    it('should not add cds--slug--revert to slug slot when only cds-slug is present (ai-label slot takes precedence in shadow DOM)', async () => {
      // The ai-label slot element always exists in shadow DOM, so the else-branch
      // for the slug slot is never reached when only cds-slug is slotted.
      const el = await fixture(html`
        <cds-select label-text="With Slug">
          <cds-slug slot="slug" revert-active></cds-slug>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const slugSlot = el.shadowRoot.querySelector("slot[name='slug']");
      expect(slugSlot.classList.contains('cds--slug--revert')).to.be.false;
    });

    it('should not set cds--slug--revert on ai-label slot when revert-active is absent', async () => {
      const el = await fixture(html`
        <cds-select label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const aiLabelSlot = el.shadowRoot.querySelector("slot[name='ai-label']");
      expect(aiLabelSlot.classList.contains('cds--slug--revert')).to.be.false;
    });

    it('should add cds--select-input-has--ai-label class to internal select when ai-label is assigned', async () => {
      const el = await fixture(html`
        <cds-select label-text="With AI">
          <cds-ai-label slot="ai-label"></cds-ai-label>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
      `);
      await el.updateComplete;

      const internalSelect = el.shadowRoot.querySelector('select');
      expect(
        internalSelect.classList.contains('cds--select-input-has--ai-label')
      ).to.be.true;
    });

    it('should toggle cds--slug--revert on slug slot when ai-label slot node is absent', async () => {
      const el = await fixture(html`
        <cds-select label-text="With Slug">
          <cds-slug slot="slug" revert-active></cds-slug>
          <cds-select-item value="1">One</cds-select-item>
        </cds-select>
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
      <cds-select disabled readonly label-text="Select">
        <option value="option-1">Option 1</option>
      </cds-select>
    `);
    await el.updateComplete;

    const select = el.shadowRoot.querySelector('select');

    expect(select.hasAttribute('disabled')).to.be.true;
    expect(select.hasAttribute('readonly')).to.be.false;
    expect(select.disabled).to.be.true;
    expect(select.getAttribute('aria-readonly')).to.be.null;
  });
});
