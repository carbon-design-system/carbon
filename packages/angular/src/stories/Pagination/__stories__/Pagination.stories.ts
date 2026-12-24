/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { PaginationComponent } from '@carbon/angular/pagination';
import { SelectItemComponent } from '@carbon/angular/select';

const sizes = {
  'Extra small size (xs)': 'xs',
  'Small size (sm)': 'sm',
  'Medium size (md)': 'md',
  'Large size (lg)': 'lg',
};

const args = {
  backwardText: 'Previous',
  backwardTextTooltipPosition: 'top',
  disabled: false,
  forwardText: 'Next',
  forwardTextTooltipPosition: 'top',
  isLastPage: false,
  itemsPerPageText: 'Items per page:',
  page: 1,
  pageSize: 10,
  pageInputDisabled: false,
  pageSizeInputDisabled: false,
  pagesUnknown: false,
  size: 'md',
  totalItems: 103,
  onPageSizesSelectChanged: fn(),
  onPaginationChangedCurrent: fn(),
};

const argTypes: ArgTypes = {
  backwardText: {
    control: 'text',
    description: 'The description for the backward icon.',
  },
  backwardTextTooltipPosition: {
    control: 'radio',
    description:
      'Specify the position of the tooltip for the backward button. Can be one of: top, right, bottom, or left.',
    options: ['top', 'right', 'bottom', 'left'],
  },
  disabled: {
    control: 'boolean',
    description:
      '<code>true</code> if the backward/forward buttons, as well as the page select elements, should be disabled.',
  },
  forwardText: {
    control: 'text',
    description: 'The description for the forward icon.',
  },
  forwardTextTooltipPosition: {
    control: 'radio',
    description:
      'Specify the position of the tooltip for the forward button. Can be one of: top, right, bottom, or left.',
    options: ['top', 'right', 'bottom', 'left'],
  },
  isLastPage: {
    control: 'boolean',
    description:
      '<code>true</code> if the current page should be the last page.',
  },
  itemsPerPageText: {
    control: 'text',
    description: 'The text indicating the number of items per page.',
  },
  page: {
    control: 'number',
    description: 'The current page.',
  },
  pageSize: {
    control: 'number',
    description: 'The number dictating how many items a page contains.',
  },
  pageInputDisabled: {
    control: 'boolean',
    description:
      '<code>true</code> if the select box to change the page should be disabled.',
  },
  pageSizeInputDisabled: {
    control: 'boolean',
    description:
      '<code>true</code> if the select box to change the items per page should be disabled.',
  },
  pagesUnknown: {
    control: 'boolean',
    description: '<code>true</code> if the total number of items is unknown.',
  },
  size: {
    control: 'select',
    description: 'Specify the size of the Pagination.',
    options: Object.values(sizes),
    labels: Object.fromEntries(
      Object.entries(sizes).map(([label, value]) => [value, label])
    ),
  },
  totalItems: {
    control: 'number',
    description: 'The total number of items.',
  },
  onPageSizesSelectChanged: {
    action: 'cds-page-sizes-select-changed',
  },
  onPaginationChangedCurrent: {
    action: 'cds-pagination-changed-current',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Pagination',
  args,
  argTypes,
  decorators: [
    moduleMetadata({ imports: [PaginationComponent, SelectItemComponent] }),
    (story) => {
      const result = story();
      return {
        ...result,
        template: `<div style="max-width: 800px">${result.template}</div>`,
      };
    },
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

const paginationTemplate = (
  labels: string[] = ['10', '20', '30', '40', '50']
) => `
  <cds-ng-pagination
    [backwardText]="backwardText"
    [backwardTextTooltipPosition]="backwardTextTooltipPosition"
    [disabled]="disabled"
    [forwardText]="forwardText"
    [forwardTextTooltipPosition]="forwardTextTooltipPosition"
    [isLastPage]="isLastPage"
    [itemsPerPageText]="itemsPerPageText"
    [page]="page"
    [pageSize]="pageSize"
    [pageInputDisabled]="pageInputDisabled"
    [pageSizeInputDisabled]="pageSizeInputDisabled"
    [size]="size"
    [pagesUnknown]="pagesUnknown"
    [totalItems]="totalItems"
    (pageSizesSelectChanged)="onPageSizesSelectChanged($event)"
    (paginationChangedCurrent)="onPaginationChangedCurrent($event)">
    ${['10', '20', '30', '40', '50']
      .map(
        (value, index) =>
          `<cds-ng-select-item value="${value}">${labels[index]}</cds-ng-select-item>`
      )
      .join('\n    ')}
  </cds-ng-pagination>
`;

// WC: Default
export const Default: Story = {
  render: (storyArgs) => ({
    props: storyArgs,
    template: paginationTemplate(),
  }),
};

// WC: MultiplePaginationComponents
export const MultiplePaginationComponents: Story = {
  render: (storyArgs) => ({
    props: storyArgs,
    template: `${paginationTemplate()}${paginationTemplate()}`,
  }),
};

// WC: PaginationUnknownPages
export const PaginationUnknownPages: Story = {
  name: 'Unknown pages and items',
  args: {
    totalItems: undefined,
  },
  parameters: {
    controls: {
      exclude: ['pageInputDisabled', 'pagesUnknown', 'totalItems'],
    },
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-pagination
        [backwardText]="backwardText"
        [backwardTextTooltipPosition]="backwardTextTooltipPosition"
        [disabled]="disabled"
        [forwardText]="forwardText"
        [forwardTextTooltipPosition]="forwardTextTooltipPosition"
        [isLastPage]="isLastPage"
        [itemsPerPageText]="itemsPerPageText"
        [page]="page"
        [pageSize]="pageSize"
        [pageInputDisabled]="false"
        [pageSizeInputDisabled]="pageSizeInputDisabled"
        [size]="size"
        [pagesUnknown]="true"
        [totalItems]="undefined"
        (pageSizesSelectChanged)="onPageSizesSelectChanged($event)"
        (paginationChangedCurrent)="onPaginationChangedCurrent($event)">
        <cds-ng-select-item value="10">10</cds-ng-select-item>
        <cds-ng-select-item value="20">20</cds-ng-select-item>
        <cds-ng-select-item value="30">30</cds-ng-select-item>
        <cds-ng-select-item value="40">40</cds-ng-select-item>
        <cds-ng-select-item value="50">50</cds-ng-select-item>
      </cds-ng-pagination>
    `,
  }),
};

// WC: PaginationWithCustomPageSizesLabel
export const PaginationWithCustomPageSizesLabel: Story = {
  render: (storyArgs) => ({
    props: storyArgs,
    template: paginationTemplate(['Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty']),
  }),
};
