/**
 *
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { property } from 'lit/decorators.js';
import { prefix } from '../../globals/settings';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import CDSTearsheetPanel from './tearsheet-panel';

/**
 * Tearsheet Summary Content component - Right-side panel for summary details.
 * Automatically converts to a slide-in panel on small screens.
 *
 * @element cds-tearsheet-summary-content
 * @slot - Content for the summary panel
 * @fires cds-tearsheet-summary-closed - Fired when the summary panel is closed (mobile only)
 */
@customElement(`${prefix}-tearsheet-summary-content`)
class CDSTearsheetSummaryContent extends CDSTearsheetPanel {
  @property({ reflect: true })
  slot = 'summary-content';

  panelType = 'summary-content' as const;
  placement = 'right' as const;

  @property({ type: Boolean, reflect: true, attribute: 'summary-panel-open' })
  summaryPanelOpen: boolean = false;

  @property({ attribute: 'summary-panel-aria-label' })
  summaryPanelAriaLabel: string = 'Summary panel';

  override get isOpen() {
    return this.summaryPanelOpen;
  }
  override set isOpen(val: boolean) {
    this.summaryPanelOpen = val;
  }

  override get ariaLabelText() {
    return this.summaryPanelAriaLabel || 'Summary panel';
  }

  protected handleCloseEvent(): void {
    this.dispatchEvent(
      new CustomEvent(`${prefix}-tearsheet-summary-closed`, {
        bubbles: true,
        composed: true,
      })
    );
  }
}

export default CDSTearsheetSummaryContent;
