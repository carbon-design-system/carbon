/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import {
  CalloutNotificationComponent,
  ActionableNotificationButtonComponent,
} from '@carbon/angular/notification';
import storyDocs from './Notification.mdx';

const args = {
  actionButtonLabel: '',
  kind: 'info',
  lowContrast: false,
  statusIconDescription: 'notification',
  subtitle: 'Subtitle text goes here',
  title: 'Notification title',
  titleId: '',
};

const argTypes: ArgTypes = {
  actionButtonLabel: {
    control: 'text',
    description:
      'Pass in the action button label that will be rendered within the Callout.',
  },
  kind: {
    control: 'select',
    description: 'Specify what state the notification represents.',
    options: ['info', 'warning'],
    labels: {
      info: 'Info (info)',
      warning: 'Warning (warning)',
    },
  },
  lowContrast: {
    control: 'boolean',
    description:
      'Specify whether you are using the low contrast variant of the Callout.',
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
  title: {
    control: 'text',
    description: 'Specify the title.',
  },
  titleId: {
    control: 'text',
    description: 'Specify the id for the title element.',
  },
  onActionButtonClick: {
    action: 'onActionButtonClick',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Notifications/Callout',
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
        CalloutNotificationComponent,
        ActionableNotificationButtonComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-callout-notification
        [kind]="kind"
        [title]="title"
        [subtitle]="subtitle"
        [lowContrast]="lowContrast"
        [statusIconDescription]="statusIconDescription"
        [titleId]="titleId">
        <cds-ng-actionable-notification-button
          *ngIf="actionButtonLabel"
          slot="action"
          kind="ghost"
          >{{ actionButtonLabel }}</cds-ng-actionable-notification-button
        >
      </cds-ng-callout-notification>
    `,
  }),
};

// WC: WithInteractiveElements
export const WithInteractiveElements: Story = {
  args: {
    actionButtonLabel: '',
    kind: 'info',
    lowContrast: true,
    statusIconDescription: 'notification',
    title: 'Notification title',
    titleId: 'callout-title-interactive',
  },
  parameters: {
    controls: {
      include: ['kind', 'lowContrast', 'statusIconDescription', 'title'],
    },
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-callout-notification
        [kind]="kind"
        [title]="title"
        [titleId]="titleId"
        [statusIconDescription]="statusIconDescription"
        [lowContrast]="lowContrast">
        <div class="cds--actionable-notification__subtitle">
          Additional text can describe the notification, or a link to
          <a href="#" [attr.aria-describedby]="titleId">learn more</a>
        </div>
      </cds-ng-callout-notification>
    `,
  }),
};
