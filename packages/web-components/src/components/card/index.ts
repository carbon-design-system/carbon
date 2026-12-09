/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { defineCustomElement } from '../../globals/register';
import CDSCard from './card';
import CDSCardHeader from './card-header';
import CDSCardBody from './card-body';
import CDSCardFooter from './card-footer';
import CDSCardMedia from './card-media';
import CDSCardTitle from './card-title';
import CDSCardActions from './card-actions';
import CDSCardAction from './card-action';

export {
  CDSCard,
  CDSCardHeader,
  CDSCardBody,
  CDSCardFooter,
  CDSCardMedia,
  CDSCardTitle,
  CDSCardActions,
  CDSCardAction,
};

defineCustomElement(CDSCard);
defineCustomElement(CDSCardHeader);
defineCustomElement(CDSCardBody);
defineCustomElement(CDSCardFooter);
defineCustomElement(CDSCardMedia);
defineCustomElement(CDSCardTitle);
defineCustomElement(CDSCardActions);
defineCustomElement(CDSCardAction);
