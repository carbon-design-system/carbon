/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { html } from 'lit';
import { query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { prefix } from '../../globals/settings';
import SelectableTile from './selectable-tile';
import CheckmarkFilled16 from '@carbon/icons/es/checkmark--filled/16.js';
import RadioButton16 from '@carbon/icons/es/radio-button/16.js';
import RadioButtonChecked16 from '@carbon/icons/es/radio-button--checked/16.js';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { iconLoader } from '../../globals/internal/icon-loader';
import { isFeatureFlagEnabled } from '../feature-flags';

/**
 * Radio tile.
 *
 * @element cds-radio-tile
 * @fires cds-radio-tile-selected
 *   The name of the custom event fired after this radio tile changes its selected state.
 */
@customElement(`${prefix}-radio-tile`)
class CDSRadioTile extends SelectableTile {
  private _hasRadioButtonIcons = false;

  @query('label')
  private _labelNode?: HTMLLabelElement;

  connectedCallback() {
    super.connectedCallback();
    this._hasRadioButtonIcons = isFeatureFlagEnabled(
      'enable-v12-tile-radio-icons',
      this
    );

    if (this._hasRadioButtonIcons) {
      this.setAttribute('enable-v12-tile-radio-icons', '');
    } else {
      this.removeAttribute('enable-v12-tile-radio-icons');
    }
  }

  /**
   * Handles `change` event on the `<input>` in the shadow DOM.
   */
  protected _handleChange() {
    this.selected = true;
    const { selected, name } = this;
    const { eventRadioChange } = this.constructor as typeof CDSRadioTile;
    this.dispatchEvent(
      new CustomEvent(eventRadioChange, {
        bubbles: true,
        composed: true,
        detail: {
          selected,
          name,
        },
      })
    );
  }

  // visually hidden input is only 1px - scroll the visible tile instead
  protected _handleFocus = () => {
    this._labelNode?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  protected _handleKeydown = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
    }
  };

  protected _renderIcon() {
    const { selected, checkmarkLabel, _hasRadioButtonIcons } = this;

    let icon;
    if (_hasRadioButtonIcons) {
      icon = selected ? RadioButtonChecked16 : RadioButton16;
    } else {
      icon = CheckmarkFilled16;
    }

    return iconLoader(icon, {
      class: `${prefix}--tile__checkmark`,
      title: checkmarkLabel,
    });
  }

  render() {
    const {
      colorScheme,
      disabled,
      hasRoundedCorners,
      name,
      selected,
      value,
      _handleChange: handleChange,
      _handleFocus: handleFocus,
      _handleKeydown: handleKeydown,
      _hasAILabel: hasAILabel,
    } = this;
    const classes = classMap({
      [`${prefix}--tile`]: true,
      [`${prefix}--tile--selectable`]: true,
      [`${prefix}--tile--radio`]: true,
      [`${prefix}--tile--disabled`]: disabled,
      [`${prefix}--tile--is-selected`]: selected,
      [`${prefix}--tile--${colorScheme}`]: colorScheme,
      [`${prefix}--tile--slug-rounded`]: hasAILabel && hasRoundedCorners,
    });

    return html`
      <input
        type="radio"
        id="input"
        class="${prefix}--tile-input"
        ?disabled="${disabled}"
        tabindex="${selected ? 0 : -1}"
        name="${ifDefined(name)}"
        value="${ifDefined(value)}"
        .checked=${selected}
        @change=${!disabled ? handleChange : undefined}
        @focus=${handleFocus}
        @keydown="${!disabled ? handleKeydown : undefined}" />
      <label part="label" for="input" class="${classes}">
        ${this._renderIcon()}
        <div class="${prefix}--tile-content"><slot></slot></div>
      </label>
      <slot name="decorator"></slot>
      <slot name="ai-label" @slotchange="${this._handleSlotChange}"></slot>
    `;
  }

  /**
   * The name of the custom event fired after this selectable tile changes its selected state.
   */
  static get eventRadioChange() {
    return `${prefix}-radio-tile-selected`;
  }
}

export default CDSRadioTile;
