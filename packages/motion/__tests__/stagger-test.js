/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { staggerDelays, staggerItems } from '../src';

describe('stagger', () => {
  it('scales by size and caps the last start, including on exit', () => {
    expect(staggerDelays([])).toEqual([]);
    expect(staggerDelays([30, 48, 96, 30])).toEqual([0, 16, 40, 72]);
    expect(staggerDelays([30, 48, 96, 30], true)).toEqual([0, 8, 20, 36]);
    const large = Array(100).fill(96);
    expect(staggerDelays(large).at(-1)).toBeCloseTo(150);
    expect(staggerDelays(large, true).at(-1)).toBeCloseTo(75);
  });
  it('lands an in-flight sequence on rapid additions', () => {
    const owner = document.createElement('div');
    const row = document.createElement('div');
    row.style.setProperty('--cds-stagger-enter', '1');
    row.style.setProperty('--cds-stagger-animation', 'fade');
    row.getAnimations = () => [
      { animationName: 'fade', finished: Promise.resolve() },
    ];
    staggerItems(owner, [row]);
    expect(row.dataset.carbonStagger).toBe('enter');
    staggerItems(owner, [row, document.createElement('div')]);
    expect(row.dataset.carbonStagger).toBeUndefined();
  });
  it('dismisses synchronously without opt-in or with reduced motion', () => {
    const done = jest.fn();
    staggerItems(
      document.createElement('div'),
      [document.createElement('div')],
      done
    );
    expect(done).toHaveBeenCalledTimes(1);
  });
});
