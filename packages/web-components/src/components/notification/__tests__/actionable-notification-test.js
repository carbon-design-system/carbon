/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '@carbon/web-components/es/components/notification/index.js';
import CDSActionableNotification from '@carbon/web-components/es/components/notification/actionable-notification.js';
import { expect, fixture } from '@open-wc/testing';

const prefix = 'cds';

async function createActionable(properties = {}, content = '') {
  const el = new CDSActionableNotification();
  el.hasFocus = false;
  Object.assign(el, properties);
  el.innerHTML = content;
  return fixture(el);
}

describe('cds-actionable-notification', () => {
  it('renders with an alertdialog role', async () => {
    const el = await createActionable();

    expect(el).to.have.attribute('role', 'alertdialog');
  });

  it('preserves a custom role', async () => {
    const el = new CDSActionableNotification();
    el.hasFocus = false;
    el.setAttribute('role', 'status');
    await fixture(el);

    expect(el).to.have.attribute('role', 'status');
  });

  it('uses the status icon description as its accessible label', async () => {
    const el = await createActionable({
      statusIconDescription: 'notification',
    });
    const statusIcon = el.shadowRoot?.querySelector(
      `.${prefix}--toast-notification__icon`
    );

    expect(statusIcon).to.exist;
    expect(statusIcon).to.have.attribute('aria-label', 'notification');
    expect(statusIcon).to.not.have.attribute('aria-hidden');
  });

  it('renders title, subtitle, and caption properties', async () => {
    const el = await createActionable({
      title: 'A title',
      subtitle: 'A subtitle',
      caption: '00:00:00 AM',
    });

    expect(
      el.shadowRoot
        ?.querySelector(`.${prefix}--actionable-notification__title`)
        ?.textContent.trim()
    ).to.equal('A title');
    expect(
      el.shadowRoot
        ?.querySelector(`.${prefix}--actionable-notification__subtitle`)
        ?.textContent.trim()
    ).to.equal('A subtitle');
    expect(
      el.shadowRoot
        ?.querySelector(`.${prefix}--actionable-notification__caption`)
        ?.textContent.trim()
    ).to.equal('00:00:00 AM');
  });

  it('renders additional content in the default slot', async () => {
    const el = await createActionable({}, '<a href="#">Additional content</a>');

    expect(el.querySelector('a')?.textContent).to.equal('Additional content');
  });

  it('closes when Escape is pressed', async () => {
    const el = await createActionable();

    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      })
    );
    await el.updateComplete;

    expect(el.open).to.be.false;
  });

  it('remains open on Escape when close-on-escape is false', async () => {
    const el = await createActionable({ closeOnEscape: false });

    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      })
    );
    await el.updateComplete;

    expect(el.open).to.be.true;
  });

  it('uses inline notification styling when inline', async () => {
    const el = await createActionable({ inline: true });

    expect(
      el.shadowRoot?.querySelector(`.${prefix}--inline-notification__icon`)
    ).to.exist;
  });

  it('configures its action button from notification state', async () => {
    const el = await createActionable(
      { inline: true, lowContrast: true, hideCloseButton: true },
      `<${prefix}-actionable-notification-button slot="action">
        Action
      </${prefix}-actionable-notification-button>`
    );
    const actionButton = el.querySelector(
      `${prefix}-actionable-notification-button`
    );

    expect(actionButton).to.have.attribute('kind', 'ghost');
    expect(actionButton).to.have.attribute('low-contrast', 'true');
    expect(actionButton).to.have.attribute('hide-close-button', 'true');
    expect(actionButton).to.have.attribute('size', 'sm');
  });

  it('sets the action button kind to tertiary in toast mode', async () => {
    const el = await createActionable(
      {},
      `<${prefix}-actionable-notification-button slot="action">
        Action
      </${prefix}-actionable-notification-button>`
    );
    const actionButton = el.querySelector(
      `${prefix}-actionable-notification-button`
    );

    expect(actionButton).to.have.attribute('kind', 'tertiary');
  });

  describe('focus wrap', () => {
    const actionMarkup = `<a href="#" id="first-link">Link</a>`;

    function pressTab(target, shiftKey = false) {
      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
        composed: true,
      });
      target.dispatchEvent(event);
      return event;
    }

    it('does not render focus sentinels', async () => {
      const el = await createActionable();

      expect(el.shadowRoot.querySelector('#start-sentinel')).to.not.exist;
      expect(el.shadowRoot.querySelector('#end-sentinel')).to.not.exist;
      expect(el.shadowRoot.textContent).to.not.contain('Focus sentinel');
    });

    it('wraps Tab from the close button to the first tabbable element', async () => {
      const el = await createActionable({}, actionMarkup);
      const closeButton = el.shadowRoot.querySelector('button');
      const firstLink = el.querySelector('#first-link');
      closeButton.focus();

      const event = pressTab(closeButton);

      expect(event.defaultPrevented).to.be.true;
      expect(el.ownerDocument.activeElement).to.equal(firstLink);
    });

    it('wraps Shift+Tab from the first tabbable element to the close button', async () => {
      const el = await createActionable({}, actionMarkup);
      const closeButton = el.shadowRoot.querySelector('button');
      const firstLink = el.querySelector('#first-link');
      firstLink.focus();

      const event = pressTab(firstLink, true);

      expect(event.defaultPrevented).to.be.true;
      expect(el.shadowRoot.activeElement).to.equal(closeButton);
    });

    it('wraps focus through a slotted action button', async () => {
      const el = await createActionable(
        {},
        `<${prefix}-actionable-notification-button slot="action" id="action">
          Action
        </${prefix}-actionable-notification-button>`
      );
      const actionButton = el.querySelector('#action');
      await actionButton.updateComplete;
      const closeButton = el.shadowRoot.querySelector('button');

      // Shift+Tab on the action button (first tabbable) wraps to the close button.
      actionButton.focus();
      const backward = pressTab(actionButton, true);
      expect(backward.defaultPrevented).to.be.true;
      expect(el.shadowRoot.activeElement).to.equal(closeButton);

      // Tab on the close button (last tabbable) wraps to the action button,
      // and its delegated focus lands on the inner button.
      const forward = pressTab(closeButton);
      expect(forward.defaultPrevented).to.be.true;
      expect(el.ownerDocument.activeElement).to.equal(actionButton);
      expect(actionButton.shadowRoot.activeElement).to.equal(
        actionButton.shadowRoot.querySelector('button')
      );
    });

    it('skips the hidden close button when hide-close-button is set', async () => {
      const el = await createActionable(
        { hideCloseButton: true },
        `<${prefix}-actionable-notification-button slot="action" id="action">
          Action
        </${prefix}-actionable-notification-button>`
      );
      const actionButton = el.querySelector('#action');
      await actionButton.updateComplete;

      // The action button is the only visible tabbable element, so both
      // directions wrap onto it.
      actionButton.focus();
      expect(pressTab(actionButton).defaultPrevented).to.be.true;
      expect(pressTab(actionButton, true).defaultPrevented).to.be.true;
      expect(el.ownerDocument.activeElement).to.equal(actionButton);
    });

    it('does not intercept Tab between inner tabbable elements', async () => {
      const el = await createActionable({}, actionMarkup);
      const firstLink = el.querySelector('#first-link');
      firstLink.focus();

      const event = pressTab(firstLink);

      expect(event.defaultPrevented).to.be.false;
    });

    it('does not wrap focus when the role is not alertdialog', async () => {
      const el = await createActionable({}, actionMarkup);
      el.setAttribute('role', 'status');
      const closeButton = el.shadowRoot.querySelector('button');
      closeButton.focus();

      const event = pressTab(closeButton);

      expect(event.defaultPrevented).to.be.false;
    });
  });
});
