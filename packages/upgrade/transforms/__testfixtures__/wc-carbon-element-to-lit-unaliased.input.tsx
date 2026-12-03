/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { carbonElement } from '@carbon/web-components/es/globals/decorators/carbon-element';
import { LitElement } from 'lit';

@carbonElement('my-first')
class MyFirst extends LitElement {}

@carbonElement('my-second')
class MySecond extends LitElement {}

export { MyFirst, MySecond };
