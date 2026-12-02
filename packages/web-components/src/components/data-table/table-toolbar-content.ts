/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { property } from 'lit/decorators.js';
import { prefix } from '../../globals/settings';
import styles from './data-table.scss?lit';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';

/**
 * Table toolbar content.
 *
 * @element cds-table-toolbar-content
 */
@customElement(`${prefix}-table-toolbar-content`)
class CDSTableToolbarContent extends LitElement {
  /**
   * `true` if this batch actions bar is active.
   */
  @property({ type: Boolean, reflect: true, attribute: 'has-batch-actions' })
  hasBatchActions = false;

  /**
   * Table toolbar contents size
   */
  @property({ reflect: true })
  size;

  updated(changedProperties) {
    if (this.hasBatchActions) {
      this.setAttribute('tabindex', '-1');
    } else {
      this.removeAttribute('tabindex');
    }

    if (changedProperties.has('size')) {
      [...this.children].forEach((e) => {
        if (
          !e.matches(
            (this.constructor as typeof CDSTableToolbarContent)
              .selectorToolbarActions
          )
        ) {
          return;
        }

        const size =
          this.size === 'md' || this.size === 'xl' ? 'lg' : this.size;
        e.setAttribute('size', size);
      });
    }
  }

  render() {
    return html` <slot></slot> `;
  }

  /**
   * The CSS selector to find actions that follow the toolbar size.
   */
  static get selectorToolbarActions() {
    return `${prefix}-button, ${prefix}-icon-button, ${prefix}-table-toolbar-search, ${prefix}-overflow-menu`;
  }

  static styles = styles;
}

export default CDSTableToolbarContent;
