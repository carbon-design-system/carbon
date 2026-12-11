/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import {
  componentWrapperDecorator,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import Add16 from '@carbon/icons/es/add/16.js';
import Close16 from '@carbon/icons/es/close/16.js';
import Apple16 from '@carbon/icons/es/apple/16.js';
import Fish16 from '@carbon/icons/es/fish/16.js';
import Strawberry16 from '@carbon/icons/es/strawberry/16.js';
import Wheat16 from '@carbon/icons/es/wheat/16.js';
import OverflowMenuVertical16 from '@carbon/icons/es/overflow-menu--vertical/16.js';
import {
  ContainedListComponent,
  ContainedListDescriptionComponent,
  ContainedListItemComponent,
} from '@carbon/angular/contained-list';
import { IconButtonComponent } from '@carbon/angular/icon-button';
import {
  OverflowMenuBodyComponent,
  OverflowMenuComponent,
  OverflowMenuItemComponent,
} from '@carbon/angular/overflow-menu';
import { SearchComponent } from '@carbon/angular/search';
import { TagComponent } from '@carbon/angular/tag';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';
import { withLayers } from '../../../../.storybook/decorators/with-layers';

const kinds = ['on-page', 'disclosed'];
const sizes = ['sm', 'md', 'lg', 'xl'];

const sharedArgs = {
  label: 'List title',
  kind: 'on-page',
  isInset: false,
};

const defaultArgs = {
  ...sharedArgs,
  size: 'lg',
};

const controls: ArgTypes = {
  label: {
    control: 'text',
    description: 'A label describing the contained list',
  },
  kind: {
    control: 'select',
    options: kinds,
    description: 'The kind of contained list to display',
  },
  size: {
    control: 'select',
    options: sizes,
    description: 'Specify the size of the contained list',
  },
  isInset: {
    control: 'boolean',
    description:
      'Specify whether the dividing lines between list items should be inset',
  },
};

const sharedParameters = {
  controls: {
    include: Object.keys(controls),
  },
};

const customLabelParameters = {
  controls: {
    include: Object.keys(controls).filter((name) => name !== 'label'),
  },
};

// Icon buttons support sizes up to lg, even in an xl list.
const getActionSize = (size?: string) => (size === 'xl' ? 'lg' : size);

const close = iconToSvg(Close16, { slot: 'icon' });
const add = iconToSvg(Add16, { slot: 'icon' });

const renderContainedList = (content: string, attrs = '') => `
  <cds-ng-contained-list
    ${attrs}
    [label]="label"
    [kind]="kind"
    [size]="size"
    [isInset]="isInset">
    ${content}
  </cds-ng-contained-list>
`;

const dismissButton = `
  <cds-ng-icon-button
    slot="action"
    kind="ghost"
    [size]="actionSize(size)">
    ${close}
    <span slot="tooltip-content">Dismiss</span>
  </cds-ng-icon-button>
`;

const filterItems = (event: Event & { detail?: { value: string } }) => {
  const searchValue = (event.detail?.value ?? '').toLowerCase();
  const list = (event.target as HTMLElement).closest('cds-ng-contained-list');
  list
    ?.querySelectorAll<HTMLElement>('cds-ng-contained-list-item')
    .forEach((item) => {
      const text = (item.textContent ?? '').toLowerCase();
      item.style.display = text.includes(searchValue) ? '' : 'none';
    });
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Contained list',
  decorators: [
    moduleMetadata({
      imports: [
        ContainedListComponent,
        ContainedListDescriptionComponent,
        ContainedListItemComponent,
        IconButtonComponent,
        OverflowMenuBodyComponent,
        OverflowMenuComponent,
        OverflowMenuItemComponent,
        SearchComponent,
        TagComponent,
      ],
    }),
    componentWrapperDecorator((story) => `<div>${story}</div>`),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args: defaultArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: {
      ...args,
      lists: Array.from({ length: 4 }, (_, i) => i),
      items: Array.from({ length: 8 }, (_, j) => j),
    },
    template: `
      @for (list of lists; track list) {
        <cds-ng-contained-list
          [label]="label"
          [kind]="kind"
          [size]="size"
          [isInset]="isInset">
          @for (item of items; track item) {
            <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
          }
        </cds-ng-contained-list>
      }
    `,
  }),
};

// WC: Disclosed
export const Disclosed: Story = {
  args: {
    ...sharedArgs,
    kind: 'disclosed',
  },
  argTypes: {
    ...controls,
    kind: {
      ...controls.kind,
      table: { readonly: true },
    },
  },
  parameters: sharedParameters,
  render: (args) => ({
    props: args,
    template: `
      ${renderContainedList(`
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      `)}
      ${renderContainedList(`
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
        <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      `)}
    `,
  }),
};

// WC: WithInteractiveItems
export const WithInteractiveItems: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: args,
    template: renderContainedList(`
      <cds-ng-contained-list-item clickable>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable disabled>
        List item
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable>List item</cds-ng-contained-list-item>
    `),
  }),
};

// WC: WithActions
export const WithActions: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: { ...args, actionSize: getActionSize },
    template: renderContainedList(`
      <cds-ng-contained-list-item>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item disabled>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
    `),
  }),
};

