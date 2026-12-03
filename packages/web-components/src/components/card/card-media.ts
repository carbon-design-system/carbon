/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';
import { classMap } from 'lit/directives/class-map.js';
import { prefix } from '../../globals/settings';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import {
  cardContext,
  cardDefaultContext,
  type CardContextValue,
} from './card-context';
import styles from './card.scss?lit';

/**
 * Valid aspect-ratio values for the media slot.
 */
type AspectRatio =
  | '16x9'
  | '9x16'
  | '2x1'
  | '1x2'
  | '4x3'
  | '3x4'
  | '1x1'
  | string;

/**
 * Card media — aspect-ratio media slot.
 *
 * @element cds-card-media
 * @slot - Default slot for an image, video, or other media content.
 */
@customElement(`${prefix}-card-media`)
class CDSCardMedia extends LitElement {
  @consume({ context: cardContext, subscribe: true })
  @state()
  private _cardContext: CardContextValue = cardDefaultContext;

  /**
   * Aspect ratio of the media container in vertical layout.
   * E.g. `'16x9'`, `'4x3'`, `'1x1'`. Ignored in horizontal layout.
   * @default '1x1'
   */
  @property({ type: String, reflect: true })
  ratio: AspectRatio = '1x1';

  /**
   * Width of the media column in horizontal layout.
   * Accepts any valid CSS width value (e.g. `'200px'`, `'40%'`).
   * Has no effect in vertical (default) layout. When not set, the width falls
   * back to `33.33%` via CSS and can be customized with the
   * `--cds--card--media-width` custom property.
   */
  @property({ attribute: 'media-width', reflect: true })
  mediaWidth?: string;

  updated() {
    if (this._cardContext.horizontal) {
      this.setAttribute('slot', 'media');
      // Only forward the CSS custom property to the host when `media-width` is
      // set, so the flex-basis fallback in card.scss stays overridable.
      if (this.mediaWidth) {
        this.style.setProperty(
          `--${prefix}--card--media-width`,
          this.mediaWidth
        );
      } else {
        this.style.removeProperty(`--${prefix}--card--media-width`);
      }
    } else {
      this.removeAttribute('slot');
      this.style.removeProperty(`--${prefix}--card--media-width`);
    }
  }

  render() {
    const blockClass = `${prefix}--card`;
    const { ratio, _cardContext } = this;

    if (_cardContext.horizontal) {
      return html`
        <div class="${blockClass}__media ${blockClass}__media--horizontal">
          <slot></slot>
        </div>
      `;
    }

    const classes = classMap({
      [`${blockClass}__media`]: true,
      [`${prefix}--aspect-ratio`]: Boolean(ratio),
      [`${prefix}--aspect-ratio--${ratio}`]: Boolean(ratio),
    });

    return html`<div class=${classes}><slot></slot></div>`;
  }

  static styles = styles;
}

export default CDSCardMedia;
