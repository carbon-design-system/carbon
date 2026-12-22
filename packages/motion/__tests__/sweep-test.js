/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { observeViewSweep } from '../src';
import { compileString } from 'sass';

describe('disclosure sweep', () => {
  it('limits the moving edge to a quarter of the current box and the supplied token', () => {
    const { css } = compileString(
      `@use 'index' as motion;
 .surface { @include motion.view-sweep('.open', 1rem); }`,
      { loadPaths: [__dirname + '/..'] }
    );
    expect(css).toContain('min(25%, 1rem)');
    expect(css).toContain('[data-carbon-sweeping]');
  });
  it('ignores children and follows reversal and cancellation', () => {
    const node = document.createElement('div');
    const child = node.appendChild(document.createElement('div'));
    observeViewSweep(node);
    function send(el, type) {
      el.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true }), {
          propertyName: 'height',
        })
      );
    }
    const moving = () => node.hasAttribute('data-carbon-sweeping');
    send(child, 'transitionrun');
    expect(moving()).toBe(false);
    send(node, 'transitionrun');
    expect(moving()).toBe(true);
    send(node, 'transitioncancel');
    expect(moving()).toBe(false);
    send(node, 'transitionrun');
    expect(moving()).toBe(true);
    send(node, 'transitionend');
    expect(moving()).toBe(false);
  });
});
