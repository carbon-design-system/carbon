/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const { defineTest } = require('jscodeshift/dist/testUtils');

const fixtures = [
  // aliased import, merged into an existing `lit/decorators.js` import
  'wc-carbon-element-to-lit',
  // unaliased `carbonElement`: import replaced, use sites renamed
  'wc-carbon-element-to-lit-unaliased',
  // existing Lit `customElement` binding reused; relative import path
  'wc-carbon-element-to-lit-existing',
  // other names imported from the module stay and are reported; `lib/` path;
  // no existing `lit/decorators.js` import
  'wc-carbon-element-to-lit-other-names',
  // already migrated: unchanged
  'wc-carbon-element-to-lit-noop',
];

for (const fixture of fixtures) {
  defineTest(__dirname, 'wc-carbon-element-to-lit', null, fixture);
}
