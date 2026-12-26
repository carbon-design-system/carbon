/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/date-picker/next/index.js';
import { fixture, html, expect } from '@open-wc/testing';

describe('cds-preview-date-picker', () => {
  describe('Invalid and Warning States with Disabled/ReadOnly', () => {
    it('should not show invalid state when disabled', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          invalid
          invalid-text="Invalid date"
          disabled
          label-text="Date Input"></cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const shadowRoot = el.shadowRoot;

      // Check that form requirement is not displayed
      const formRequirement = shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.hasAttribute('hidden')).to.be.true;

      // Check that invalid icon is not displayed
      const invalidIcon = shadowRoot?.querySelector(
        '.cds--date-picker__icon--invalid'
      );
      expect(invalidIcon).not.to.exist;
    });

    it('should not show warning state when disabled', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          warn
          warn-text="Warning message"
          disabled
          label-text="Date Input"></cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const shadowRoot = el.shadowRoot;

      // Check that form requirement is not displayed
      const formRequirement = shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.hasAttribute('hidden')).to.be.true;

      // Check that warning icon is not displayed
      const warnIcon = shadowRoot?.querySelector(
        '.cds--date-picker__icon--warn'
      );
      expect(warnIcon).not.to.exist;
    });

    it('should not show invalid state when readonly', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          invalid
          invalid-text="Invalid date"
          readonly
          label-text="Date Input"></cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const shadowRoot = el.shadowRoot;

      // Check that form requirement is not displayed
      const formRequirement = shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.hasAttribute('hidden')).to.be.true;

      // Check that invalid icon is not displayed
      const invalidIcon = shadowRoot?.querySelector(
        '.cds--date-picker__icon--invalid'
      );
      expect(invalidIcon).not.to.exist;
    });

    it('should not show warning state when readonly', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          warn
          warn-text="Warning message"
          readonly
          label-text="Date Input"></cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const shadowRoot = el.shadowRoot;

      // Check that form requirement is not displayed
      const formRequirement = shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.hasAttribute('hidden')).to.be.true;

      // Check that warning icon is not displayed
      const warnIcon = shadowRoot?.querySelector(
        '.cds--date-picker__icon--warn'
      );
      expect(warnIcon).not.to.exist;
    });
  });

  describe('Date Picker Functionality', () => {
    it('should render date picker with calendar', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker>
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;
      expect(el).to.exist;
    });

    it('should handle value changes', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker value="2024-01-15">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;
      expect(el.value).to.equal('2024-01-15');
    });

    it('should support range mode', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker>
          <cds-preview-date-picker-input
            kind="from"
            label-text="Start date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
          <cds-preview-date-picker-input
            kind="to"
            label-text="End date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;
      expect(el).to.exist;
    });

    it('should handle disabled state', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker disabled>
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;
      expect(el.disabled).to.be.true;
    });

    it('should handle readonly state', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          readonly
          label-text="Date"
          placeholder="mm/dd/yyyy">
        </cds-preview-date-picker-input>
      `);
      await el.updateComplete;
      expect(el.readonly).to.be.true;
    });

    it('should handle different sizes', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker-input
          size="lg"
          label-text="Date"
          placeholder="mm/dd/yyyy">
        </cds-preview-date-picker-input>
      `);
      await el.updateComplete;
      expect(el.size).to.equal('lg');
    });

    it('should show invalid state with message', async () => {
      const invalidText = 'Invalid date format';
      const el = await fixture(html`
        <cds-preview-date-picker-input
          invalid
          invalid-text="${invalidText}"
          label-text="Date"
          placeholder="mm/dd/yyyy">
        </cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const formRequirement = el.shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.textContent?.trim()).to.equal(invalidText);
    });

    it('should show warning state with message', async () => {
      const warnText = 'Date is in the past';
      const el = await fixture(html`
        <cds-preview-date-picker-input
          warn
          warn-text="${warnText}"
          label-text="Date"
          placeholder="mm/dd/yyyy">
        </cds-preview-date-picker-input>
      `);
      await el.updateComplete;

      const formRequirement = el.shadowRoot?.querySelector(
        '.cds--form-requirement'
      );
      expect(formRequirement?.textContent?.trim()).to.equal(warnText);
    });
  });

  describe('value', () => {
    it('shows the date it is given', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker value="2026-01-15">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      const input = el.querySelector('cds-preview-date-picker-input');
      expect(input.value).to.equal('01/15/2026');
      expect(el._adapter.getContext().startDate?.toString()).to.equal(
        '2026-01-15'
      );
    });

    it('shows the range it is given, and a new one', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker value="2026-01-05/2026-01-09">
          <cds-preview-date-picker-input
            kind="from"
            label-text="Start date"></cds-preview-date-picker-input>
          <cds-preview-date-picker-input
            kind="to"
            label-text="End date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      const [startInput, endInput] = el.querySelectorAll(
        'cds-preview-date-picker-input'
      );
      expect(startInput.value).to.equal('01/05/2026');
      expect(endInput.value).to.equal('01/09/2026');

      el.value = '2026-02-02/2026-02-06';
      await el.updateComplete;

      expect(startInput.value).to.equal('02/02/2026');
      expect(endInput.value).to.equal('02/06/2026');
      expect(el._adapter.getContext().endDate?.toString()).to.equal(
        '2026-02-06'
      );

      for (const value of ['not a date', '2026-03-02/2026-02-30']) {
        el.value = value;
        await el.updateComplete;

        expect(startInput.value).to.equal('02/02/2026');
        expect(endInput.value).to.equal('02/06/2026');
      }
    });

    it('clears the selection for an empty value', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker value="2026-01-15">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      el.value = '';
      await el.updateComplete;

      const input = el.querySelector('cds-preview-date-picker-input');
      expect(input.value).to.equal('');
      expect(el._adapter.getContext().startDate).to.be.null;
    });

    it('does not apply again the value a pick writes back', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker>
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      let applied = 0;
      const applyValue = el._applyValue.bind(el);
      el._applyValue = () => {
        applied++;
        applyValue();
      };

      el._adapter.send('INPUT_FOCUS', { inputType: 'from' });
      el._adapter.send('CALENDAR_OPEN');
      el._adapter.send('DATE_SELECT', {
        date: Temporal.PlainDate.from('2026-01-15'),
      });
      await el.updateComplete;

      expect(el.value).to.equal('2026-01-15');
      expect(applied).to.equal(0);
    });
  });

  describe('readonly', () => {
    it('closes the calendar once it is read-only, without a change event', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker value="2026-01-15">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      el._adapter.send('INPUT_FOCUS', { inputType: 'from' });
      el._adapter.send('CALENDAR_OPEN');
      await el.updateComplete;
      expect(el.open).to.be.true;

      let changes = 0;
      el.addEventListener('cds-preview-date-picker-changed', () => changes++);
      el.readonly = true;
      await el.updateComplete;
      await el.updateComplete;

      expect(el.open).to.be.false;
      expect(el._adapter.getContext().isOpen).to.be.false;
      expect(changes).to.equal(0);
    });

    it('closes a calendar kept open after a pick once it is read-only', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker>
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"></cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      el.closeOnSelect = false;
      await el.updateComplete;

      el._adapter.send('INPUT_FOCUS', { inputType: 'from' });
      el._adapter.send('CALENDAR_OPEN');
      el._adapter.send('DATE_SELECT', {
        date: Temporal.PlainDate.from('2026-01-15'),
      });
      await el.updateComplete;
      expect(el._adapter.getContext().isOpen).to.be.true;

      el.readonly = true;
      await el.updateComplete;
      await el.updateComplete;

      expect(el.open).to.be.false;
      expect(el._adapter.getContext().isOpen).to.be.false;
    });
  });
});
