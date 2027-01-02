/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import Checkbox16 from '@carbon/icons/es/checkbox/16.js';
import FolderOpen16 from '@carbon/icons/es/folder--open/16.js';
import Folders16 from '@carbon/icons/es/folders/16.js';
import Information16 from '@carbon/icons/es/information/16.js';
import View16 from '@carbon/icons/es/view/16.js';
import {
  AiLabelActionButtonComponent,
  AiLabelComponent,
} from '@carbon/angular/ai-label';
import { ButtonComponent } from '@carbon/angular/button';
import { IconButtonComponent } from '@carbon/angular/icon-button';
import { LinkComponent } from '@carbon/angular/link';
import {
  PopoverComponent,
  PopoverContentComponent,
} from '@carbon/angular/popover';
import { ToggletipComponent } from '@carbon/angular/toggle-tip';
import {
  TooltipComponent,
  TooltipContentComponent,
} from '@carbon/angular/tooltip';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const popoverAlignments = [
  'top',
  'top-start',
  'top-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-end',
  'left-start',
  'right',
  'right-end',
  'right-start',
];

const sizes = {
  'Mini size (mini)': 'mini',
  '2XS size (2xs)': '2xs',
  'XS size (xs)': 'xs',
  'Small size (sm)': 'sm',
  'Medium size (md)': 'md',
  'Large size (lg)': 'lg',
  'XL size (xl)': 'xl',
};

const content = `
  <div slot="body-text">
    <p class="secondary">AI Explained</p>
    <h2 class="ai-label-heading">84%</h2>
    <p class="secondary bold">Confidence score</p>
    <p class="secondary">
      Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed do
      eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.
    </p>
    <hr />
    <p class="secondary">Model type</p>
    <p class="bold">Foundation model</p>
  </div>
`;

const actions = `
  <cds-ng-icon-button kind="ghost" slot="actions" size="lg">
    ${iconToSvg(View16, { slot: 'icon' })}
    <span slot="tooltip-content"> View </span>
  </cds-ng-icon-button>
  <cds-ng-icon-button kind="ghost" slot="actions" size="lg">
    ${iconToSvg(FolderOpen16, { slot: 'icon' })}
    <span slot="tooltip-content"> Open folder</span>
  </cds-ng-icon-button>
  <cds-ng-icon-button kind="ghost" slot="actions" size="lg">
    ${iconToSvg(Folders16, { slot: 'icon' })}
    <span slot="tooltip-content"> Folders </span>
  </cds-ng-icon-button>
  <cds-ng-ai-label-action-button>View details</cds-ng-ai-label-action-button>
`;