// WC: WithExpandableSearch
export const WithExpandableSearch: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: {
      ...args,
      items: ['List item 1', 'List item 2', 'List item 3', 'List item 4'],
      filterItems,
    },
    template: renderContainedList(
      `
      <cds-ng-search
        slot="action"
        expandable
        placeholder="Filter"
        labelText="Search"
        closeButtonLabelText="Clear search input"
        size="lg"
        (searchInput)="filterItems($event)">
      </cds-ng-search>
      @for (item of items; track item) {
        <cds-ng-contained-list-item>{{ item }}</cds-ng-contained-list-item>
      }
    `,
      'id="list-expandable-search"'
    ),
  }),
};

// WC: WithPersistentSearch
export const WithPersistentSearch: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: {
      ...args,
      items: ['List item 1', 'List item 2', 'List item 3', 'List item 4'],
      filterItems,
    },
    template: renderContainedList(
      `
      <cds-ng-search
        placeholder="Filter"
        labelText="Filter search"
        closeButtonLabelText="Clear search input"
        size="lg"
        (searchInput)="filterItems($event)">
      </cds-ng-search>
      @for (item of items; track item) {
        <cds-ng-contained-list-item>{{ item }}</cds-ng-contained-list-item>
      }
    `,
      'id="list-persistent-search"'
    ),
  }),
};

// WC: WithInteractiveItemsAndActions
export const WithInteractiveItemsAndActions: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: { ...args, actionSize: getActionSize },
    template: renderContainedList(`
      <cds-ng-contained-list-item clickable>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item clickable>
        List item
        ${dismissButton}
      </cds-ng-contained-list-item>
    `),
  }),
};

// WC: WithListTitleDecorators
export const WithListTitleDecorators: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: customLabelParameters,
  render: (args) => ({
    props: { ...args, label: undefined },
    template: renderContainedList(`
      <div
        slot="label"
        style="display: flex; align-items: center; justify-content: space-between;">
        <span>List title</span>
        <cds-ng-tag size="sm">4</cds-ng-tag>
      </div>
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
    `),
  }),
};

// WC: WithIcons
export const WithIcons: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: args,
    template: renderContainedList(`
      <cds-ng-contained-list-item>
        ${iconToSvg(Apple16, { slot: 'icon' })} List item
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item>
        ${iconToSvg(Wheat16, { slot: 'icon' })} List item
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item>
        ${iconToSvg(Strawberry16, { slot: 'icon' })} List item
      </cds-ng-contained-list-item>
      <cds-ng-contained-list-item>
        ${iconToSvg(Fish16, { slot: 'icon' })} List item
      </cds-ng-contained-list-item>
    `),
  }),
};

// WC: _WithLayer
export const _WithLayer: Story = {
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
    ...sharedParameters,
  },
  args: sharedArgs,
  argTypes: controls,
  render: (args) => ({
    props: args,
    template: renderContainedList(`
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
      <cds-ng-contained-list-item>List item</cds-ng-contained-list-item>
    `),
  }),
};

const usageOverflowMenu = `
  <cds-ng-overflow-menu slot="action" size="lg">
    ${iconToSvg(OverflowMenuVertical16, {
      class: 'cds--overflow-menu__icon',
      slot: 'icon',
    })}
    <span slot="tooltip-content">Options</span>
    <cds-ng-overflow-menu-body flipped>
      <cds-ng-overflow-menu-item>View details</cds-ng-overflow-menu-item>
      <cds-ng-overflow-menu-item>Edit</cds-ng-overflow-menu-item>
      <cds-ng-overflow-menu-item danger>
        <div class="cds--overflow-menu-item__divider"></div>
        Remove
      </cds-ng-overflow-menu-item>
    </cds-ng-overflow-menu-body>
  </cds-ng-overflow-menu>
`;

// WC: UsageExamples
export const UsageExamples: Story = {
  args: sharedArgs,
  argTypes: controls,
  parameters: sharedParameters,
  render: (args) => ({
    props: { ...args, rows: [0, 1, 2] },
    template: `
      ${renderContainedList(`
        <cds-ng-icon-button slot="action" kind="primary" align="left" size="lg">
          ${add}
          <span slot="tooltip-content">Add</span>
        </cds-ng-icon-button>
        @for (row of rows; track row) {
          <cds-ng-contained-list-item>
            List item ${usageOverflowMenu}
          </cds-ng-contained-list-item>
        }
      `)}
      ${renderContainedList(`
        <cds-ng-icon-button slot="action" kind="ghost" size="lg" align="left">
          ${add}
          <span slot="tooltip-content">Add</span>
        </cds-ng-icon-button>
        @for (row of rows; track row) {
          <cds-ng-contained-list-item>
            <div>
              List item<br />
              <cds-ng-contained-list-description>
                Description text
              </cds-ng-contained-list-description>
            </div>
          </cds-ng-contained-list-item>
        }
      `)}
      ${renderContainedList(`
        @for (row of rows; track row) {
          <cds-ng-contained-list-item>
            <div
              style="display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 1rem;">
              <span>List item</span>
              <span>List item details</span>
              <span>List item details</span>
            </div>
          </cds-ng-contained-list-item>
        }
      `)}
    `,
  }),
};
