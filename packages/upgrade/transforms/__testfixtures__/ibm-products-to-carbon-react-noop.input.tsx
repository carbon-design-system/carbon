import { SidePanel, Tearsheet, TagSet } from '@carbon/ibm-products';
import { Button } from '@carbon/react';

// The previous (non-composable) Tearsheet is handled by
// ibm-products-update-tearsheet, so this codemod leaves it alone.
export const Example = () => (
  <>
    <Tearsheet open title="Title" />
    <SidePanel open />
    <TagSet />
    <Button>Ok</Button>
  </>
);
