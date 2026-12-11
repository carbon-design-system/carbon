/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  moduleMetadata,
  type ArgTypes,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { InlineLoadingComponent } from '@carbon/angular/inline-loading';
import { ButtonComponent, ButtonSetComponent } from '@carbon/angular/button';

const states = {
  inactive: 'inactive',
  active: 'active',
  finished: 'finished',
  error: 'error',
};

const defaultArgs = {
  description: 'Loading data...',
  status: 'active',
};

const getControls = ({
  disableControl,
}: {
  disableControl: boolean;
}): ArgTypes => ({
  description: {
    control: disableControl ? false : 'text',
    description: 'Specify the description for the inline loading text.',
  },
  iconDescription: {
    control: disableControl ? false : 'text',
    description:
      'Specify the accessible label for the status icon. It is used for every status.',
  },
  status: {
    control: disableControl ? false : 'select',
    description: 'Specify the loading status.',
    options: Object.values(states),
  },
});

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Inline loading',
  decorators: [
    moduleMetadata({
      imports: [InlineLoadingComponent, ButtonComponent, ButtonSetComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args: defaultArgs,
  argTypes: getControls({ disableControl: false }),
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-inline-loading
        [status]="status"
        [successDelay]="2000"
        [iconDescription]="iconDescription">
        {{ description }}
      </cds-ng-inline-loading>
    `,
  }),
};

// WC: UxExample
export const UxExample: Story = {
  args: defaultArgs,
  argTypes: getControls({ disableControl: true }),
  render: (args) => ({
    props: {
      ...args,
      submitting: false,
      finished: false,
      onSubmit() {
        this['submitting'] = true;
        this['finished'] = false;

        // Instead of making a real request, we mock it with a timer
        setTimeout(() => {
          this['finished'] = true;

          // Reset after a bit so the user gets completion feedback
          setTimeout(() => {
            this['submitting'] = false;
            this['finished'] = false;
          }, 1500);
        }, 2000);
      },
    },
    template: `
      <cds-ng-button-set style="width:300px">
        <cds-ng-button kind="secondary" [disabled]="submitting">Cancel</cds-ng-button>
        <cds-ng-button *ngIf="!submitting" (click)="onSubmit()">Submit</cds-ng-button>
        <cds-ng-inline-loading
          *ngIf="submitting"
          style="margin-left:1rem"
          [status]="finished ? 'finished' : 'active'"
          [successDelay]="2000"
          aria-live="assertive">
          {{ finished ? 'Submitted!' : 'Submitting' }}
        </cds-ng-inline-loading>
      </cds-ng-button-set>
    `,
  }),
};
