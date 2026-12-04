/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { DefinitionTooltipComponent } from '@carbon/angular/tooltip';

const tooltipAlignments = [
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

const defaultArgs = {
  align: 'bottom-start',
  defaultOpen: false,
  definition:
    'Uniform Resource Locator; the address of a resource (such as a document or website) on the Internet.',
  openOnHover: true,
};

const controls: ArgTypes = {
  align: {
    control: 'select',
    description: 'Specify how the trigger should align with the tooltip',
    options: tooltipAlignments,
  },
  autoAlign: {
    control: 'boolean',
    description:
      'Will auto-align Definition Tooltip. This prop is currently experimental and is subject to future changes.',
  },
  openOnHover: {
    control: 'boolean',
    description:
      'Specifies whether the definition tooltip should open on hover or not',
  },
  defaultOpen: {
    control: 'boolean',
    description:
      'Specify whether the tooltip should be open when it first renders',
  },
  definition: {
    control: 'text',
    description:
      'This is a slot where the applied the content inside of the tooltip that appears when a user interacts with the element rendered by the children prop',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Definition tooltip',
  decorators: [
    moduleMetadata({ imports: [DefinitionTooltipComponent] }),
    (story) => {
      const result = story();
      return {
        ...result,
        template: `
          <div style="display: flex; align-items: center; justify-content: center; margin: auto; min-block-size: 250px; max-inline-size: 60ch;">
            ${result.template}
          </div>
        `,
      };
    },
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes: controls,
  args: defaultArgs,
  render: (args) => ({
    props: args,
    // The definition tooltip only reads `defaultOpen` on first render, so
    // the @for block re-creates it when the control changes (WC uses `keyed`).
    template: `
      <p>
        Custom domains direct requests for your apps in this Cloud Foundry
        organization to a
        <span style="display: inline-block;">
          @for (key of [defaultOpen]; track key) {
            <cds-ng-definition-tooltip
              [align]="align"
              [autoalign]="autoAlign"
              [openOnHover]="openOnHover"
              [defaultOpen]="defaultOpen">
              <span slot="definition">{{ definition }}</span>
              URL
            </cds-ng-definition-tooltip>
          }
        </span>
        that you own. A custom domain can be a shared domain, a shared subdomain,
        or a shared domain and host.
      </p>
    `,
  }),
};
