/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { wrapFocus } from '@carbon/web-components/es/utilities/wrapFocus/wrapFocus.js';
import { expect, fixture, html } from '@open-wc/testing';

function keydown(target, init = {}) {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

describe('wrapFocus', () => {
  let first;
  let middle;
  let last;
  let tabbables;
  let lastResult;

  beforeEach(async () => {
    const container = await fixture(html`
      <div>
        <button id="first">First</button>
        <button id="middle">Middle</button>
        <button id="last">Last</button>
      </div>
    `);
    first = container.querySelector('#first');
    middle = container.querySelector('#middle');
    last = container.querySelector('#last');
    tabbables = [first, middle, last];
    container.addEventListener('keydown', (event) => {
      lastResult = wrapFocus(event, tabbables);
    });
  });

  it('wraps Tab on the last element to the first', () => {
    last.focus();

    const event = keydown(last);

    expect(event.defaultPrevented).to.be.true;
    expect(document.activeElement).to.equal(first);
  });

  it('wraps Shift+Tab on the first element to the last', () => {
    first.focus();

    const event = keydown(first, { shiftKey: true });

    expect(event.defaultPrevented).to.be.true;
    expect(document.activeElement).to.equal(last);
  });

  it('does not wrap Tab on a middle element', () => {
    middle.focus();

    const event = keydown(middle);

    expect(event.defaultPrevented).to.be.false;
    expect(document.activeElement).to.equal(middle);
  });

  it('does not wrap Shift+Tab on a middle element or the last element', () => {
    last.focus();

    expect(keydown(last, { shiftKey: true }).defaultPrevented).to.be.false;
    expect(keydown(middle, { shiftKey: true }).defaultPrevented).to.be.false;
  });

  it('ignores keys other than Tab', () => {
    last.focus();

    const event = keydown(last, { key: 'Enter' });

    expect(event.defaultPrevented).to.be.false;
    expect(document.activeElement).to.equal(last);
  });

  it('ignores events that do not come from a tabbable element', () => {
    const event = keydown(last.parentElement);

    expect(lastResult).to.be.false;
    expect(event.defaultPrevented).to.be.false;
  });

  it('does nothing when there are no tabbable elements', () => {
    tabbables = [];

    const event = keydown(last);

    expect(lastResult).to.be.false;
    expect(event.defaultPrevented).to.be.false;
  });

  it('wraps from the innermost tabbable when tabbables are nested', () => {
    const outer = document.createElement('div');
    outer.tabIndex = 0;
    last.parentElement.appendChild(outer);
    outer.appendChild(last);
    tabbables = [first, outer, last];

    const event = keydown(last);

    expect(event.defaultPrevented).to.be.true;
    expect(document.activeElement).to.equal(first);
  });

  it('ignores tabbable elements that are visibility: hidden', () => {
    last.style.visibility = 'hidden';
    middle.focus();

    // `middle` is now the last element that can take focus.
    const event = keydown(middle);

    expect(event.defaultPrevented).to.be.true;
    expect(document.activeElement).to.equal(first);
  });

  it('returns whether focus was wrapped', () => {
    keydown(last);
    expect(lastResult).to.be.true;

    keydown(middle);
    expect(lastResult).to.be.false;
  });
});
