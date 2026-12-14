import React from 'react';
import {
  preview__AddSelect as AddSelect,
  preview__TruncatedText as TruncatedText,
  preview__Tearsheet as Tearsheet,
  preview__Coachmark as Coachmark,
  preview__CoachmarkBeacon as CoachmarkBeacon,
  AddSelectData,
  SidePanel,
} from '@carbon/ibm-products';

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
