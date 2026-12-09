/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html } from '@open-wc/testing';
import '@carbon/web-components/es/components/structured-list/index.js';

describe('cds-structured-list-row', () => {
  it('should preserve the accessible name and title supplied by selection-icon-title', async () => {
    const el = await fixture(html`
      <cds-structured-list-row
        selection-name="plans"
        selection-icon-title="Selected row"
        selected>
        <cds-structured-list-cell>Plan A</cds-structured-list-cell>
      </cds-structured-list-row>
    `);
    const icon = el.shadowRoot.querySelector('svg');

    expect(icon.getAttribute('role')).to.equal('img');
    expect(icon.getAttribute('aria-label')).to.equal('Selected row');
    expect(icon.getAttribute('aria-hidden')).not.to.equal('true');
    expect(icon.getAttribute('title')).to.equal('Selected row');
  });
});
