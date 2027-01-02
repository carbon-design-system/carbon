/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { prefix } from '../../globals/settings';
import { ICON_INDICATOR_KIND } from './defs';
import AutoAlignMixin from '../../globals/mixins/auto-align';
import { POPOVER_ALIGNMENT } from '../popover/defs';
import '../tooltip/definition-tooltip';
import ErrorFilled16 from '@carbon/icons/es/error--filled/16.js';
import ErrorFilled20 from '@carbon/icons/es/error--filled/20.js';
import WarningAltInvertedFilled16 from '@carbon/icons/es/warning--alt-inverted--filled/16.js';
import WarningAltInvertedFilled20 from '@carbon/icons/es/warning--alt-inverted--filled/20.js';
import WarningAltFilled16 from '@carbon/icons/es/warning--alt--filled/16.js';
import WarningAltFilled20 from '@carbon/icons/es/warning--alt--filled/20.js';
import UndefinedFilled16 from '@carbon/icons/es/undefined--filled/16.js';
import UndefinedFilled20 from '@carbon/icons/es/undefined--filled/20.js';
import CheckmarkFilled16 from '@carbon/icons/es/checkmark--filled/16.js';
import CheckmarkFilled20 from '@carbon/icons/es/checkmark--filled/20.js';
import CheckmarkOutline16 from '@carbon/icons/es/checkmark--outline/16.js';
import CheckmarkOutline20 from '@carbon/icons/es/checkmark--outline/20.js';
import InProgress16 from '@carbon/icons/es/in-progress/16.js';
import InProgress20 from '@carbon/icons/es/in-progress/20.js';
import Incomplete16 from '@carbon/icons/es/incomplete/16.js';
import Incomplete20 from '@carbon/icons/es/incomplete/20.js';
import CircleDash16 from '@carbon/icons/es/circle-dash/16.js';
import CircleDash20 from '@carbon/icons/es/circle-dash/20.js';
import PendingFilled16 from '@carbon/icons/es/pending--filled/16.js';
import PendingFilled20 from '@carbon/icons/es/pending--filled/20.js';
import UnknownFilled16 from '@carbon/icons/es/unknown--filled/16.js';
import UnknownFilled20 from '@carbon/icons/es/unknown--filled/20.js';
import WarningSquareFilled16 from '@carbon/icons/es/warning-square--filled/16.js';
import WarningSquareFilled20 from '@carbon/icons/es/warning-square--filled/20.js';
export { ICON_INDICATOR_KIND };

import { iconLoader } from '../../globals/internal/icon-loader';
import styles from './icon-indicator.scss?lit';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';

const iconMap = {
  [ICON_INDICATOR_KIND.FAILED]: {
    16: ErrorFilled16,
    20: ErrorFilled20,
  },
  [ICON_INDICATOR_KIND['CAUTION-MAJOR']]: {
    16: WarningAltInvertedFilled16,
    20: WarningAltInvertedFilled20,
  },
  [ICON_INDICATOR_KIND['CAUTION-MINOR']]: {
    16: WarningAltFilled16,
    20: WarningAltFilled20,
  },
  [ICON_INDICATOR_KIND.UNDEFINED]: {
    16: UndefinedFilled16,
    20: UndefinedFilled20,
  },
  [ICON_INDICATOR_KIND.SUCCEEDED]: {
    16: CheckmarkFilled16,
    20: CheckmarkFilled20,
  },
  [ICON_INDICATOR_KIND.NORMAL]: {
    16: CheckmarkOutline16,
    20: CheckmarkOutline20,
  },
  [ICON_INDICATOR_KIND['IN-PROGRESS']]: {
    16: InProgress16,
    20: InProgress20,
  },
  [ICON_INDICATOR_KIND.INCOMPLETE]: {
    16: Incomplete16,
    20: Incomplete20,
  },
  [ICON_INDICATOR_KIND['NOT-STARTED']]: {
    16: CircleDash16,
    20: CircleDash20,
  },
  [ICON_INDICATOR_KIND.PENDING]: {
    16: PendingFilled16,
    20: PendingFilled20,
  },
  [ICON_INDICATOR_KIND.UNKNOWN]: {
    16: UnknownFilled16,
    20: UnknownFilled20,
  },
  [ICON_INDICATOR_KIND.INFORMATIVE]: {
    16: WarningSquareFilled16,
    20: WarningSquareFilled20,
  },
};

/**
 * Icon Indicator.
 *
 * @element cds-icon-indicator
 */
@customElement(`${prefix}-icon-indicator`)
class CDSIconIndicator extends AutoAlignMixin(LitElement) {
  /**
   * Specify how the tooltip should align with the icon in compact mode
   */
  @property({ reflect: true })
  align: POPOVER_ALIGNMENT = POPOVER_ALIGNMENT.RIGHT;

  /**
   * Will auto-align the tooltip in compact mode. Defaults to `true` when
   * `enable-v12-autoalign` is enabled, and to `false` otherwise.
   */
  @property({ type: Boolean, reflect: false })
  autoalign?: boolean;

  /**
   * When true, displays only the icon with the label in a tooltip
   */
  @property({ type: Boolean, reflect: true })
  compact = false;

  /**
   * Description for the icon announced to screen readers in compact mode.
   * Defaults to `label` when not provided.
   */
  @property({ attribute: 'icon-description' })
  iconDescription?: string;

  /**
   * Icon indicator should be size 16 or 20
   */
  @property({
    reflect: true,
    converter: {
      // Keep the numeric default implicit and preserve explicit HTML attributes.
      toAttribute(value: number | string) {
        return value === 16 ? null : value;
      },
    },
  })
  size = 16;

  /**
   * Label next to the icon.
   */
  @property()
  label!: string;

  /**
   * Icon Indicator kind
   */
  @property({ reflect: true })
  kind!: ICON_INDICATOR_KIND;

  render() {
    const IconComponent = iconMap[this.kind]?.[this.size];
    const iconElement = iconLoader(IconComponent, { size: this.size });

    if (this.compact) {
      return html`
        <cds-definition-tooltip
          align=${this.align}
          .autoalign=${this.autoalign}
          open-on-hover>
          ${iconElement}
          <span class="${prefix}--visually-hidden"
            >${this.iconDescription ?? this.label}</span
          >
          <span slot="definition">${this.label}</span>
        </cds-definition-tooltip>
      `;
    }

    return html`${iconElement}${this.label}`;
  }

  static styles = styles;
}

export default CDSIconIndicator;
