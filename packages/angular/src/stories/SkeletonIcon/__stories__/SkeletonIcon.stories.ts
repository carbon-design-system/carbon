/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SkeletonIconComponent } from '@carbon/angular/skeleton-icon';

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Skeleton/Skeleton Icon',
  decorators: [moduleMetadata({ imports: [SkeletonIconComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes: {
    className: {
      control: { type: 'text' },
    },
    size: {
      control: { type: 'range', min: 16, max: 64, step: 1 },
    },
  },
  args: {
    className: '',
    size: 16,
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-skeleton-icon
        [class]="className"
        [style.margin]="'50px'"
        [style.width.px]="size"
        [style.height.px]="size"></cds-ng-skeleton-icon>
    `,
  }),
};
