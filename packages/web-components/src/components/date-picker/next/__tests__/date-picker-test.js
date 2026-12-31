/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/date-picker/next/index.js';
import { fixture, html, expect, oneEvent } from '@open-wc/testing';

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

    it('defaults allowInput to true and keeps the input editable', async () => {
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

      expect(el.allowInput).to.be.true;

      const input = el
        .querySelector('cds-preview-date-picker-input')
        ?.shadowRoot?.querySelector('input');
      expect(input).to.exist;
      expect(input?.hasAttribute('readonly')).to.be.false;
    });

    it('sets the input read-only when allowInput is false', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker allow-input="false">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      expect(el.allowInput).to.be.false;

      const inputEl = el.querySelector('cds-preview-date-picker-input');
      const input = inputEl?.shadowRoot?.querySelector('input');
      const calendarButton = inputEl?.shadowRoot?.querySelector(
        'button.cds--date-picker__icon'
      );
      expect(input).to.exist;
      expect(input?.hasAttribute('readonly')).to.be.true;
      expect(calendarButton).to.exist;
      expect(calendarButton?.disabled).to.be.false;
    });

    it('opens the calendar from the button when allowInput is false', async () => {
      const el = await fixture(html`
        <cds-preview-date-picker allow-input="false">
          <cds-preview-date-picker-input
            kind="single"
            label-text="Date"
            placeholder="mm/dd/yyyy">
          </cds-preview-date-picker-input>
        </cds-preview-date-picker>
      `);
      await el.updateComplete;

      const inputEl = el.querySelector('cds-preview-date-picker-input');
      const calendarButton = inputEl?.shadowRoot?.querySelector(
        'button.cds--date-picker__icon'
      );
      expect(calendarButton).to.exist;
      expect(calendarButton?.disabled).to.be.false;

      calendarButton.click();
      await el.updateComplete;

      expect(el.open).to.be.true;
      const calendar = el.shadowRoot?.querySelector(
        'cds-preview-date-picker-calendar'
      );
      expect(calendar).to.exist;
    });

    it('commits a typed valid date and fires the change event', async () => {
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

      const inputEl = el.querySelector('cds-preview-date-picker-input');
      const input = inputEl?.shadowRoot?.querySelector('input');
      expect(input).to.exist;

      const changePromise = oneEvent(el, 'cds-preview-date-picker-changed');
      input.value = '01/15/2026';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;

      const { detail } = await changePromise;
      expect(detail.selectedDates).to.have.length(1);
      expect(String(detail.selectedDates[0])).to.equal('2026-01-15');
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
});
