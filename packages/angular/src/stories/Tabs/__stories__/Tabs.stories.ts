/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { Component, Input } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import Activity16 from '@carbon/icons/es/activity/16.js';
import Activity20 from '@carbon/icons/es/activity/20.js';
import Dashboard16 from '@carbon/icons/es/dashboard/16.js';
import CloudMonitoring16 from '@carbon/icons/es/cloud--monitoring/16.js';
import Settings16 from '@carbon/icons/es/settings/16.js';
import Notification16 from '@carbon/icons/es/notification/16.js';
import Notification20 from '@carbon/icons/es/notification/20.js';
import Chat16 from '@carbon/icons/es/chat/16.js';
import Chat20 from '@carbon/icons/es/chat/20.js';
import IbmWatsonDiscovery16 from '@carbon/icons/es/ibm-watson--discovery/16.js';
import IbmWatsonDiscovery20 from '@carbon/icons/es/ibm-watson--discovery/20.js';
import Task16 from '@carbon/icons/es/task/16.js';
import Restart16 from '@carbon/icons/es/restart/16.js';
import { ButtonComponent } from '@carbon/angular/button';
import { CheckboxComponent } from '@carbon/angular/checkbox';
import { LayerComponent } from '@carbon/angular/layer';
import {
  RadioButtonComponent,
  RadioButtonGroupComponent,
} from '@carbon/angular/radio-button';
import { StackComponent } from '@carbon/angular/stack';
import {
  TabComponent,
  TabSkeletonComponent,
  TabsComponent,
  TabsSkeletonComponent,
  TabsVerticalComponent,
} from '@carbon/angular/tabs';
import { TextInputComponent } from '@carbon/angular/text-input';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const prefix = 'cds';

const args = {
  contained: false,
  dismissable: false,
  fullWidth: false,
  iconSize: 'default',
  selectedIndex: 0,
  selectedItemAssistiveText: 'Selected an item.',
  selectingItemsAssistiveText:
    'Selecting items. Use up and down arrow keys to navigate.',
  size: 'md',
  selectionMode: 'automatic',
  tabDisabled: false,
  tabSecondaryLabel: '',
  tabTarget: 'panel-dashboard',
  tabTitle: 'Dashboard',
  tabValue: 'dashboard',
  triggerContent: '',
  value: 'dashboard',
};

const argTypes: ArgTypes = {
  contained: {
    control: 'boolean',
    description: 'Specify whether tabs use contained styling.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'false' },
    },
  },
  dismissable: {
    control: 'boolean',
    description: 'Whether the rendered tab children should be dismissable.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'false' },
    },
  },
  fullWidth: {
    control: 'boolean',
    description:
      'Used for tabs within a grid, this makes tabs span the full container width and have the same width. Only available on contained tabs with fewer than nine children.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'false' },
    },
  },
  iconSize: {
    control: 'select',
    description: 'Specify the icon size used by icon-only tabs.',
    options: ['default', 'lg'],
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'undefined' },
    },
  },
  selectedIndex: {
    control: 'number',
    description: 'Specify the initially selected tab by index.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: '0' },
    },
  },
  selectedItemAssistiveText: {
    control: 'text',
    description:
      'Provide assistive text for screen readers to announce when an item is selected.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'Selected an item.' },
    },
  },
  selectionMode: {
    control: 'select',
    description:
      'Choose whether or not to automatically change selection on focus when left/right arrow pressed.',
    options: ['automatic', 'manual'],
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'automatic' },
    },
  },
  selectingItemsAssistiveText: {
    control: 'text',
    description:
      'Provide assistive text for screen readers to announce while selecting items.',
    table: {
      category: 'Tabs',
      defaultValue: {
        summary: 'Selecting items. Use up and down arrow keys to navigate.',
      },
    },
  },
  triggerContent: {
    control: 'text',
    description: 'Specify the content of the trigger button for narrow mode.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: '""' },
    },
  },
  value: {
    control: 'text',
    description: 'Specify the value of the selected tab.',
    table: {
      category: 'Tabs',
      defaultValue: { summary: '""' },
    },
  },
  tabDisabled: {
    control: 'boolean',
    description: 'Specify whether this tab should be disabled.',
    name: 'disabled',
    table: {
      category: 'Tab',
      defaultValue: { summary: 'false' },
    },
  },
  tabSecondaryLabel: {
    control: 'text',
    description:
      'Provide an optional label to render under the primary tab label. Only useful for contained tabs.',
    name: 'secondary-label',
    table: {
      category: 'Tab',
      defaultValue: { summary: 'undefined' },
    },
  },
  tabTarget: {
    control: 'text',
    description: 'Specify the ID of the tab panel controlled by this tab.',
    name: 'target',
    table: {
      category: 'Tab',
      defaultValue: { summary: 'undefined' },
    },
  },
  tabTitle: {
    control: 'text',
    description: 'Specify the tab text content.',
    name: 'tab-title',
    table: {
      category: 'Tab',
      defaultValue: { summary: 'undefined' },
    },
  },
  tabValue: {
    control: 'text',
    description: 'Specify the value for this tab.',
    name: 'value',
    table: {
      category: 'Tab',
      defaultValue: { summary: '""' },
    },
  },
};

