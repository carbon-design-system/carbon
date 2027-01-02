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
  ActionableNotificationComponent,
  ActionableNotificationButtonComponent,
} from '@carbon/angular/notification';
import storyDocs from './Notification.mdx';
import { kindLabels, kindOptions } from './helper';

const args = {
  actionButtonLabel: 'Action',
  closeOnEscape: true,
  hasFocus: false,
  hideCloseButton: false,
  inline: false,
  kind: 'error',
  lowContrast: false,
  role: 'alertdialog',
  subtitle: 'Subtitle text goes here',
  statusIconDescription: 'notification',
  title: 'Notification title',
  onBeforeClose: fn(),
  onClose: fn(),
};

const argTypes: ArgTypes = {
  actionButtonLabel: {
    control: 'text',
    description:
      'Pass in the action button label that will be rendered within the ActionableNotification.',
  },
  caption: {
    control: 'text',
    description: 'Specify the caption.',
  },
  closeOnEscape: {
    control: 'boolean',
    description:
      'Specify if pressing the escape key should close notifications.',
  },
  hasFocus: {
    control: 'boolean',
    description:
      'Specify if focus should be moved to the component when the notification contains actions.',
  },
  hideCloseButton: {
    control: 'boolean',
    description: 'Specify the close button should be disabled, or not.',
  },
  inline: {
    control: 'boolean',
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
      'Specify whether you are using the low contrast variant of the ActionableNotification.',
  },
  role: {
    control: 'text',
    description:
      'By default, this value is "alertdialog". You can also provide an alternate role if it makes sense from from an accessibility perspective.',
  },
  subtitle: {
    control: 'text',
    description: 'Specify the subtitle.',
  },
  statusIconDescription: {
    control: 'text',
    description:
      'Provide a description for "status" icon that can be read by screen readers.',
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
  title: 'Components/Notifications/Actionable',
  args,
  argTypes,
  parameters: {
    docs: {
      page: storyDocs,
    },
  },
  decorators: [
    moduleMetadata({
      imports: [
        ActionableNotificationComponent,
        ActionableNotificationButtonComponent,
      ],
    }),
  ],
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
    <cds-ng-actionable-notification
      [closeOnEscape]="closeOnEscape"
      [hasFocus]="hasFocus"
      [caption]="caption"
      [kind]="kind"
      [title]="title"
      [subtitle]="subtitle"
      [attr.role]="role"
      [inline]="inline"
      [hideCloseButton]="hideCloseButton"
      [lowContrast]="lowContrast"
      [statusIconDescription]="statusIconDescription"
      (notificationBeingclosed)="handleBeforeClose($event)"
      (notificationClosed)="onClose($event)">
      <cds-ng-actionable-notification-button slot="action"
        >{{ actionButtonLabel }}</cds-ng-actionable-notification-button
      >
    </cds-ng-actionable-notification>
  `,
});

// WC: Default
export const Default: Story = {
  args: {
    kind: 'error',
  },
  render: renderNotification,
};
