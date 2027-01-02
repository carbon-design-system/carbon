/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const {
  releasedComponentsMap,
  moveImportsToCarbonReact,
} = require('./move-to-carbon-react');

/**
 * Moves components released in Carbon v12 from `@carbon/ibm-products` to
 * `@carbon/react`.
 *
 * Covers `AddSelect`, `AddSelectData`, `TruncatedText`, and code already
 * migrated to the composable `Tearsheet` and `Coachmark` (their `preview__`
 * exports). Use `ibm-products-update-tearsheet` and
 * `ibm-products-update-coachmark` first for code still on the previous APIs.
 *
 * Before:
 * import { preview__AddSelect as AddSelect, preview__TruncatedText as TruncatedText } from '@carbon/ibm-products';
 *
 * After:
 * import { AddSelect, TruncatedText } from '@carbon/react';
 */
function transformer(file, api) {
  const j = api.jscodeshift;
  const root = j(file.source);

  const changed = moveImportsToCarbonReact(j, root, releasedComponentsMap);

  return changed ? root.toSource({ quote: 'single' }) : file.source;
}

module.exports = transformer;
module.exports.parser = 'tsx';
