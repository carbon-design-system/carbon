/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { html } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { property } from 'lit/decorators.js';
import { prefix } from '../../globals/settings';
import CDSLink from '../link/link';
import { TILE_COLOR_SCHEME } from './defs';
import styles from './tile.scss?lit';
import AILabel24 from '@carbon/icons/es/ai-label/24.js';
import ArrowRight16 from '@carbon/icons/es/arrow--right/16.js';
import Error16 from '@carbon/icons/es/error/16.js';
import { iconLoader } from '../../globals/internal/icon-loader';
import { isFeatureFlagEnabled } from '../feature-flags';

/**
 * Clickable tile.
 *
 * @element cds-clickable-tile
 */
class CDSClickableTile extends CDSLink {
  static is = `${prefix}-clickable-tile`;

  protected get _classes(): ReturnType<typeof classMap> {
    const { colorScheme, disabled, hasRoundedCorners, aiLabel } = this;
    return classMap({
      [`${prefix}--link`]: true,
      [`${prefix}--link--disabled`]: disabled,
      [`${prefix}--tile`]: true,
      [`${prefix}--tile--clickable`]: true,
      [`${prefix}--tile--${colorScheme}`]: colorScheme,
      [`${prefix}--tile--ai-label-rounded`]: aiLabel && hasRoundedCorners,
    });
  }

  /**
   * The color scheme.
   *
   * @default
   */
  @property({ attribute: 'color-scheme', reflect: true })
  colorScheme = TILE_COLOR_SCHEME.REGULAR;

  /**
   * The a11y role for `<a>`.
   */
  @property({ attribute: 'link-role' })
  linkRole = 'button';

  /**
   * Specify if the `ClickableTile` component should be rendered with rounded corners.
   * Only valid when `ai-label` prop is present
   */
  @property({ type: Boolean, attribute: 'has-rounded-corners' })
  hasRoundedCorners = false;

  @property({ type: Boolean, attribute: 'ai-label' })
  aiLabel = false;

  /**
   * @returns The inner content.
   */
  protected _renderInner() {
    const v12DefaultIcons = isFeatureFlagEnabled(
      'enable-v12-tile-default-icons',
      this
    );

    const defaultIcon =
      v12DefaultIcons && !this._hasIcon
        ? this.disabled
          ? iconLoader(Error16, { class: `${prefix}--tile--disabled-icon` })
          : iconLoader(ArrowRight16, { class: `${prefix}--tile--icon` })
        : '';

    return html`
      ${super._renderInner()}
      ${this.aiLabel
        ? iconLoader(AILabel24, { class: `${prefix}--tile--ai-label-icon` })
        : ''}
      <slot name="decorator"></slot>
      ${defaultIcon}
    `;
  }

  /**
   * A selector that will return the AI Label item.
   */
  static get aiLabelItem() {
    return `${prefix}-ai-label`;
  }

  static styles = styles;
}

export default CDSClickableTile;
