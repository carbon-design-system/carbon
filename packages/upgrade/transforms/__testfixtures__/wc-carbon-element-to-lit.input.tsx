/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { carbonElement as customElement } from '@carbon/web-components/es/globals/decorators/carbon-element.js';

@customElement('my-element')
class MyElement extends LitElement {
  @property() label = '';
  @state() open = false;

  render() {
    return html`<cds-button>${this.label}</cds-button>`;
  }
}

export default MyElement;
