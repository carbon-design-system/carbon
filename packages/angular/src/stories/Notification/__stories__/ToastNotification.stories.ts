/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { ToastNotificationComponent } from '@carbon/angular/notification';
import storyDocs from './Notification.mdx';
import { kindLabels, kindOptions } from './helper';

const args = {
  caption: '00:00:00 AM',
  hideCloseButton: false,
  kind: 'info',
  lowContrast: false,
  role: 'status',
  statusIconDescription: 'notification',
  subtitle: 'Subtitle text goes here',
  timeout: 0,
  title: 'Notification title',
  onBeforeClose: fn(),
  onClose: fn(),
};

const argTypes: ArgTypes = {
  caption: {
    control: 'text',
    description: 'Specify the caption.',
  },
  hideCloseButton: {
    control: 'boolean',
    description: 'Specify the close button should be disabled, or not.',
  },
  kind: {
    control: 'select',
    description: 'Specify what state the notification represents.',
    options: kindOptions,
    labels: kindLabels,
  },
  lowContrast: {
    control: 'boolean',
    description:
      'Specify whether you are using the low contrast variant of the Toast Notification.',
  },
  role: {
    control: 'select',
    description:
      'By default, this value is "status". You can also provide an alternate role if it makes sense from the accessibility-side.',
    options: ['alert', 'log', 'status'],
  },
  statusIconDescription: {
    control: 'text',
    description:
      'Provide a description for "status" icon that can be read by screen readers.',
  },
  subtitle: {
    control: 'text',
    description: 'Specify the subtitle.',
  },
  timeout: {
    control: 'number',
    description:
      'Specify an optional duration the notification should be closed in.',
  },
  title: {
    control: 'text',
    description: 'Specify the title.',
  },
  onBeforeClose: {
    action: 'cds-notification-beingclosed',
  },
  onClose: {
    action: 'cds-notification-closed',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Notifications/Toast',
  args,
  argTypes,
  parameters: {
    docs: {
      page: storyDocs,
    },
  },
  decorators: [moduleMetadata({ imports: [ToastNotificationComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

const renderNotification = (storyArgs: Record<string, unknown>) => ({
  props: {
    ...storyArgs,
    handleBeforeClose(event: CustomEvent) {
      (storyArgs['onBeforeClose'] as (e: Event) => void)?.(event);
      if (storyArgs['disableClose']) {
        event.preventDefault();
      }
    },
  },
  template: `
    <cds-ng-toast-notification
      [kind]="kind"
      [title]="title"
      [subtitle]="subtitle"
      [caption]="caption"
      [attr.role]="role"
      [hideCloseButton]="hideCloseButton"
      [lowContrast]="lowContrast"
      [statusIconDescription]="statusIconDescription"
      [timeout]="timeout"
      (notificationBeingclosed)="handleBeforeClose($event)"
      (notificationClosed)="onClose($event)">
    </cds-ng-toast-notification>
  `,
});

// WC: Default
export const Default: Story = {
  args: {
    kind: 'error',
  },
  render: renderNotification,
};
