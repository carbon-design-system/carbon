import { Button, Tile, TruncatedText } from '@carbon/react';
import { CreateTearsheet } from '@carbon/ibm-products';

export const Example = () => (
  <Tile>
    <TruncatedText value="Long text" />
    <Button>Ok</Button>
    <CreateTearsheet />
  </Tile>
);
