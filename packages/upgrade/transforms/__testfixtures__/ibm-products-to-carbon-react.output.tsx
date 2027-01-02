import React from 'react';
import { SidePanel } from '@carbon/ibm-products';

import {
  AddSelect,
  TruncatedText,
  Tearsheet,
  Coachmark,
  CoachmarkBeacon,
  AddSelectData,
} from '@carbon/react';

export const Example = () => (
  <Tearsheet open>
    <Tearsheet.Body>
      <TruncatedText value="Long text" />
      <AddSelect items={[]} />
      <Coachmark>
        <CoachmarkBeacon label="Show" />
      </Coachmark>
      <SidePanel open />
    </Tearsheet.Body>
  </Tearsheet>
);

export const data = new AddSelectData();
