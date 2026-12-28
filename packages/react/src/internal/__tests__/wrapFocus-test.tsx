/**
 * Copyright IBM Corp. 2020, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { wrapFocusWithoutSentinels } from '../wrapFocus';

describe('wrapFocusWithoutSentinels', () => {
  let container: HTMLDivElement;
  let button1: HTMLButtonElement;

  beforeEach(() => {
    container = document.createElement('div');
    container.innerHTML = `
      <button id="button-0">Button 0</button>
      <button id="button-1">Button 1</button>
    `;
    document.body.appendChild(container);
    const element = container.querySelector('#button-1');

    if (!(element instanceof HTMLButtonElement)) {
      throw new Error('Expected the second button in the container.');
    }

    button1 = element;
  });

  afterEach(() => {
    container.remove();
  });

  it('should not throw an error when called during keydown event', () => {
    const event = new KeyboardEvent('keydown', { key: 'Tab' });

    expect(() =>
      wrapFocusWithoutSentinels({
        containerNode: container,
        currentActiveNode: button1,
        event,
      })
    ).not.toThrow();
  });

  it('should throw an error when called during unsupported event', () => {
    const event = new FocusEvent('focusin');
    const originalEnv = process.env.NODE_ENV;

    process.env.NODE_ENV = 'development';

    expect(() =>
      wrapFocusWithoutSentinels({
        containerNode: container,
        currentActiveNode: button1,
        // @ts-expect-error: Pass a focus event to test unsupported event
        // handling.
        event,
      })
    ).toThrow(
      /^Error: wrapFocusWithoutSentinels\(\.\.\.\) called in unsupported focusin event\.\s+Call wrapFocusWithoutSentinels\(\.\.\.\) from onKeyDown instead\.$/
    );

    process.env.NODE_ENV = originalEnv;
  });
});
