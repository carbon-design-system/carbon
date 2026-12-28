/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html } from '@open-wc/testing';
// Don't import any other component in this file. Another import could register
// `cds-button` and hide the bug this test checks for. Each test file runs
// in its own page, so imports in other test files don't affect this one.
import '@carbon/web-components/es/components/data-table/index.js';

describe('data-table registration', () => {
  it('should upgrade the batch actions Cancel button', async () => {
    const el = await fixture(html`
      <cds-table-batch-actions
        active
        selected-rows-count="1"></cds-table-batch-actions>
    `);
    const cancel = el.shadowRoot.querySelector('cds-button');

    expect(customElements.get('cds-button')).to.exist;
    expect(cancel).to.be.instanceOf(customElements.get('cds-button'));
    await cancel.updateComplete;
    expect(cancel.shadowRoot.querySelector('button')).to.exist;
  });
});
