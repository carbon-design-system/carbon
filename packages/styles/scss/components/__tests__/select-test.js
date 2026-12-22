/**
 * Copyright IBM Corp. 2018, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @jest-environment node
 */

'use strict';

const postcss = require('postcss');
const { SassRenderer } = require('@carbon/test-utils/scss');

const { render } = SassRenderer.create(__dirname);

describe('scss/components/select', () => {
  test('Public API', async () => {
    const { unwrap } = await render(`
      @use 'sass:meta';
      @use '../select';

      $_: get('mixin', meta.mixin-exists('select', 'select'));
    `);
    expect(unwrap('mixin')).toBe(true);
  });

  test('disabled inline select styles its siblings but not its options', async () => {
    const { result } = await render(`
      @use '../select';
    `);
    const selectors = [];

    postcss.parse(result.css.toString()).walkRules((rule) => {
      selectors.push(...rule.selectors);
    });

    // A universal selector after `~` is matched against every `<option>`, and
    // each check walks all previous options, so large selects render slowly.
    expect(selectors.filter((selector) => /~\s*\*$/.test(selector))).toEqual(
      []
    );
    expect(selectors).toContain(
      '.cds--select--inline .cds--select-input:disabled ~ :not(option, optgroup)'
    );
  });
});
