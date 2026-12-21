import type {
  AddSelectItem,
  TearsheetProps,
} from '@carbon/react';
import { SidePanel } from '@carbon/ibm-products';

import { type ItemStatus } from '@carbon/react';

export const items: AddSelectItem[] = [];
export type Props = TearsheetProps;
export const status: ItemStatus = 'ready' as ItemStatus;
export const Panel = SidePanel;
