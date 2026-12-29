/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { customElement } from 'lit/decorators.js';
import { LitElement } from 'lit';

@customElement('my-first')
class MyFirst extends LitElement {}

@customElement('my-second')
class MySecond extends LitElement {}

export { MyFirst, MySecond };
