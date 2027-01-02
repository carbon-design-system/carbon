/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const { defineTest } = require('jscodeshift/dist/testUtils');

defineTest(__dirname, 'ibm-products-to-carbon-react');
defineTest(
  __dirname,
  'ibm-products-to-carbon-react',
  null,
  'ibm-products-to-carbon-react-existing'
);
defineTest(
  __dirname,
  'ibm-products-to-carbon-react',
  null,
  'ibm-products-to-carbon-react-types'
);
defineTest(
  __dirname,
  'ibm-products-to-carbon-react',
  null,
  'ibm-products-to-carbon-react-noop'
);
