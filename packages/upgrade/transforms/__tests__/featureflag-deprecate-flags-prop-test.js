/**
 * Copyright IBM Corp. 2016, 2023
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const { defineTest, defineInlineTest } = require('jscodeshift/dist/testUtils');
const transform = require('../featureflag-deprecate-flags-prop');

defineTest(__dirname, 'featureflag-deprecate-flags-prop');

defineInlineTest(
  transform,
  {},
  `<FeatureFlags flags={{ 'enable-v12-autoalign': true, 'enable-treeview-controllable': true }}><App /></FeatureFlags>`,
  `<FeatureFlags enableTreeviewControllable><App /></FeatureFlags>`,
  'omits the removed autoalign setting while preserving other flags'
);
