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

describe('scss/components/text-area', () => {
  test('Public API', async () => {
    const { unwrap } = await render(`
       @use 'sass:meta';
       @use '../text-area';

       $_: get('mixin', meta.mixin-exists('text-area', 'text-area'));
     `);
    expect(unwrap('mixin')).toBe(true);
  });

  test('text area fills its wrapper unless `cols` is set', async () => {
    const { result } = await render(`
      @use '../text-area';
    `);
    const declarations = {};

    postcss.parse(result.css.toString()).walkDecls('inline-size', (decl) => {
      declarations[decl.parent.selector] = decl.value;
    });

    expect(declarations['.cds--text-area']).toBe('100%');
    expect(
      declarations['.cds--text-area__wrapper--cols > .cds--text-area']
    ).toBe('auto');
  });
});