const meta: Meta<Record<string, unknown>> = {
  title: 'Preview/Auto Align',
  decorators: [
    moduleMetadata({
      imports: [
        AiLabelActionButtonComponent,
        AiLabelComponent,
        ButtonComponent,
        IconButtonComponent,
        LinkComponent,
        PopoverComponent,
        PopoverContentComponent,
        ToggletipComponent,
        TooltipComponent,
        TooltipContentComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Popover
export const Popover: Story = {
  args: {
    caret: true,
    highContrast: false,
    align: 'bottom',
    dropShadow: true,
  },
  argTypes: {
    caret: {
      control: 'boolean',
      description: 'Caret (caret)',
    },
    highContrast: {
      control: 'boolean',
      description: 'High contrast (highContrast)',
    },
    align: {
      control: 'select',
      description: 'Align (align)',
      options: popoverAlignments,
    },
    dropShadow: {
      control: 'boolean',
      description: 'Drop shadow (dropShadow)',
    },
  },
  render: (args) => ({
    props: {
      ...args,
      handleClick(event: Event) {
        const popover = (event.currentTarget as HTMLElement).closest(
          'cds-ng-popover'
        );
        const open = popover?.hasAttribute('open');
        if (open) {
          popover?.removeAttribute('open');
        } else {
          popover?.setAttribute('open', '');
        }
      },
    },
    template: `
      <cds-ng-popover
        [autoalign]="true"
        id="popover-one"
        [open]="true"
        [caret]="caret"
        [highContrast]="highContrast"
        [align]="align"
        [dropShadow]="dropShadow">
        <button
          class="playground-trigger"
          aria-label="Settings"
          type="button"
          (click)="handleClick($event)">
          ${iconToSvg(Checkbox16)}
        </button>
        <cds-ng-popover-content>
          <div class="sb-p-3">
            <p class="popover-title">Available storage</p>
            <p class="popover-details">
              This server has 150 GB of block storage remaining.
            </p>
          </div>
        </cds-ng-popover-content>
      </cds-ng-popover>
    `,
  }),
};

// WC: Toggletip
export const Toggletip: Story = {
  args: {
    alignment: 'bottom',
    bodyText: `Lorem ipsum dolor sit amet, di os consectetur adipiscing elit,
    sed do eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.`,
  },
  argTypes: {
    alignment: {
      control: 'select',
      description: 'Toggletip alignment to trigger button (alignment)',
      options: popoverAlignments,
    },
    bodyText: {
      control: 'text',
      description: 'Toggletip content (bodyText)',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-toggletip [autoalign]="true" [alignment]="alignment">
        Toggletip label

        <p slot="body-text">{{ bodyText }}</p>
        <cds-ng-link slot="actions">Test</cds-ng-link>
        <cds-ng-button slot="actions">Button</cds-ng-button>
      </cds-ng-toggletip>
    `,
  }),
};

// WC: Tooltip
export const Tooltip: Story = {
  args: {
    alignment: 'top',
    defaultOpen: false,
    label: 'Custom label',
    enterDelay: 100,
    leaveDelay: 300,
    closeOnActivation: false,
  },
  argTypes: {
    alignment: {
      control: 'select',
      description: 'Tooltip alignment to trigger button (alignment)',
      options: popoverAlignments,
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Default open (defaultOpen)',
    },
    label: {
      control: 'text',
      description: 'Label (label)',
    },
    enterDelay: {
      control: 'number',
      description: 'Enter delay in ms',
    },
    leaveDelay: {
      control: 'number',
      description: 'Leave delay in ms',
    },
    closeOnActivation: {
      control: 'boolean',
      description: 'Close on activation (closeOnActivation)',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-tooltip
        [autoalign]="true"
        [defaultOpen]="defaultOpen"
        [align]="alignment"
        [enterDelayMs]="enterDelay"
        [leaveDelayMs]="leaveDelay"
        [closeOnActivation]="closeOnActivation">
        <button
          style="display: flex; align-items: center; justify-content: center; block-size: 1rem; inline-size: 1rem; padding: 0; border: 0; background: none; cursor: pointer;"
          role="button"
          aria-labelledby="content">
          ${iconToSvg(Information16, { style: 'fill: var(--cds-background-inverse, #161616)' })}
        </button>
        <cds-ng-tooltip-content id="content">{{ label }}</cds-ng-tooltip-content>
      </cds-ng-tooltip>
    `,
  }),
};

// WC: AILabel
export const AILabel: Story = {
  args: {
    alignment: 'bottom',
    size: 'xs',
    kind: 'default',
    aiTextLabel: '',
    revertActive: false,
  },
  argTypes: {
    alignment: {
      control: 'select',
      description: 'AI Label alignment to trigger button (alignment)',
      options: popoverAlignments,
    },
    size: {
      control: 'select',
      description: 'AI Label size (size)',
      options: Object.values(sizes),
      labels: Object.fromEntries(
        Object.entries(sizes).map(([label, value]) => [value, label])
      ),
    },
    kind: {
      control: 'select',
      description: 'Kind (kind)',
      options: ['default', 'inline'],
    },
    aiTextLabel: {
      control: 'text',
      description: 'Ai text label',
    },
    revertActive: {
      control: 'boolean',
      description: 'Revert active',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="ai-label-container">
        <cds-ng-ai-label
          [autoalign]="true"
          [alignment]="alignment"
          [size]="size"
          [kind]="kind"
          [aiTextLabel]="aiTextLabel"
          [revertActive]="revertActive">
          ${content} ${actions}
        </cds-ng-ai-label>
      </div>
    `,
  }),
};
