/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { ProgressBarComponent } from '@carbon/angular/progress-bar';
import { withLayers } from '../../../../.storybook/decorators/with-layers';

const sizes = {
  'Small size (small)': 'small',
  'Big size (big)': 'big',
};

const status = {
  'Active (active)': 'active',
  'Finished (finished)': 'finished',
  'Error (error)': 'error',
};

const types = {
  'Default (default)': 'default',
  'Inline (inline)': 'inline',
  'Indented (indented)': 'indented',
};

const args = {
  helperText: '75 MB of 100 MB',
  hideLabel: false,
  label: 'Uploading files',
  max: 100,
  size: 'big',
  status: 'active',
  type: 'default',
  value: 75,
};

const argTypes: ArgTypes = {
  helperText: {
    control: 'text',
    description: 'The current progress as a textual representation.',
  },
  hideLabel: {
    control: 'boolean',
    description: 'Whether the label should be visually hidden.',
  },
  label: {
    control: 'text',
    description: 'A label describing the progress bar.',
  },
  max: {
    control: 'number',
    description: 'The maximum value.',
  },
  size: {
    control: 'select',
    description: 'Specify the size of the progress bar.',
    options: Object.values(sizes),
    labels: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [v, k])),
  },
  status: {
    control: 'select',
    description: 'Specify the status.',
    options: Object.values(status),
    labels: Object.fromEntries(Object.entries(status).map(([k, v]) => [v, k])),
  },
  type: {
    control: 'select',
    description: 'Defines the alignment variant of the progress bar.',
    options: Object.values(types),
    labels: Object.fromEntries(Object.entries(types).map(([k, v]) => [v, k])),
  },
  value: {
    control: 'number',
    description: 'The current value.',
  },
};

const template = `
  <cds-ng-progress-bar
    [max]="max"
    [hideLabel]="hideLabel"
    [label]="label"
    [helperText]="helperText"
    [size]="size"
    [status]="status"
    [type]="type"
    [value]="value"></cds-ng-progress-bar>
`;

/**
 * Drives the determinate demo: the bar advances on a timer, then finishes.
 * Equivalent of the `setInterval` logic in the web components story.
 */
@Component({
  selector: 'story-determinate-progress-bar',
  standalone: true,
  imports: [ProgressBarComponent],
  template: `
    <cds-ng-progress-bar
      [max]="total"
      [hideLabel]="hideLabel"
      [label]="label"
      [helperText]="helperText"
      [size]="size"
      [status]="barStatus"
      [type]="type"
      [value]="value"></cds-ng-progress-bar>
  `,
})
class DeterminateProgressBarStory implements OnInit, OnDestroy {
  @Input() hideLabel = false;
  @Input() label?: string;
  @Input() size: any;
  @Input() type: any;

  total = 728;
  value = 0;
  barStatus: 'active' | 'finished' = 'active';
  helperText = 'Fetching assets...';

  private startTimeout?: ReturnType<typeof setTimeout>;
  private interval?: ReturnType<typeof setInterval>;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.startTimeout = setTimeout(() => {
      this.interval = setInterval(() => {
        const advancement = Math.random() * 8;
        if (this.value + advancement < this.total) {
          this.value = this.value + advancement;
          this.helperText = `${this.value.toFixed(1)}MB of ${this.total}MB`;
        } else {
          clearInterval(this.interval);
          this.value = this.total;
          this.barStatus = 'finished';
          this.helperText = 'Done';
        }
        this.cdr.markForCheck();
      }, 50);
    }, 3000);
  }

  ngOnDestroy() {
    clearTimeout(this.startTimeout);
    clearInterval(this.interval);
  }
}

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Progress Bar',
  decorators: [moduleMetadata({ imports: [ProgressBarComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args,
  argTypes,
  render: (storyArgs) => ({ props: storyArgs, template }),
};

// WC: Determinate
export const Determinate: Story = {
  args: {
    ...args,
    helperText: 'Fetching assets...',
    label: 'Exporting data',
    max: 728,
    status: 'active',
    value: undefined,
  },
  argTypes: {
    ...argTypes,
    helperText: { control: false, table: { readonly: true } },
    max: { control: false, table: { readonly: true } },
    status: { control: false, table: { readonly: true } },
    value: { control: false, table: { readonly: true } },
  },
  parameters: {
    controls: {
      include: ['hideLabel', 'label', 'size', 'type'],
    },
  },
  decorators: [moduleMetadata({ imports: [DeterminateProgressBarStory] })],
  render: ({ hideLabel, label, size, type }) => ({
    props: { hideLabel, label, size, type },
    template: `
      <story-determinate-progress-bar
        [hideLabel]="hideLabel"
        [label]="label"
        [size]="size"
        [type]="type"></story-determinate-progress-bar>
    `,
  }),
};

// WC: Indeterminate
export const Indeterminate: Story = {
  args: {
    ...args,
    helperText: 'Preparing files...',
    label: 'Preparing upload',
    value: undefined,
  },
  argTypes: {
    ...argTypes,
    status: { table: { readonly: true } },
    value: { control: false, table: { readonly: true } },
  },
  parameters: {
    controls: {
      include: ['helperText', 'hideLabel', 'label', 'size', 'status', 'type'],
    },
  },
  render: (storyArgs) => ({ props: storyArgs, template }),
};

// WC: WithLayer
export const WithLayer: Story = {
  args: {
    ...args,
    helperText: '42 MB of 100 MB',
    value: 42,
  },
  argTypes,
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
  },
  render: (storyArgs) => ({ props: storyArgs, template }),
};