const lineTabsSizeArgType: ArgTypes[string] = {
  size: {
    control: { type: 'select' },
    options: ['sm', 'md'],
    description: 'Specify the size of the tabs',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'undefined' },
    },
  },
};

const tabsSizeArgType: ArgTypes[string] = {
  size: {
    control: { type: 'select' },
    options: ['sm', 'md', 'lg'],
    description: 'Specify the size of the tabs',
    table: {
      category: 'Tabs',
      defaultValue: { summary: 'undefined' },
    },
  },
};

const containedTabsSizeArgs = {
  size: 'lg',
};

const lineTabsSizeArgs = {
  size: 'md',
};

const iconStoriesArgs = {
  badgeIndicator: false,
};

const iconStoriesArgTypes: ArgTypes = {
  badgeIndicator: {
    description: '**Experimental**: Display an empty dot badge on the Tab.',
    control: 'boolean',
    table: {
      category: 'Tab',
      defaultValue: { summary: 'false' },
    },
  },
};

/** Shared markup helpers. */
const tabPanel = (
  id: string,
  labelledBy: string,
  body: string,
  className = ''
) =>
  `<div id="${id}"${
    className ? ` class="${className}"` : ''
  } role="tabpanel" aria-labelledby="${labelledBy}" hidden>${body}</div>`;

const validationForm = `
  <form style="margin: 2em">
    <legend class="${prefix}--label">Validation example</legend>
    <cds-ng-checkbox id="cb" labelText="Accept privacy policy"></cds-ng-checkbox>
    <cds-ng-button style="margin-top: 1rem; margin-bottom: 1rem" type="submit">
      Submit
    </cds-ng-button>
    <cds-ng-text-input
      type="text"
      label="Text input label"
      helperText="Optional help text"
      id="text-input-1"></cds-ng-text-input>
  </form>
`;

const selectionEvents = `
  (tabsBeingselected)="onTabsBeingselected($event)"
  (tabsSelected)="onTabsSelected($event)"
`;

interface TabDefinition {
  id: string;
  target: string;
  value: string;
  label: string;
  icon?: string;
  secondaryLabel?: string;
  disabled?: boolean;
}

const renderTab = (tab: TabDefinition) => `
  <cds-ng-tab
    id="tab-${tab.id}"
    target="${tab.target}"
    value="${tab.value}"${
      tab.secondaryLabel ? `\n    secondaryLabel="${tab.secondaryLabel}"` : ''
    }${tab.disabled ? '\n    [disabled]="true"' : ''}>
    ${tab.label} ${tab.icon ?? ''}
  </cds-ng-tab>
`;

/**
 * Renders a contained tabs story. `panels` maps a tab id to the body of its
 * panel; the tab at `formTabId` renders the validation form.
 */
const containedTabs = ({
  value,
  tabs,
  formTabId,
  fullWidth = false,
}: {
  value: string;
  tabs: TabDefinition[];
  formTabId: string;
  fullWidth?: boolean;
}) => {
  const panels = tabs
    .map((tab, index) =>
      tabPanel(
        tab.target,
        `tab-${tab.id}`,
        tab.id === formTabId ? validationForm : `Tab Panel ${index + 1}`,
        `${prefix}--tab-content`
      )
    )
    .join('\n');

  return `
    <cds-ng-tabs
      value="${value}"
      type="contained"
      [size]="size"${fullWidth ? '\n      [fullWidth]="true"' : ''}
      ${selectionEvents}>
      ${tabs.map(renderTab).join('')}
    </cds-ng-tabs>
    ${panels}
  `;
};

