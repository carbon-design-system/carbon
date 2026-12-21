import type {
  AddSelectItem,
  preview__TearsheetProps as TearsheetProps,
} from '@carbon/ibm-products';
import { type ItemStatus, SidePanel } from '@carbon/ibm-products';

export const items: AddSelectItem[] = [];
export type Props = TearsheetProps;
export const status: ItemStatus = 'ready' as ItemStatus;
export const Panel = SidePanel;
