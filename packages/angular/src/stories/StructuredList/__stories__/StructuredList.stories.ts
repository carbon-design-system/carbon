/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import {
  StructuredListBodyComponent,
  StructuredListCellComponent,
  StructuredListComponent,
  StructuredListHeadComponent,
  StructuredListHeaderCellComponent,
  StructuredListHeaderCellSkeletonComponent,
  StructuredListHeaderRowComponent,
  StructuredListRowComponent,
} from '@carbon/angular/structured-list';

const defaultArgs = {
  ariaLabel: 'Service status',
  condensed: false,
  flush: false,
  hasSelection: false,
};

const controls: ArgTypes = {
  ariaLabel: {
    control: 'text',
    description: 'Specify a label for the structured list.',
  },
  condensed: {
    control: 'boolean',
    description: 'Specify if structured list is condensed, default is false.',
  },
  flush: {
    control: 'boolean',
    description: 'Specify if structured list is flush, default is false.',
  },
  hasSelection: {
    control: 'boolean',
    description: 'Supports selection feature (has-selection)',
  },
};

const selectionRows = [
  {
    environment: 'Production',
    region: 'Frankfurt',
    purpose: 'Runs customer-facing services',
  },
  {
    environment: 'Staging',
    region: 'Dallas',
    purpose: 'Validates releases before deployment',
  },
  {
    environment: 'Development',
    region: 'London',
    purpose: 'Supports feature development and integration',
  },
  {
    environment: 'Disaster recovery',
    region: 'Sydney',
    purpose: 'Provides a standby recovery environment',
  },
];

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Structured list',
  decorators: [
    moduleMetadata({
      imports: [
        StructuredListBodyComponent,
        StructuredListCellComponent,
        StructuredListComponent,
        StructuredListHeadComponent,
        StructuredListHeaderCellComponent,
        StructuredListHeaderCellSkeletonComponent,
        StructuredListHeaderRowComponent,
        StructuredListRowComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (args) => ({
    props: {
      ...args,
      selectionName: (hasSelection: boolean) =>
        hasSelection ? 'structured-list-selection' : undefined,
      selectionValue: (hasSelection: boolean, index: number) =>
        hasSelection ? `structured-list-selection-${index}` : undefined,
    },
    template: `
      <cds-ng-structured-list
        [attr.aria-label]="ariaLabel"
        [selectionName]="selectionName(hasSelection)"
        [condensed]="condensed"
        [flush]="flush">
        <cds-ng-structured-list-head>
          <cds-ng-structured-list-header-row>
            <cds-ng-structured-list-header-cell>
              Service
            </cds-ng-structured-list-header-cell>
            <cds-ng-structured-list-header-cell>
              Status
            </cds-ng-structured-list-header-cell>
            <cds-ng-structured-list-header-cell>
              Description
            </cds-ng-structured-list-header-cell>
          </cds-ng-structured-list-header-row>
        </cds-ng-structured-list-head>
        <cds-ng-structured-list-body>
          <cds-ng-structured-list-row
            [selectionValue]="selectionValue(hasSelection, 0)">
            <cds-ng-structured-list-cell>API gateway</cds-ng-structured-list-cell>
            <cds-ng-structured-list-cell>Online</cds-ng-structured-list-cell>
            <cds-ng-structured-list-cell>
              Routes and secures application traffic across environments.
            </cds-ng-structured-list-cell>
          </cds-ng-structured-list-row>
          <cds-ng-structured-list-row
            [selectionValue]="selectionValue(hasSelection, 1)">
            <cds-ng-structured-list-cell>Data warehouse</cds-ng-structured-list-cell>
            <cds-ng-structured-list-cell>Maintenance</cds-ng-structured-list-cell>
            <cds-ng-structured-list-cell>
              Scheduled maintenance begins Friday at 22:00 UTC.
            </cds-ng-structured-list-cell>
          </cds-ng-structured-list-row>
        </cds-ng-structured-list-body>
      </cds-ng-structured-list>
    `,
  }),
};

// WC: Selection
export const Selection: Story = {
  args: {
    ariaLabel: 'Deployment environments',
    condensed: false,
    hasSelection: true,
  },
  argTypes: {
    ariaLabel: controls.ariaLabel,
    condensed: controls.condensed,
    hasSelection: {
      ...controls.hasSelection,
      table: { readonly: true },
    },
  },
  parameters: {
    controls: {
      include: ['ariaLabel', 'condensed'],
    },
  },
  render: (args) => ({
    props: {
      ...args,
      rows: selectionRows,
      selectionName: 'structured-list-selection',
    },
    template: `
      <cds-ng-structured-list
        [attr.aria-label]="ariaLabel"
        [selectionName]="hasSelection ? selectionName : undefined"
        [condensed]="condensed">
        <cds-ng-structured-list-head>
          <cds-ng-structured-list-header-row>
            <cds-ng-structured-list-header-cell>
              Environment
            </cds-ng-structured-list-header-cell>
            <cds-ng-structured-list-header-cell>
              Region
            </cds-ng-structured-list-header-cell>
            <cds-ng-structured-list-header-cell>
              Purpose
            </cds-ng-structured-list-header-cell>
          </cds-ng-structured-list-header-row>
        </cds-ng-structured-list-head>
        <cds-ng-structured-list-body>
          @for (row of rows; track row.environment; let index = $index) {
            <cds-ng-structured-list-row
              [selectionValue]="'structured-list-selection-' + index">
              <cds-ng-structured-list-cell>
                {{ row.environment }}
              </cds-ng-structured-list-cell>
              <cds-ng-structured-list-cell>
                {{ row.region }}
              </cds-ng-structured-list-cell>
              <cds-ng-structured-list-cell>
                {{ row.purpose }}
              </cds-ng-structured-list-cell>
            </cds-ng-structured-list-row>
          }
        </cds-ng-structured-list-body>
      </cds-ng-structured-list>
    `,
  }),
};

// WC: Skeleton
export const Skeleton: Story = {
  args: {
    rowCount: 5,
  },
  argTypes: {
    rowCount: {
      control: { type: 'number', min: 1, max: 10 },
      description: 'Specify the number of skeleton rows.',
    },
  },
  parameters: {
    controls: {
      include: ['rowCount'],
    },
  },
  render: (args) => ({
    props: {
      ...args,
      range: (count: number) => Array.from({ length: count }, (_, i) => i),
    },
    template: `
      <div style="width: 800px">
        <cds-ng-structured-list>
          <cds-ng-structured-list-head>
            <cds-ng-structured-list-header-row>
              @for (i of range(3); track i) {
                <cds-ng-structured-list-header-cell-skeleton>
                </cds-ng-structured-list-header-cell-skeleton>
              }
            </cds-ng-structured-list-header-row>
          </cds-ng-structured-list-head>
          <cds-ng-structured-list-body>
            @for (i of range(rowCount); track i) {
              <cds-ng-structured-list-row>
                <cds-ng-structured-list-cell></cds-ng-structured-list-cell>
                <cds-ng-structured-list-cell></cds-ng-structured-list-cell>
                <cds-ng-structured-list-cell></cds-ng-structured-list-cell>
              </cds-ng-structured-list-row>
            }
          </cds-ng-structured-list-body>
        </cds-ng-structured-list>
      </div>
    `,
  }),
};
