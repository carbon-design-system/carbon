import { Button, Tile } from '@carbon/react';
import {
  preview__TruncatedText as TruncatedText,
  CreateTearsheet,
} from '@carbon/ibm-products';

export const Example = () => (
  <Tile>
    <TruncatedText value="Long text" />
    <Button>Ok</Button>
    <CreateTearsheet />
  </Tile>
);