/** Standalone wrapper that manages the dismissable tab list state. */
@Component({
  selector: 'sb-tabs-story-wrapper',
  standalone: true,
  imports: [ButtonComponent, TabComponent, TabsComponent],
  template: `
    <cds-ng-button style="margin-bottom: 3rem" (click)="resetTabs()">
      Reset
    </cds-ng-button>
    <cds-ng-tabs
      [selectionMode]="selectionMode"
      [selectedIndex]="selectedIndex"
      [type]="contained ? 'contained' : ''"
      [dismissable]="dismissable"
      [size]="resolvedSize()"
      value="all"
      (cds-tab-closed)="handleDismissed($event)">
      @for (tab of tabs; track tab.id) {
        <cds-ng-tab
          [id]="'tab-' + tab.id"
          [target]="'panel-' + tab.id"
          [value]="tab.value"
          [disabled]="!!tab.disabled">
          @if (withIcons) {
            @switch (tab.id) {
              @case ('all') {
                ${iconToSvg(Dashboard16)}
              }
              @case ('cloudFoundry') {
                ${iconToSvg(CloudMonitoring16)}
              }
              @case ('staging') {
                ${iconToSvg(Activity16)}
              }
              @case ('dea') {
                ${iconToSvg(Settings16)}
              }
            }
          }
          {{ tab.label }}
        </cds-ng-tab>
      }
    </cds-ng-tabs>
    <div class="${prefix}-ce-demo-devenv--tab-panels">
      @for (tab of tabs; track tab.id) {
        <div
          [id]="'panel-' + tab.id"
          role="tabpanel"
          [attr.aria-labelledby]="'tab-' + tab.id"
          hidden>
          {{ tab.label }}
        </div>
      }
    </div>
  `,
})
class DismissableTabsWrapperComponent {
  @Input() withIcons = false;
  @Input() contained = false;
  @Input() dismissable = true;
  @Input() selectionMode = 'automatic';
  @Input() selectedIndex = 0;
  @Input() size?: string;

  private readonly defaultTabs = [
    { id: 'all', label: 'Dashboard', value: 'all', disabled: false },
    { id: 'cloudFoundry', label: 'Monitoring', value: 'cloudFoundry' },
    { id: 'staging', label: 'Activity', value: 'staging' },
    { id: 'dea', label: 'Settings', value: 'dea', disabled: true },
  ];

  tabs: { id: string; label: string; value: string; disabled?: boolean }[] = [
    ...this.defaultTabs,
  ];

  resolvedSize() {
    return this.size || (this.contained ? 'lg' : 'md');
  }

  handleDismissed(event: Event) {
    const { index } = (event as CustomEvent).detail;
    this.tabs = this.tabs.filter((_, i) => i !== index);
  }

