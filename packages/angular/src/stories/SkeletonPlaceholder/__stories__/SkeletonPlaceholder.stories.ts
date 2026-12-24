/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SkeletonPlaceholderComponent } from '@carbon/angular/skeleton-placeholder';

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Skeleton/Skeleton Placeholder',
  decorators: [moduleMetadata({ imports: [SkeletonPlaceholderComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes: {
    height: {
      control: { type: 'range', min: 16, max: 400, step: 4 },
    },
    optionalClasses: {
      control: { type: 'text' },
    },
    width: {
      control: { type: 'range', min: 16, max: 400, step: 4 },
    },
  },
  args: {
    height: 100,
    optionalClasses: '',
    width: 100,
  },
  render: (args) => ({
    props: args,
    styles: [
      `
      #skeleton-placeholder-story::part(placeholder) {
        block-size: var(--story-height);
        inline-size: var(--story-width);
      }
    `,
    ],
    template: `
      <cds-ng-skeleton-placeholder
        id="skeleton-placeholder-story"
        [style.--story-height]="height + 'px'"
        [style.--story-width]="width + 'px'"
        [optionalClasses]="optionalClasses"></cds-ng-skeleton-placeholder>
    `,
  }),
};
