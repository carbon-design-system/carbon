/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import OverflowMenuVertical16 from '@carbon/icons/es/overflow-menu--vertical/16.js';
import { ButtonComponent } from '@carbon/angular/button';
import {
  TooltipComponent,
  TooltipContentComponent,
} from '@carbon/angular/tooltip';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

/**
 * Scrolls the host into the center of the scroll container once rendered.
 * Angular counterpart of the `ref(scrollIntoCenter)` directive in the
 * web-components story.
 */
@Directive({ selector: '[sbScrollIntoCenter]', standalone: true })
class ScrollIntoCenterDirective implements AfterViewInit {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  ngAfterViewInit() {
    requestAnimationFrame(() =>
      this.el.nativeElement.scrollIntoView({
        block: 'center',
        inline: 'center',
      })
    );
  }
}

const autoAlignStoryContainerStyle =
  'display: grid; place-items: center; width: 200vw; min-width: 1200px; height: 200vh; min-height: 1200px;';

const triggerStyle =
  'display: flex; align-items: center; justify-content: center; block-size: 1rem; inline-size: 1rem; padding: 0; border: 0; background: none; cursor: pointer;';

const defaultArgs = {
  align: 'top',
  closeOnActivation: false,
  defaultOpen: false,
  dropShadow: false,
  enterDelayMs: 100,
  label: 'Options',
  leaveDelayMs: 300,
};

const controls: ArgTypes = {
  align: {
    control: 'select',
    description: 'Specify how the trigger should align with the tooltip',
    options: [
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
    ],
  },
  closeOnActivation: {
    control: 'boolean',
    description:
      'Controls whether the tooltip closes on a click or when Enter, Space, or Escape is pressed.',
  },
  defaultOpen: {
    control: 'boolean',
    description:
      'Specify whether the tooltip should be open when it first renders',
  },
  dropShadow: {
    control: 'boolean',
    description: 'Specify whether a drop shadow should be rendered',
  },
  enterDelayMs: {
    control: 'number',
    description:
      'Specify the duration in milliseconds to delay before displaying the tooltip',
  },
  label: {
    control: 'text',
    description: 'Provide the label to be rendered inside of the Tooltip.',
  },
  leaveDelayMs: {
    control: 'number',
    description:
      'Specify the duration in milliseconds to delay before hiding the tooltip',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Tooltip',
  decorators: [
    moduleMetadata({
      imports: [
        ButtonComponent,
        ScrollIntoCenterDirective,
        TooltipComponent,
        TooltipContentComponent,
      ],
    }),
    (story) => {
      const result = story();
      return {
        ...result,
        template: `
          <div style="display: flex; align-items: center; justify-content: center; margin: auto; min-block-size: 250px;">
            ${result.template}
          </div>
        `,
      };
    },
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes: controls,
  args: defaultArgs,
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-tooltip
        [defaultOpen]="defaultOpen"
        [align]="align"
        [dropShadow]="dropShadow"
        [enterDelayMs]="enterDelayMs"
        [leaveDelayMs]="leaveDelayMs"
        [closeOnActivation]="closeOnActivation">
        <button
          style="${triggerStyle}"
          role="button"
          aria-labelledby="content">
          ${iconToSvg(OverflowMenuVertical16, { style: 'fill: var(--cds-background-inverse, #161616)' })}
        </button>
        <cds-ng-tooltip-content id="content">{{ label }}</cds-ng-tooltip-content>
      </cds-ng-tooltip>
    `,
  }),
};

// WC: Alignment
export const Alignment: Story = {
  argTypes: controls,
  args: {
    ...defaultArgs,
    align: 'bottom-start',
    label: 'Tooltip alignment',
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-tooltip
        [defaultOpen]="defaultOpen"
        [align]="align"
        [dropShadow]="dropShadow"
        [enterDelayMs]="enterDelayMs"
        [leaveDelayMs]="leaveDelayMs"
        [closeOnActivation]="closeOnActivation">
        <cds-ng-button role="button" aria-labelledby="content">
          This button has a tooltip
        </cds-ng-button>
        <cds-ng-tooltip-content id="content">{{ label }}</cds-ng-tooltip-content>
      </cds-ng-tooltip>
    `,
  }),
};

// WC: Duration
export const Duration: Story = {
  argTypes: controls,
  args: {
    ...defaultArgs,
    enterDelayMs: 0,
    leaveDelayMs: 300,
    label: 'Label one',
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-tooltip
        [defaultOpen]="defaultOpen"
        [align]="align"
        [dropShadow]="dropShadow"
        [enterDelayMs]="enterDelayMs"
        [leaveDelayMs]="leaveDelayMs"
        [closeOnActivation]="closeOnActivation">
        <cds-ng-button role="button" aria-labelledby="content">
          This button has a tooltip
        </cds-ng-button>
        <cds-ng-tooltip-content id="content">{{ label }}</cds-ng-tooltip-content>
      </cds-ng-tooltip>
    `,
  }),
};

// WC: ExperimentalAutoAlign
export const ExperimentalAutoAlign: Story = {
  argTypes: controls,
  parameters: {
    controls: {
      exclude: ['align'],
    },
  },
  args: {
    ...defaultArgs,
    label:
      'Scroll the container up, down, left or right to observe how the tooltip will automatically change its position in attempt to stay within the viewport. This works on initial render in addition to on scroll.',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="${autoAlignStoryContainerStyle}">
        <cds-ng-tooltip
          sbScrollIntoCenter
          [defaultOpen]="defaultOpen"
          [dropShadow]="dropShadow"
          [autoalign]="true"
          [enterDelayMs]="enterDelayMs"
          [leaveDelayMs]="leaveDelayMs"
          [closeOnActivation]="closeOnActivation">
          <cds-ng-button role="button" aria-labelledby="content">
            This button has a tooltip
          </cds-ng-button>
          <cds-ng-tooltip-content id="content">{{ label }}</cds-ng-tooltip-content>
        </cds-ng-tooltip>
      </div>
    `,
  }),
};