  resetTabs() {
    this.tabs = [...this.defaultTabs];
  }
}

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Tabs',
  args: { onTabsBeingselected: fn(), onTabsSelected: fn() },
  argTypes: {
    onTabsBeingselected: { action: 'cds-tabs-beingselected' },
    onTabsSelected: { action: 'cds-tabs-selected' },
  },
  decorators: [
    moduleMetadata({
      imports: [
        ButtonComponent,
        CheckboxComponent,
        DismissableTabsWrapperComponent,
        LayerComponent,
        RadioButtonComponent,
        RadioButtonGroupComponent,
        StackComponent,
        TabComponent,
        TabSkeletonComponent,
        TabsComponent,
        TabsSkeletonComponent,
        TabsVerticalComponent,
        TextInputComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  args,
  argTypes: {
    ...argTypes,
    ...lineTabsSizeArgType,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs
        [dismissable]="dismissable"
        [fullWidth]="fullWidth"
        [iconSize]="iconSize"
        [selectedIndex]="selectedIndex"
        [selectedItemAssistiveText]="selectedItemAssistiveText"
        [selectingItemsAssistiveText]="selectingItemsAssistiveText"
        [selectionMode]="selectionMode"
        [size]="size"
        [triggerContent]="triggerContent"
        [type]="contained ? 'contained' : ''"
        [value]="value"
        (tabsBeingselected)="onTabsBeingselected($event)"
        (tabsSelected)="onTabsSelected($event)">
        <cds-ng-tab
          id="tab-dashboard"
          [disabled]="tabDisabled"
          [secondaryLabel]="tabSecondaryLabel || undefined"
          [tabTitle]="tabTitle"
          [target]="tabTarget"
          [value]="tabValue">
          {{ tabTitle }}
        </cds-ng-tab>
        <cds-ng-tab
          id="tab-monitoring"
          target="panel-monitoring"
          value="monitoring">
          Monitoring
        </cds-ng-tab>
        <cds-ng-tab id="tab-activity" target="panel-activity" value="activity">
          Activity
        </cds-ng-tab>
        <cds-ng-tab id="tab-settings" target="panel-settings" value="settings">
          Settings
        </cds-ng-tab>
      </cds-ng-tabs>
      ${tabPanel('panel-dashboard', 'tab-dashboard', 'Tab Panel 1', `${prefix}--tab-content`)}
      ${tabPanel('panel-monitoring', 'tab-monitoring', 'Tab Panel 2', `${prefix}--tab-content`)}
      ${tabPanel('panel-activity', 'tab-activity', 'Tab Panel 3', `${prefix}--tab-content`)}
      ${tabPanel('panel-settings', 'tab-settings', 'Tab Panel 4', `${prefix}--tab-content`)}
    `,
  }),
};

// WC: Contained
export const Contained: Story = {
  args: containedTabsSizeArgs,
  argTypes: tabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: containedTabs({
      value: 'dashboard',
      formTabId: 'monitoring',
      tabs: [
        {
          id: 'dashboard',
          target: 'panel-dashboard',
          value: 'dashboard',
          label: 'Dashboard',
        },
        {
          id: 'monitoring',
          target: 'panel-monitoring',
          value: 'monitoring',
          label: 'Monitoring',
        },
        {
          id: 'activity',
          target: 'panel-activity',
          value: 'activity',
          label: 'Activity',
        },
        {
          id: 'analyze',
          target: 'panel-analyze',
          value: 'analyze',
          label: 'Analyze',
        },
        {
          id: 'settings',
          target: 'panel-settings',
          value: 'settings',
          label: 'Settings',
          disabled: true,
        },
      ],
    }),
  }),
};

// WC: ContainedFullWidth
export const ContainedFullWidth: Story = {
  args: containedTabsSizeArgs,
  argTypes: tabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: containedTabs({
      value: 'tls',
      formTabId: 'origin',
      fullWidth: true,
      tabs: [
        { id: 'tls', target: 'panel-tls', value: 'tls', label: 'TLS' },
        {
          id: 'origin',
          target: 'panel-origin',
          value: 'origin',
          label: 'Origin',
        },
        {
          id: 'rate-limiting',
          target: 'panel-rate-limiting',
          value: 'rate-limiting',
          label: 'Rate limiting',
          disabled: true,
        },
        { id: 'waf', target: 'panel-waf', value: 'waf', label: 'WAF' },
        {
          id: 'ip-firewall',
          target: 'panel-ip-firewall',
          value: 'ip-firewall',
          label: 'IP Firewall',
        },
        {
          id: 'firewall-rules',
          target: 'panel-firewall-rules',
          value: 'firewall-rules',
          label: 'Firewall rules',
        },
        {
          id: 'range',
          target: 'panel-range',
          value: 'range',
          label: 'Range',
        },
        {
          id: 'mutual-tls',
          target: 'panel-mutual-tls',
          value: 'mutual-tls',
          label: 'Mutual TLS',
        },
      ],
    }),
  }),
};

// WC: ContainedWithIcons
export const ContainedWithIcons: Story = {
  args: containedTabsSizeArgs,
  argTypes: tabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: containedTabs({
      value: 'dashboard',
      formTabId: 'monitoring',
      tabs: [
        {
          id: 'dashboard',
          target: 'panel-dashboard',
          value: 'dashboard',
          label: 'Dashboard',
          icon: iconToSvg(Dashboard16),
        },
        {
          id: 'monitoring',
          target: 'panel-monitoring',
          value: 'monitoring',
          label: 'Monitoring',
          icon: iconToSvg(CloudMonitoring16),
        },
        {
          id: 'activity',
          target: 'panel-activity',
          value: 'activity',
          label: 'Activity',
          icon: iconToSvg(Activity16),
        },
        {
          id: 'analyze',
          target: 'panel-analyze',
          value: 'analyze',
          label: 'Analyze',
          icon: iconToSvg(IbmWatsonDiscovery16),
        },
        {
          id: 'settings',
          target: 'panel-settings',
          value: 'settings',
          label: 'Settings',
          icon: iconToSvg(Settings16),
          disabled: true,
        },
      ],
    }),
  }),
};

// WC: ContainedWithSecondaryLabels
export const ContainedWithSecondaryLabels: Story = {
  args: containedTabsSizeArgs,
  argTypes: tabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: containedTabs({
      value: 'engage',
      formTabId: 'analyze',
      tabs: [
        {
          id: 'engage',
          target: 'panel-engage',
          value: 'engage',
          label: 'Engage',
          secondaryLabel: '(21/25)',
        },
        {
          id: 'analyze',
          target: 'panel-analyze',
          value: 'analyze',
          label: 'Analyze',
          secondaryLabel: '(12/16)',
        },
        {
          id: 'remediate',
          target: 'panel-remediate',
          value: 'remediate',
          label: 'Remediate',
          secondaryLabel: '(0/7)',
        },
        {
          id: 'assets',
          target: 'panel-assets',
          value: 'assets',
          label: 'Assets',
          secondaryLabel: '(4/12)',
        },
        {
          id: 'monitoring',
          target: 'panel-monitoring',
          value: 'monitoring',
          label: 'Monitoring',
          secondaryLabel: '(0/10)',
          disabled: true,
        },
      ],
    }),
  }),
};

// WC: ContainedWithSecondaryLabelsAndIcons
export const ContainedWithSecondaryLabelsAndIcons: Story = {
  args: containedTabsSizeArgs,
  argTypes: tabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: containedTabs({
      value: 'engage',
      formTabId: 'analyze',
      tabs: [
        {
          id: 'engage',
          target: 'panel-engage',
          value: 'engage',
          label: 'Engage',
          secondaryLabel: '(21/25)',
          icon: iconToSvg(Task16),
        },
        {
          id: 'analyze',
          target: 'panel-analyze',
          value: 'analyze',
          label: 'Analyze',
          secondaryLabel: '(12/16)',
          icon: iconToSvg(IbmWatsonDiscovery16),
        },
        {
          id: 'remediate',
          target: 'panel-remediate',
          value: 'remediate',
          label: 'Remediate',
          secondaryLabel: '(0/7)',
          icon: iconToSvg(Restart16),
          disabled: true,
        },
        {
          id: 'assets',
          target: 'panel-assets',
          value: 'assets',
          label: 'Assets',
          secondaryLabel: '(4/12)',
          icon: iconToSvg(Dashboard16),
        },
        {
          id: 'monitoring',
          target: 'panel-monitoring',
          value: 'monitoring',
          label: 'Monitoring',
          secondaryLabel: '(1/23)',
          icon: iconToSvg(CloudMonitoring16),
        },
      ],
    }),
  }),
};

const dismissableArgTypes: ArgTypes = {
  dismissable: {
    control: 'boolean',
    description: 'Whether the rendered Tab children should be dismissable.',
  },
  selectedIndex: {
    control: 'number',
    description: 'Specify a selected index for the initially selected content.',
  },
};

// WC: Dismissable
export const Dismissable: Story = {
  args: {
    dismissable: true,
    selectedIndex: 0,
    ...lineTabsSizeArgs,
  },
  argTypes: {
    ...dismissableArgTypes,
    ...lineTabsSizeArgType,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <sb-tabs-story-wrapper
        [dismissable]="dismissable"
        [selectedIndex]="selectedIndex"
        [size]="size">
      </sb-tabs-story-wrapper>
    `,
  }),
};

// WC: DismissableContained
export const DismissableContained: Story = {
  args: {
    contained: true,
    dismissable: true,
    selectedIndex: 0,
    ...containedTabsSizeArgs,
  },
  argTypes: {
    ...dismissableArgTypes,
    ...tabsSizeArgType,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <sb-tabs-story-wrapper
        [dismissable]="dismissable"
        [contained]="contained"
        [selectedIndex]="selectedIndex"
        [size]="size">
      </sb-tabs-story-wrapper>
    `,
  }),
};

// WC: DismissableWithIcons
export const DismissableWithIcons: Story = {
  args: {
    dismissable: true,
    selectedIndex: 0,
    ...lineTabsSizeArgs,
  },
  argTypes: {
    ...dismissableArgTypes,
    ...lineTabsSizeArgType,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <sb-tabs-story-wrapper
        [dismissable]="dismissable"
        [selectedIndex]="selectedIndex"
        [size]="size"
        [withIcons]="true">
      </sb-tabs-story-wrapper>
    `,
  }),
};

const iconPanels = (prefixId: string) =>
  [1, 2, 3, 4]
    .map((n) =>
      tabPanel(
        `${prefixId}-panel-${n}`,
        `${prefixId}-tab-${n}`,
        `Tab Panel ${n}`
      )
    )
    .join('\n');

// WC: Icon20Only
export const Icon20Only: Story = {
  args: iconStoriesArgs,
  argTypes: iconStoriesArgTypes,
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs
        value="icon20-tab-2"
        iconSize="lg"
        class="${prefix}--layout--size-lg">
        <cds-ng-tab
          id="icon20-tab-1"
          target="icon20-panel-1"
          value="icon20-tab-1"
          [iconOnly]="true"
          [disabled]="true"
          aria-label="Analyze">
          ${iconToSvg(IbmWatsonDiscovery20)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon20-tab-2"
          target="icon20-panel-2"
          value="icon20-tab-2"
          [iconOnly]="true"
          aria-label="Activity">
          ${iconToSvg(Activity20)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon20-tab-3"
          target="icon20-panel-3"
          value="icon20-tab-3"
          [iconOnly]="true"
          [badgeIndicator]="badgeIndicator"
          aria-label="New Notifications">
          ${iconToSvg(Notification20)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon20-tab-4"
          target="icon20-panel-4"
          value="icon20-tab-4"
          [iconOnly]="true"
          aria-label="Chat">
          ${iconToSvg(Chat20)}
        </cds-ng-tab>
      </cds-ng-tabs>
      <div class="${prefix}-ce-demo-devenv--tab-panels">
        ${iconPanels('icon20')}
      </div>
    `,
  }),
};

// WC: IconOnly
export const IconOnly: Story = {
  args: {
    ...iconStoriesArgs,
    ...lineTabsSizeArgs,
  },
  argTypes: {
    ...iconStoriesArgTypes,
    ...lineTabsSizeArgType,
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs value="icon-tab-2" [size]="size" iconSize="default">
        <cds-ng-tab
          id="icon-tab-1"
          target="icon-panel-1"
          value="icon-tab-1"
          [iconOnly]="true"
          [disabled]="true"
          aria-label="Analyze">
          ${iconToSvg(IbmWatsonDiscovery16)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon-tab-2"
          target="icon-panel-2"
          value="icon-tab-2"
          [iconOnly]="true"
          aria-label="Activity">
          ${iconToSvg(Activity16)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon-tab-3"
          target="icon-panel-3"
          value="icon-tab-3"
          [iconOnly]="true"
          [badgeIndicator]="badgeIndicator"
          aria-label="New Notifications">
          ${iconToSvg(Notification16)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon-tab-4"
          target="icon-panel-4"
          value="icon-tab-4"
          [iconOnly]="true"
          aria-label="Chat">
          ${iconToSvg(Chat16)}
        </cds-ng-tab>
      </cds-ng-tabs>
      <div class="${prefix}-ce-demo-devenv--tab-panels">
        ${iconPanels('icon')}
      </div>
    `,
  }),
};

// WC: Manual
export const Manual: Story = {
  args: lineTabsSizeArgs,
  argTypes: lineTabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs
        value="all"
        selectionMode="manual"
        [size]="size"
        ${selectionEvents}>
        <cds-ng-tab id="tab-all" target="panel-all" value="all">Dashboard</cds-ng-tab>
        <cds-ng-tab
          id="tab-cloudFoundry"
          target="panel-cloudFoundry"
          value="cloudFoundry">
          Monitoring
        </cds-ng-tab>
        <cds-ng-tab
          id="tab-staging"
          target="panel-staging"
          value="staging"
          title="Tab label 4">
          Activity
        </cds-ng-tab>
        <cds-ng-tab id="tab-dea" target="panel-dea" value="dea">Analyze</cds-ng-tab>
        <cds-ng-tab id="tab-five" target="panel-five" value="five" [disabled]="true">
          Settings
        </cds-ng-tab>
      </cds-ng-tabs>
      <div class="${prefix}-ce-demo-devenv--tab-panels">
        ${tabPanel('panel-all', 'tab-all', 'Tab Panel 1')}
        ${tabPanel('panel-cloudFoundry', 'tab-cloudFoundry', validationForm)}
        ${tabPanel('panel-staging', 'tab-staging', 'Tab Panel 3')}
        ${tabPanel('panel-dea', 'tab-dea', 'Tab Panel 4')}
        ${tabPanel('panel-five', 'tab-five', 'Tab Panel 5')}
      </div>
    `,
  }),
};

// WC: skeleton
export const skeleton: Story = {
  args: {
    contained: false,
  },
  argTypes: {
    contained: {
      control: 'boolean',
      description: 'Specify whether the skeleton is for contained tabs',
    },
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs-skeleton [contained]="contained">
        <cds-ng-tab-skeleton></cds-ng-tab-skeleton>
        <cds-ng-tab-skeleton></cds-ng-tab-skeleton>
        <cds-ng-tab-skeleton></cds-ng-tab-skeleton>
        <cds-ng-tab-skeleton></cds-ng-tab-skeleton>
        <cds-ng-tab-skeleton></cds-ng-tab-skeleton>
      </cds-ng-tabs-skeleton>
    `,
  }),
};

