/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('my-element')
class MyElement extends LitElement {
  @property() label = '';
  @state() open = false;

  render() {
    return html`<cds-button>${this.label}</cds-button>`;
  }
}

export default MyElement;
