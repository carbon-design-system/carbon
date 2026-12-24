/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { selectionDuration, trackSelection } from '../src';

describe('selection geometry', () => {
  it('scales with distance in either direction and respects the limit', () => {
    expect(selectionDuration(0)).toBe(70);
    expect(selectionDuration(10)).toBeLessThan(selectionDuration(100));
    expect(selectionDuration(-30)).toBe(selectionDuration(30));
    expect(selectionDuration(100000)).toBe(700);
    expect(selectionDuration(1000, 150)).toBe(150);
  });
  it('keeps a disabled option out of the crossfade and cleans up', () => {
    const root = document.createElement('div');
    root.style.setProperty('--cds-selection-limit', '240ms');
    root.style.setProperty('--cds-selection-travel', '0');
    const items = [0, 1, 2].map((index) => {
      const el = root.appendChild(document.createElement('button'));
      el.disabled = index === 1;
      Object.defineProperty(el, 'offsetWidth', { value: 50 });
      el.getBoundingClientRect = () => ({
        left: 0,
        top: index * 30,
        width: 50,
        height: 30,
      });
      return el;
    });
    const stop = trackSelection(root, { option: 'button' });
    function focus(index) {
      items[index].dispatchEvent(new Event('focusin', { bubbles: true }));
    }
    focus(0);
    focus(1);
    expect(root.style.getPropertyValue('--cds-select-to')).toMatch(/^0px /);
    focus(2);
    expect(root.style.getPropertyValue('--cds-select-time')).toBe('0ms');
    expect(root.style.getPropertyValue('--cds-select-fade')).toBe(
      selectionDuration(60) / 2 + 'ms'
    );
    stop();
    focus(0);
    expect(root.dataset.carbonSelection).toBeUndefined();
  });
});

it('cancels a press and resumes from the selected option', () => {
  const root = document.createElement('div');
  root.style.setProperty('--cds-selection-limit', '240ms');
  const [first, second] = [0, 1].map((index) => {
    const el = root.appendChild(document.createElement('button'));
    el.setAttribute('aria-selected', String(index === 0));
    Object.defineProperty(el, 'offsetWidth', { value: 50 });
    el.getBoundingClientRect = () => ({
      left: index * 50,
      top: 0,
      width: 50,
      height: 30,
    });
    return el;
  });
  const stop = trackSelection(root, {
    option: 'button',
    selected: '[aria-selected="true"]',
  });
  const initial = root.style.getPropertyValue('--cds-select-to');
  second.dispatchEvent(
    Object.assign(new Event('pointerdown', { bubbles: true }), {
      button: 0,
      isPrimary: true,
      clientX: 65,
      pointerId: 1,
    })
  );
  expect(root.style.getPropertyValue('--cds-select-to')).not.toEqual(initial);
  second.dispatchEvent(new Event('pointercancel', { bubbles: true }));
  expect(root.style.getPropertyValue('--cds-select-to')).toEqual(initial);
  expect(first.getAttribute('aria-selected')).toBe('true');
  stop();
});
