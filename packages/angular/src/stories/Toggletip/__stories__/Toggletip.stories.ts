/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@carbon/angular/button';
import { LinkComponent } from '@carbon/angular/link';
import { ToggletipComponent } from '@carbon/angular/toggle-tip';

const toggletipAlignments = [
  'top',
  'top-left',
  'top-right',
  'top-start',
  'top-end',
  'bottom',
  'bottom-left',
  'bottom-right',
  'bottom-start',
  'bottom-end',
  'left',
  'left-bottom',
  'left-top',
  'left-start',
  'left-end',
  'right',
  'right-bottom',
  'right-top',
  'right-start',
  'right-end',
];

const args = {
  alignment: 'bottom',
  alignmentAxisOffset: 0,
  bodyText:
    'Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.',
  buttonLabel: 'Show information',
  buttonText: 'Button',
  defaultOpen: false,
  labelText: 'Toggletip label',
  linkText: 'Link action',
};

const argTypes: ArgTypes = {
  alignment: {
    control: 'select',
    description: 'Specify how the toggletip should align with the button',
    options: toggletipAlignments,
  },
  alignmentAxisOffset: {
    control: 'number',
    description:
      'Provide an offset value for alignment axis. Only takes effect when `autoalign` is enabled.',
    if: { arg: 'autoalign', eq: true },
  },
  autoalign: {
    control: 'boolean',
    description:
      'Will auto-align the popover. This attribute is currently experimental and is subject to future changes.',
  },
  defaultOpen: {
    control: 'boolean',
    description: 'Specify if the toggletip should be open by default',
  },
  bodyText: {
    control: 'text',
    description: 'Provide the content displayed inside the toggletip.',
    table: { category: 'Slot' },
  },
  buttonLabel: {
    control: 'text',
    description: 'Provide an accessible label for the toggletip button.',
  },
  buttonText: {
    control: 'text',
    description: 'Provide the button text displayed in the actions slot.',
    table: { category: 'Slot' },
  },
  labelText: {
    control: 'text',
    description: 'Provide the visible label for the toggletip.',
    table: { category: 'Slot' },
  },
  linkText: {
    control: 'text',
    description: 'Provide the link text displayed in the actions slot.',
    table: { category: 'Slot' },
  },
};

const experimentalArgTypes: ArgTypes = {
  ...argTypes,
  autoalign: {
    ...argTypes.autoalign,
    table: { readonly: true },
  },
  defaultOpen: {
    ...argTypes.defaultOpen,
    table: { readonly: true },
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Toggletip',
  decorators: [
    moduleMetadata({
      imports: [ButtonComponent, LinkComponent, ToggletipComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes,
  args,
  render: (storyArgs) => ({
    props: storyArgs,
    // `@for` re-creates the toggletip when `defaultOpen` changes (WC uses `keyed`).
    template: `
      <div style="display: flex; align-items: center">
        @for (key of [defaultOpen]; track key) {
          <cds-ng-toggletip
            [alignment]="alignment"
            [alignmentAxisOffset]="alignmentAxisOffset"
            [autoalign]="autoalign"
            [buttonLabel]="buttonLabel"
            [defaultOpen]="defaultOpen">
            {{ labelText }}

            <p slot="body-text">{{ bodyText }}</p>
            <cds-ng-link href="#" slot="actions">{{ linkText }}</cds-ng-link>
            <cds-ng-button size="sm" slot="actions">{{ buttonText }}</cds-ng-button>
          </cds-ng-toggletip>
        }
      </div>
    `,
  }),
};

// WC: ExperimentalAutoAlign
export const ExperimentalAutoAlign: Story = {
  argTypes: experimentalArgTypes,
  args: {
    ...args,
    autoalign: true,
    bodyText:
      'Scroll the container up, down, left or right to observe how the Toggletip will automatically change its position in attempt to stay within the viewport. This works on initial render in addition to on scroll.',
    defaultOpen: true,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <div style="width: 5000px; height: 5000px;">
        <div
          style="
            display: flex;
            align-items: center;
            inline-size: max-content;
            position: absolute;
            top: 2500px;
            left: 2500px;
          ">
          @for (key of [defaultOpen]; track key) {
            <cds-ng-toggletip
              [alignment]="alignment"
              [alignmentAxisOffset]="alignmentAxisOffset"
              [autoalign]="autoalign"
              [buttonLabel]="buttonLabel"
              [defaultOpen]="defaultOpen">
              {{ labelText }}
              <p slot="body-text">{{ bodyText }}</p>

              <cds-ng-link href="#" slot="actions">{{ linkText }}</cds-ng-link>
              <cds-ng-button size="sm" slot="actions">{{ buttonText }}</cds-ng-button>
            </cds-ng-toggletip>
          }
        </div>
      </div>
    `,
  }),
};
