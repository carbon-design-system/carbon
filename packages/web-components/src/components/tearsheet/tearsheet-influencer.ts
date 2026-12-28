/**
 *
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { property } from 'lit/decorators.js';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { prefix } from '../../globals/settings.js';
import CDSTearsheetPanel from './tearsheet-panel';

/**
 * Tearsheet Influencer component - Left-side panel for contextual information.
 * Automatically converts to a slide-in panel on small screens.
 *
 * @element cds-tearsheet-influencer
 * @slot - Content for the influencer panel
 * @fires cds-tearsheet-influencer-closed - Fired when the influencer panel is closed (mobile only)
 */
@customElement(`${prefix}-tearsheet-influencer`)
class CDSTearsheetInfluencer extends CDSTearsheetPanel {
  @property({ reflect: true })
  slot = 'influencer';

  panelType = 'influencer' as const;
  placement = 'left' as const;

  @property({
    type: Boolean,
    reflect: true,
    attribute: 'influencer-panel-open',
  })
  influencerPanelOpen: boolean = false;

  @property({ attribute: 'influencer-panel-aria-label' })
  influencerPanelAriaLabel: string = 'Influencer panel';

  override get isOpen() {
    return this.influencerPanelOpen;
  }
  override set isOpen(val: boolean) {
    this.influencerPanelOpen = val;
  }

  override get ariaLabelText() {
    return this.influencerPanelAriaLabel || 'Influencer panel';
  }

  protected handleCloseEvent(): void {
    this.dispatchEvent(
      new CustomEvent(`${prefix}-tearsheet-influencer-closed`, {
        bubbles: true,
        composed: true,
      })
    );
  }
}

export default CDSTearsheetInfluencer;
