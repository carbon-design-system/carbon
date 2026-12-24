/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PaginationNavComponent } from '@carbon/angular/pagination-nav';

const args = {
  size: 'lg',
  loop: false,
  itemsShown: 10,
  page: 0,
  totalItems: 25,
  disableOverflow: false,
  tooltipAlignment: 'center',
  tooltipPosition: 'bottom',
};

const argTypes: ArgTypes = {
  size: {
    control: 'select',
    description: 'Specify the size of the PaginationNav. `sm` `md` `lg`',
    options: ['sm', 'md', 'lg'],
  },
  loop: {
    control: 'boolean',
    description:
      'Whether user should be able to loop through the items when reaching first / last.',
  },
  itemsShown: {
    control: 'number',
    description:
      'The number of items to be shown (minimum of 4 unless items < 4).',
  },
  page: {
    control: 'number',
    description: 'The index of current page.',
  },
  totalItems: {
    control: 'number',
    description: 'The total number of items.',
  },
  disableOverflow: {
    control: 'boolean',
    description:
      'If true, the `...` pagination overflow will not render page links between the first and last rendered buttons. Set this to true if you are having performance problems with large data sets.',
  },
  tooltipAlignment: {
    control: 'radio',
    description:
      'Specify the alignment of the tooltip for the icon-only next/prev buttons. Can be one of: start, center, or end.',
    options: ['start', 'center', 'end'],
  },
  tooltipPosition: {
    control: 'radio',
    description:
      'Specify the position of the tooltip for the icon-only next/prev buttons. Can be one of: top, right, bottom, or left.',
    options: ['top', 'right', 'bottom', 'left'],
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Pagination Nav',
  decorators: [moduleMetadata({ imports: [PaginationNavComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args,
  argTypes,
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-pagination-nav
        [disableOverflow]="disableOverflow"
        [loop]="loop"
        [itemsShown]="itemsShown"
        [page]="page"
        [size]="size"
        [tooltipAlignment]="tooltipAlignment"
        [tooltipPosition]="tooltipPosition"
        [totalItems]="totalItems">
      </cds-ng-pagination-nav>
    `,
  }),
};
