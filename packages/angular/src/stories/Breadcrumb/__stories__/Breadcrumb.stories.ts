/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import OverflowMenuHorizontal16 from '@carbon/icons/es/overflow-menu--horizontal/16.js';
import {
  BreadcrumbComponent,
  BreadcrumbItemComponent,
  BreadcrumbLinkComponent,
  BreadcrumbSkeletonComponent,
} from '@carbon/angular/breadcrumb';
import { OverflowMenuComponent } from '@carbon/angular/overflow-menu';
import { MenuComponent, MenuItemComponent } from '@carbon/angular/menu';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const args = {
  ariaLabel: 'custom-breadcrumb-label',
  noTrailingSlash: false,
  size: 'md',
};

const argTypes: ArgTypes = {
  ariaLabel: {
    control: { type: 'text' },
    description: 'Specify the aria-label for the breadcrumb container.',
    name: 'aria-label',
  },
  noTrailingSlash: {
    control: { type: 'boolean' },
    description: 'Optional prop to omit the trailing slash for the breadcrumb.',
  },
  size: {
    control: { type: 'select' },
    description:
      "Specify the size of the breadcrumb. Currently supports the following: `sm` & `md` (default: 'md')",
    options: ['sm', 'md'],
    table: {
      type: { summary: `'sm' | 'md'` },
    },
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Breadcrumb',
  decorators: [
    moduleMetadata({
      imports: [
        BreadcrumbComponent,
        BreadcrumbItemComponent,
        BreadcrumbLinkComponent,
        BreadcrumbSkeletonComponent,
        OverflowMenuComponent,
        MenuComponent,
        MenuItemComponent,
      ],
    }),
  ],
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
      <cds-ng-breadcrumb
        [noTrailingSlash]="noTrailingSlash"
        [size]="size"
        [attr.aria-label]="ariaLabel">
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 1</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 2</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 3</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 4</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
      </cds-ng-breadcrumb>
    `,
  }),
};

// WC: BreadcrumbWithOverflowMenu
export const BreadcrumbWithOverflowMenu: Story = {
  args,
  argTypes,
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-breadcrumb
        [noTrailingSlash]="noTrailingSlash"
        [size]="size"
        [attr.aria-label]="ariaLabel">
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 1</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 2</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-overflow-menu
            [breadcrumb]="true"
            align="bottom"
            label="Overflow menu in a breadcrumb">
            ${iconToSvg(OverflowMenuHorizontal16, {
              class: 'cds--overflow-menu__icon',
              slot: 'icon',
            })}
            <cds-ng-menu>
              <cds-ng-menu-item label="Breadcrumb 3"></cds-ng-menu-item>
              <cds-ng-menu-item label="Breadcrumb 4"></cds-ng-menu-item>
            </cds-ng-menu>
          </cds-ng-overflow-menu>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link href="#">Breadcrumb 5</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
        <cds-ng-breadcrumb-item>
          <cds-ng-breadcrumb-link [isCurrentPage]="true">Breadcrumb 6</cds-ng-breadcrumb-link>
        </cds-ng-breadcrumb-item>
      </cds-ng-breadcrumb>
    `,
  }),
};

// WC: Skeleton
export const Skeleton: Story = {
  args: { items: 3, ...args },
  argTypes: {
    items: {
      control: 'number',
      description: 'Specify the number of items',
    },
    ...argTypes,
  },
  parameters: {
    controls: {
      exclude: ['aria-label'],
    },
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-breadcrumb-skeleton
        [size]="size"
        [noTrailingSlash]="noTrailingSlash"
        [items]="items"></cds-ng-breadcrumb-skeleton>
    `,
  }),
};
