/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
  type Decorator,
} from '@storybook/angular';
import { fn } from 'storybook/test';
import Checkbox16 from '@carbon/icons/es/checkbox/16.js';
import Settings16 from '@carbon/icons/es/settings/16.js';
import {
  CheckboxComponent,
  CheckboxGroupComponent,
} from '@carbon/angular/checkbox';
import { FormItemComponent } from '@carbon/angular/form';
import {
  PopoverComponent,
  PopoverContentComponent,
} from '@carbon/angular/popover';
import {
  RadioButtonComponent,
  RadioButtonGroupComponent,
} from '@carbon/angular/radio-button';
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

const alignments = [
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

const autoAlignStoryContainerStyle =
  'display: grid; place-items: center; width: 200vw; min-width: 1200px; height: 200vh; min-height: 1200px;';

const alignmentAxisOffsetArgType: ArgTypes[string] = {
  control: 'number',
  description:
    'Provide an offset value for the alignment axis when auto-align is enabled',
};

const sharedArgTypes: ArgTypes = {
  align: {
    control: 'select',
    options: alignments,
    description: `Specify how the popover should align with the trigger element`,
  },
  alignmentAxisOffset: {
    ...alignmentAxisOffsetArgType,
    if: { arg: 'autoAlign' },
  },
  autoAlign: {
    control: 'boolean',
    description:
      'Will auto-align the popover on first render if it is not visible. This prop is currently experimental and is subject to future changes',
  },
  caret: {
    control: 'boolean',
    description: `Specify whether a caret should be rendered`,
  },
  border: {
    control: 'boolean',
    description: 'Specify whether a border should be rendered on the popover',
  },
  dropShadow: {
    control: 'boolean',
    description:
      'Specify whether a drop shadow should be rendered on the popover',
  },
  highContrast: {
    control: 'boolean',
    description: 'Render the component using the high-contrast variant',
  },
  backgroundToken: {
    control: 'select',
    options: ['layer', 'background'],
    description: 'Specify the background token to use. Default is "layer".',
  },
  open: {
    control: 'boolean',
    description: 'Specify whether the component is currently open or closed',
  },
  onBeforeClose: {
    action: 'cds-popover-beingclosed',
  },
  onClose: {
    action: 'cds-popover-closed',
  },
};

const sharedAutoAlignArgTypes: ArgTypes = {
  align: sharedArgTypes.align,
  alignmentAxisOffset: alignmentAxisOffsetArgType,
  caret: sharedArgTypes.caret,
  border: sharedArgTypes.border,
  highContrast: sharedArgTypes.highContrast,
  dropShadow: sharedArgTypes.dropShadow,
  backgroundToken: sharedArgTypes.backgroundToken,
  open: sharedArgTypes.open,
  onBeforeClose: sharedArgTypes.onBeforeClose,
  onClose: sharedArgTypes.onClose,
};

const sharedTabTipArgTypes: ArgTypes = {
  backgroundToken: sharedArgTypes.backgroundToken,
  border: sharedArgTypes.border,
  dropShadow: sharedArgTypes.dropShadow,
  open: sharedArgTypes.open,
  onBeforeClose: sharedArgTypes.onBeforeClose,
  onClose: sharedArgTypes.onClose,
};

const tabTipAutoAlignArgTypes: ArgTypes = {
  align: sharedAutoAlignArgTypes.align,
  alignmentAxisOffset: sharedAutoAlignArgTypes.alignmentAxisOffset,
  backgroundToken: sharedAutoAlignArgTypes.backgroundToken,
  border: sharedAutoAlignArgTypes.border,
  dropShadow: sharedAutoAlignArgTypes.dropShadow,
  highContrast: sharedAutoAlignArgTypes.highContrast,
  onBeforeClose: sharedAutoAlignArgTypes.onBeforeClose,
  onClose: sharedAutoAlignArgTypes.onClose,
  open: sharedAutoAlignArgTypes.open,
};

const centered: Decorator = (story) => {
  const result = story();
  return {
    ...result,
    template: `<div class="sb-mt-10 sb-flex sb-justify-center">${result.template}</div>`,
  };
};

/** Methods shared by every popover story. */
const popoverHandlers = (storyArgs: Record<string, unknown>) => ({
  ...storyArgs,
  togglePopover(event: Event) {
    const trigger = event.currentTarget as HTMLElement;
    const popover = trigger.closest('cds-ng-popover');

    if (popover) {
      popover.toggleAttribute('open');
      trigger.setAttribute(
        'aria-expanded',
        String(popover.hasAttribute('open'))
      );
    }
  },
  handleBeforeClose(event: Event) {
    (storyArgs['onBeforeClose'] as (e: Event) => void)?.(event);
  },
  handleClose(event: Event) {
    const popover = (event.target as HTMLElement).closest('cds-ng-popover');
    const trigger = popover?.querySelector<HTMLElement>(':scope > button');

    trigger?.setAttribute('aria-expanded', 'false');
    (storyArgs['onClose'] as (e: Event) => void)?.(event);
  },
});

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Popover',
  args: { onBeforeClose: fn(), onClose: fn() },
  decorators: [
    moduleMetadata({
      imports: [
        CheckboxComponent,
        CheckboxGroupComponent,
        FormItemComponent,
        PopoverComponent,
        PopoverContentComponent,
        RadioButtonComponent,
        RadioButtonGroupComponent,
        ScrollIntoCenterDirective,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

const popoverBody = (title: string) => `
  <cds-ng-popover-content>
    <div class="sb-p-3">
      <p class="popover-title">${title}</p>
      <p class="popover-details">
        Scroll the container up, down, left or right to observe how the
        popover will automatically change its position in attempt to stay
        within the viewport. This works on initial render in addition to on
        scroll.
      </p>
    </div>
  </cds-ng-popover-content>
`;

// WC: Default
export const Default: Story = {
  argTypes: sharedArgTypes,
  args: {
    caret: true,
    border: false,
    highContrast: false,
    align: 'bottom',
    alignmentAxisOffset: 0,
    backgroundToken: 'layer',
    dropShadow: true,
    open: true,
  },
  decorators: [centered],
  render: (storyArgs) => ({
    props: popoverHandlers(storyArgs),
    template: `
      <cds-ng-popover
        [open]="open"
        [alignmentAxisOffset]="alignmentAxisOffset"
        [caret]="caret"
        [border]="border"
        [highContrast]="highContrast"
        [autoalign]="autoAlign"
        [align]="align"
        [dropShadow]="dropShadow"
        [backgroundToken]="backgroundToken"
        (popoverBeingclosed)="handleBeforeClose($event)"
        (popoverClosed)="handleClose($event)">
        <button
          class="playground-trigger"
          aria-label="Checkbox"
          type="button"
          [attr.aria-expanded]="open"
          (click)="togglePopover($event)">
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

// WC: ExperimentalAutoAlign
export const ExperimentalAutoAlign: Story = {
  argTypes: sharedAutoAlignArgTypes,
  args: {
    caret: true,
    highContrast: false,
    dropShadow: true,
    open: true,
    border: false,
    align: 'top',
    alignmentAxisOffset: 0,
    backgroundToken: 'layer',
  },
  decorators: [centered],
  render: (storyArgs) => ({
    props: popoverHandlers(storyArgs),
    template: `
      <div style="${autoAlignStoryContainerStyle}">
        <cds-ng-popover
          sbScrollIntoCenter
          [open]="open"
          [align]="align"
          [alignmentAxisOffset]="alignmentAxisOffset"
          [caret]="caret"
          [highContrast]="highContrast"
          [autoalign]="true"
          [dropShadow]="dropShadow"
          [border]="border"
          [backgroundToken]="backgroundToken"
          (popoverBeingclosed)="handleBeforeClose($event)"
          (popoverClosed)="handleClose($event)">
          <button
            class="playground-trigger"
            aria-label="Checkbox"
            type="button"
            [attr.aria-expanded]="open"
            (click)="togglePopover($event)">
            ${iconToSvg(Checkbox16)}
          </button>
          ${popoverBody('This popover uses autoAlign')}
        </cds-ng-popover>
      </div>
    `,
  }),
};

// WC: ExperimentalAutoAlignWithBoundary
export const ExperimentalAutoAlignWithBoundary: Story = {
  argTypes: sharedAutoAlignArgTypes,
  args: {
    caret: true,
    highContrast: false,
    dropShadow: true,
    open: true,
    border: false,
    align: 'top',
    alignmentAxisOffset: 0,
    backgroundToken: 'layer',
  },
  decorators: [centered],
  render: (storyArgs) => ({
    props: popoverHandlers(storyArgs),
    template: `
      <div
        id="boundary"
        style="
         display:grid;place-items:center;overflow:auto;
         width:800px;height:500px;border:1px dashed black;margin:0 auto;">
        <div style="width:2100px;height:1px;"></div>
        <div style="place-items:center;height:32px;width:32px;">
          <cds-ng-popover
            sbScrollIntoCenter
            [open]="open"
            [align]="align"
            [alignmentAxisOffset]="alignmentAxisOffset"
            [caret]="caret"
            [highContrast]="highContrast"
            autoAlignBoundary="#boundary"
            [autoalign]="true"
            [dropShadow]="dropShadow"
            [border]="border"
            [backgroundToken]="backgroundToken"
            (popoverBeingclosed)="handleBeforeClose($event)"
            (popoverClosed)="handleClose($event)">
            <button
              class="playground-trigger"
              aria-label="Checkbox"
              type="button"
              [attr.aria-expanded]="open"
              (click)="togglePopover($event)">
              ${iconToSvg(Checkbox16)}
            </button>
            ${popoverBody('This popover uses autoAlign')}
          </cds-ng-popover>
          <div style="height:1000px;width:1px;"></div>
        </div>
      </div>
    `,
  }),
};

const tabTipContent = (
  radioLegend: string,
  checkboxLegend: string,
  suffix: string,
  firstCheckboxId: number
) => `
  <cds-ng-popover-content>
    <div class="sb-p-3">
      <cds-ng-form-item>
        <cds-ng-radio-button-group
          legendText="${radioLegend}"
          name="radio-button-group-${suffix}"
          value="small"
          orientation="vertical"
          style="align-items: flex-start; flex-direction: column">
          <cds-ng-radio-button
            labelText="Small"
            value="small"
            id="radio-small${suffix === '1' ? '' : '-2'}"></cds-ng-radio-button>
          <cds-ng-radio-button
            labelText="Large"
            value="large"
            id="radio-large${suffix === '1' ? '' : '-2'}"></cds-ng-radio-button>
        </cds-ng-radio-button-group>
      </cds-ng-form-item>
      <hr />
      <cds-ng-checkbox-group legendText="${checkboxLegend}">
        <cds-ng-checkbox
          [checked]="true"
          labelText="Name"
          id="checkbox-label-${firstCheckboxId}"></cds-ng-checkbox>
        <cds-ng-checkbox
          [checked]="true"
          labelText="Type"
          id="checkbox-label-${firstCheckboxId + 1}"></cds-ng-checkbox>
        <cds-ng-checkbox
          [checked]="true"
          labelText="Location"
          id="checkbox-label-${firstCheckboxId + 2}"></cds-ng-checkbox>
      </cds-ng-checkbox-group>
    </div>
  </cds-ng-popover-content>
`;

// WC: TabTip
export const TabTip: Story = {
  argTypes: sharedTabTipArgTypes,
  args: {
    backgroundToken: 'layer',
    border: false,
    dropShadow: true,
    open: true,
  },
  render: (storyArgs) => ({
    props: popoverHandlers(storyArgs),
    template: `
      <div class="popover-tabtip-story" style="display: flex">
        <cds-ng-popover
          [backgroundToken]="backgroundToken"
          [border]="border"
          [dropShadow]="dropShadow"
          [open]="open"
          [tabTip]="true"
          align="bottom-left"
          id="popover-one"
          (popoverBeingclosed)="handleBeforeClose($event)"
          (popoverClosed)="handleClose($event)">
          <button
            aria-label="Settings"
            type="button"
            [attr.aria-expanded]="open"
            (click)="togglePopover($event)">
            ${iconToSvg(Settings16)}
          </button>
          ${tabTipContent('Row height 1', 'Edit columns', '1', 1)}
        </cds-ng-popover>
        <cds-ng-popover
          [backgroundToken]="backgroundToken"
          [border]="border"
          [dropShadow]="dropShadow"
          [tabTip]="true"
          id="popover-two"
          align="bottom-right"
          (popoverBeingclosed)="handleBeforeClose($event)"
          (popoverClosed)="handleClose($event)">
          <button
            aria-label="Settings"
            type="button"
            aria-expanded="false"
            (click)="togglePopover($event)">
            ${iconToSvg(Settings16)}
          </button>
          ${tabTipContent('Row height 2', 'Testing', '2', 4)}
        </cds-ng-popover>
      </div>
    `,
  }),
};

// WC: TabTipExperimentalAutoAlign
export const TabTipExperimentalAutoAlign: Story = {
  argTypes: tabTipAutoAlignArgTypes,
  args: {
    align: 'bottom-end',
    alignmentAxisOffset: 0,
    backgroundToken: 'layer',
    border: false,
    highContrast: false,
    dropShadow: true,
    open: true,
  },
  decorators: [centered],
  render: (storyArgs) => ({
    props: popoverHandlers(storyArgs),
    template: `
      <div style="${autoAlignStoryContainerStyle}">
        <cds-ng-popover
          sbScrollIntoCenter
          [open]="open"
          [align]="align"
          [alignmentAxisOffset]="alignmentAxisOffset"
          [backgroundToken]="backgroundToken"
          [border]="border"
          [highContrast]="highContrast"
          [autoalign]="true"
          [tabTip]="true"
          [dropShadow]="dropShadow"
          (popoverBeingclosed)="handleBeforeClose($event)"
          (popoverClosed)="handleClose($event)">
          <button
            class="playground-trigger"
            aria-label="Checkbox"
            type="button"
            [attr.aria-expanded]="open"
            (click)="togglePopover($event)">
            ${iconToSvg(Checkbox16)}
          </button>
          ${popoverBody('This popover uses autoAlign with tabTip')}
        </cds-ng-popover>
      </div>
    `,
  }),
};