// WC: Vertical
export const Vertical: Story = {
  args: {
    selectionMode: 'automatic',
    selectedIndex: 0,
    customHeight: '',
    size: 'xl',
  },
  argTypes: {
    selectionMode: {
      control: 'select',
      description:
        'Choose whether or not to automatically change selection on focus when left/right arrow pressed.',
      options: ['automatic', 'manual'],
    },
    selectedIndex: {
      control: 'number',
      description: 'Specify a selected index for the initially selected tab.',
    },
    customHeight: {
      control: 'text',
      description:
        'Optional height for the vertical tabs container. Accepts any valid CSS height value (e.g. "500px", "50vh"). If omitted, the container grows to fit its content.',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg', 'xl'],
      description: 'Specify the size of the vertical tabs.',
    },
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs-vertical [customHeight]="customHeight || undefined">
        <cds-ng-tabs
          slot="tabs"
          [selectionMode]="selectionMode"
          [selectedIndex]="selectedIndex"
          [size]="size"
          value="all"
          ${selectionEvents}>
          <cds-ng-tab id="tab-all" target="panel-all" value="all">Dashboard</cds-ng-tab>
          <cds-ng-tab
            id="tab-cloudFoundry"
            target="panel-cloudFoundry"
            value="cloudFoundry">
            Extra long label that will go two lines then truncate when it goes
            beyond the Tab length
          </cds-ng-tab>
          <cds-ng-tab id="tab-staging" target="panel-staging" value="staging">
            Activity
          </cds-ng-tab>
          <cds-ng-tab id="tab-dea" target="panel-dea" value="dea">Analyze</cds-ng-tab>
          <cds-ng-tab id="tab-router" target="panel-router" value="router">Investigate</cds-ng-tab>
          <cds-ng-tab id="tab-diego" target="panel-diego" value="diego">Learn</cds-ng-tab>
          <cds-ng-tab
            id="tab-loggregator"
            target="panel-loggregator"
            value="loggregator"
            [disabled]="true">Settings</cds-ng-tab>
        </cds-ng-tabs>
        <div
          slot="panel"
          id="panel-all"
          role="tabpanel"
          aria-labelledby="tab-all"
          hidden>
          Tab Panel 1
        </div>
        <div
          slot="panel"
          id="panel-cloudFoundry"
          role="tabpanel"
          aria-labelledby="tab-cloudFoundry"
          hidden>
          <cds-ng-layer [level]="1">
            <form style="margin: 2em">
              <cds-ng-stack [gap]="7">
                <cds-ng-text-input
                  type="text"
                  label="First Name"
                  id="text-input-1"></cds-ng-text-input>
                <cds-ng-text-input
                  type="text"
                  label="Middle Initial"
                  id="text-input-2"></cds-ng-text-input>
                <cds-ng-text-input
                  type="text"
                  label="Last Name"
                  id="text-input-3"></cds-ng-text-input>
                <cds-ng-radio-button-group
                  legendText="Radio button heading"
                  invalidText="Invalid selection"
                  orientation="horizontal"
                  name="radio-group"
                  value="radio-2">
                  <cds-ng-radio-button
                    value="radio-1"
                    labelText="Option 1"></cds-ng-radio-button>
                  <cds-ng-radio-button
                    value="radio-2"
                    labelText="Option 2"></cds-ng-radio-button>
                  <cds-ng-radio-button
                    value="radio-3"
                    labelText="Option 3"></cds-ng-radio-button>
                </cds-ng-radio-button-group>
                <cds-ng-checkbox id="cb-1" labelText="Checkbox one"></cds-ng-checkbox>
                <cds-ng-checkbox id="cb-2" labelText="Checkbox two"></cds-ng-checkbox>
                <cds-ng-button
                  class="${prefix}-ce-demo-devenv--tab-story-button"
                  type="submit">
                  Submit
                </cds-ng-button>
              </cds-ng-stack>
            </form>
          </cds-ng-layer>
        </div>
        <div
          slot="panel"
          id="panel-staging"
          role="tabpanel"
          aria-labelledby="tab-staging"
          hidden>
          Tab Panel 3
        </div>
        <div
          slot="panel"
          id="panel-dea"
          role="tabpanel"
          aria-labelledby="tab-dea"
          hidden>
          Tab Panel 4
        </div>
        <div
          slot="panel"
          id="panel-router"
          role="tabpanel"
          aria-labelledby="tab-router"
          hidden>
          Tab Panel 5
        </div>
        <div
          slot="panel"
          id="panel-diego"
          role="tabpanel"
          aria-labelledby="tab-diego"
          hidden>
          Tab Panel 6
        </div>
        <div
          slot="panel"
          id="panel-loggregator"
          role="tabpanel"
          aria-labelledby="tab-loggregator"
          hidden>
          Tab Panel 7
        </div>
      </cds-ng-tabs-vertical>
    `,
  }),
};

// WC: WithIcons
export const WithIcons: Story = {
  args: lineTabsSizeArgs,
  argTypes: lineTabsSizeArgType,
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tabs selectionMode="manual" value="icon-tab-1" [size]="size">
        <cds-ng-tab id="icon-tab-1" target="icon-panel-1" value="icon-tab-1">
          Dashboard ${iconToSvg(Dashboard16)}
        </cds-ng-tab>
        <cds-ng-tab id="icon-tab-2" target="icon-panel-2" value="icon-tab-2">
          Monitoring ${iconToSvg(CloudMonitoring16)}
        </cds-ng-tab>
        <cds-ng-tab id="icon-tab-3" target="icon-panel-3" value="icon-tab-3">
          Activity ${iconToSvg(Activity16)}
        </cds-ng-tab>
        <cds-ng-tab id="icon-tab-4" target="icon-panel-4" value="icon-tab-4">
          Analyze ${iconToSvg(IbmWatsonDiscovery16)}
        </cds-ng-tab>
        <cds-ng-tab
          id="icon-tab-5"
          target="icon-panel-5"
          value="icon-tab-5"
          [disabled]="true">
          Settings ${iconToSvg(Settings16)}
        </cds-ng-tab>
      </cds-ng-tabs>
      <div class="${prefix}-ce-demo-devenv--tab-panels">
        ${tabPanel('icon-panel-1', 'icon-tab-1', 'Tab Panel 1')}
        ${tabPanel('icon-panel-2', 'icon-tab-2', validationForm)}
        ${tabPanel('icon-panel-3', 'icon-tab-3', 'Tab Panel 3')}
        ${tabPanel('icon-panel-4', 'icon-tab-4', 'Tab Panel 4')}
        ${tabPanel('icon-panel-5', 'icon-tab-5', 'Tab Panel 5')}
      </div>
    `,
  }),
};
