/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SkeletonTextComponent } from '@carbon/angular/skeleton-text';

const args = {
  paragraph: false,
  heading: false,
  lineCount: 3,
  width: '100%',
};

const argTypes: ArgTypes = {
  heading: {
    control: 'boolean',
    description: 'Set to true to use heading style',
  },
  paragraph: {
    control: 'boolean',
    description: 'Set this to true to generate multiple lines of text.',
  },
  lineCount: {
    control: 'number',
    description: 'The number of lines shown if paragraph is true.',
  },
  width: {
    control: 'text',
    description:
      'Width (in px or %) of single line of text or max-width of paragraph lines.',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Skeleton/Skeleton Text',
  decorators: [moduleMetadata({ imports: [SkeletonTextComponent] })],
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
      <cds-ng-skeleton-text
        [paragraph]="paragraph"
        [heading]="heading"
        [lineCount]="lineCount"
        [width]="width"></cds-ng-skeleton-text>
    `,
  }),
};
