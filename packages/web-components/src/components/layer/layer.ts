/**
 * Copyright IBM Corp. 2019, 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { prefix } from '../../globals/settings';
import styles from './layer.scss?lit';

/**
 * Layer level constants
 */
export const MIN_LEVEL = 0;
export const MAX_LEVEL = 2;
export const levels = ['zero', 'one', 'two'];
export type LayerLevel = 0 | 1 | 2;

/**
 * Basic layer
 *
 * @element cds-layer
 * @fires cds-use-layer
 *   The custom event that returns the layer level and the layer element.
 * @slot children - The elements contained within the component.
 */
@customElement(`${prefix}-layer`)
class CDSLayer extends LitElement {
  /**
   * Specify the layer level and override any existing levels based on hierarchy
   */
  @property({ type: Number, reflect: true })
  level = 0;

  @property({ type: Boolean, attribute: 'with-background', reflect: true })
  withBackground;

  /**
   * Whether the user set `level`, either as an attribute or as a non-default
   * property, before the first connect. Such a level is never overwritten.
   * Undefined until the element has connected once.
   */
  private isLevelProvided: boolean | undefined = undefined;

  private getNextLevel(currLevel: number): number {
    return Math.max(MIN_LEVEL, Math.min(currLevel + 1, MAX_LEVEL));
  }

  connectedCallback() {
    super.connectedCallback();
    const layerClass = this.constructor as typeof CDSLayer;
    if (this.isLevelProvided === undefined) {
      this.isLevelProvided = this.hasAttribute('level') || this.level !== 0;
    }
    if (!this.isLevelProvided) {
      const parentLevel = this.parentElement?.closest<CDSLayer>(
        layerClass.selectorLayer
      )?.level;
      this.level =
        parentLevel !== undefined ? this.getNextLevel(parentLevel) : 0;
    }
  }

  updated() {
    const layerClass = this.constructor as typeof CDSLayer;
    const nestedLayers = this.querySelectorAll<CDSLayer>(
      layerClass.selectorLayer
    );

    nestedLayers.forEach((item) => {
      if (item.isLevelProvided) {
        return;
      }

      if (item.parentElement?.closest(layerClass.selectorLayer) !== this) {
        return;
      }

      const nextLevel = this.getNextLevel(this.level);
      item.setAttribute('level', nextLevel.toString());
    });

    this.dispatchEvent(
      new CustomEvent(layerClass.eventUseLayer, {
        bubbles: true,
        cancelable: true,
        composed: true,
        detail: {
          layer: this,
          level: this.level,
        },
      })
    );
  }

  render() {
    return html` <slot></slot> `;
  }

  /**
   * A selector that selects a layer component.
   */
  static get selectorLayer() {
    return `${prefix}-layer`;
  }

  /**
   * A selector that selects a layer component.
   */
  static get eventUseLayer() {
    return `${prefix}-use-layer`;
  }

  static styles = styles;
}

export default CDSLayer;
