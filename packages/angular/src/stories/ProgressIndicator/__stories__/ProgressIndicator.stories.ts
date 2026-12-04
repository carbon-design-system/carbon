/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import {
  ProgressIndicatorComponent,
  ProgressIndicatorSkeletonComponent,
  ProgressStepComponent,
  ProgressStepSkeletonComponent,
} from '@carbon/angular/progress-indicator';

const args = {
  currentIndex: 1,
  vertical: false,
  spaceEqually: false,
  secondaryLabel: 'Optional label',
};

const argTypes: ArgTypes = {
  currentIndex: {
    control: 'number',
    description: 'Optionally specify the current step array index.',
    table: { defaultValue: { summary: '0' } },
  },
  vertical: {
    control: 'boolean',
    description:
      'Determines whether or not the Progress Indicator should be rendered vertically.',
    table: { defaultValue: { summary: 'false' } },
  },
  spaceEqually: {
    control: 'boolean',
    description:
      'Specify whether progress steps should be split equally in size (horizontal only).',
    table: { defaultValue: { summary: 'false' } },
  },
  secondaryLabel: {
    control: 'text',
    description: 'The secondary progress label.',
    table: {
      category: 'ProgressStep',
      defaultValue: { summary: 'undefined' },
    },
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Progress Indicator',
  decorators: [
    moduleMetadata({
      imports: [
        ProgressIndicatorComponent,
        ProgressIndicatorSkeletonComponent,
        ProgressStepComponent,
        ProgressStepSkeletonComponent,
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
      <cds-ng-progress-indicator
        [vertical]="vertical"
        [spaceEqually]="spaceEqually"
        [currentIndex]="currentIndex">
        <cds-ng-progress-step
          description="Step 1: Getting started with Carbon Design System"
          label="First step"
          [secondaryLabel]="secondaryLabel"></cds-ng-progress-step>
        <cds-ng-progress-step
          description="Step 2: Getting started with Carbon Design System"
          label="Second step with tooltip"></cds-ng-progress-step>
        <cds-ng-progress-step
          description="Step 3: Getting started with Carbon Design System"
          label="Third step with tooltip"></cds-ng-progress-step>
        <cds-ng-progress-step
          description="Step 4: Getting started with Carbon Design System"
          label="Fourth step"
          secondaryLabel="Example invalid step"
          [invalid]="true"></cds-ng-progress-step>
        <cds-ng-progress-step
          [disabled]="true"
          description="Step 5: Getting started with Carbon Design System"
          label="Fifth step"></cds-ng-progress-step>
      </cds-ng-progress-indicator>
    `,
  }),
};

// WC: Interactive
export const Interactive: Story = {
  args: {
    currentIndex: 1,
    onChange: fn(),
    spaceEqually: false,
    vertical: false,
  },
  argTypes: {
    currentIndex: {
      ...argTypes.currentIndex,
      control: { type: 'number', min: 0, max: 2 },
    },
    onChange: {
      action: 'onChange',
      description:
        'Optional callback called if a ProgressStep is clicked on. Returns the index of the step.',
      table: { defaultValue: { summary: 'undefined' } },
    },
    spaceEqually: argTypes.spaceEqually,
    vertical: argTypes.vertical,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-progress-indicator
        [currentIndex]="currentIndex"
        [onChange]="onChange"
        [spaceEqually]="spaceEqually"
        [vertical]="vertical">
        <cds-ng-progress-step
          label="Click me"
          description="Step 1: Register an onChange event"
          [complete]="true"></cds-ng-progress-step>
        <cds-ng-progress-step
          label="Really long label"
          description="The progress indicator will listen for clicks on the steps"
          [current]="true"></cds-ng-progress-step>
        <cds-ng-progress-step
          label="Third step"
          description="The progress indicator will listen for clicks on the steps"></cds-ng-progress-step>
      </cds-ng-progress-indicator>
    `,
  }),
};

// WC: Skeleton
export const Skeleton: Story = {
  args: {
    vertical: false,
  },
  argTypes: {
    vertical: argTypes.vertical,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-progress-indicator-skeleton [vertical]="vertical">
        <cds-ng-progress-step-skeleton></cds-ng-progress-step-skeleton>
        <cds-ng-progress-step-skeleton></cds-ng-progress-step-skeleton>
        <cds-ng-progress-step-skeleton></cds-ng-progress-step-skeleton>
        <cds-ng-progress-step-skeleton></cds-ng-progress-step-skeleton>
      </cds-ng-progress-indicator-skeleton>
    `,
  }),
};
