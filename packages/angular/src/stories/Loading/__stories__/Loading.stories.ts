/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LoadingComponent } from '@carbon/angular/loading';

const defaultArgs = {
  active: true,
  description: 'Loading account settings',
  withOverlay: false,
  small: false,
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Loading',
  decorators: [moduleMetadata({ imports: [LoadingComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args: defaultArgs,
  argTypes: {
    active: {
      control: 'boolean',
      description: 'Specify whether the component should be active, or not.',
    },
    description: {
      control: 'text',
      description:
        'Specify a description that would be used to best describe the loading state.',
    },
    small: {
      control: 'boolean',
      description: 'Specify whether you would like the small variant of',
    },
    withOverlay: {
      control: 'boolean',
      description: 'Specify whether the loading should be an overlay.',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-loading
        [active]="active"
        [description]="description"
        [small]="small"
        [overlay]="withOverlay"></cds-ng-loading>
    `,
  }),
};
