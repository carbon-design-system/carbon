/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import View16 from '@carbon/icons/es/view/16.js';
import FolderOpen16 from '@carbon/icons/es/folder--open/16.js';
import Folders16 from '@carbon/icons/es/folders/16.js';
import ArrowRight16 from '@carbon/icons/es/arrow--right/16.js';
import Launch16 from '@carbon/icons/es/launch/16.js';
import {
  AiLabelActionButtonComponent,
  AiLabelComponent,
} from '@carbon/angular/ai-label';
import { ButtonComponent } from '@carbon/angular/button';
import { IconButtonComponent } from '@carbon/angular/icon-button';
import { LinkComponent } from '@carbon/angular/link';
import { TextInputComponent } from '@carbon/angular/text-input';
import {
  ClickableTileComponent,
  ExpandableTileComponent,
  RadioTileComponent,
  SelectableTileComponent,
  TileComponent,
  TileGroupComponent,
} from '@carbon/angular/tile';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';
import { withLayers } from '../../../../.storybook/decorators/with-layers';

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

const colorSchemeOptions = ['', 'light'];
const colorSchemeLabels = { '': 'Regular', light: 'Light' };

const tileArgs = {
  colorScheme: '',
};

const tileArgTypes: ArgTypes = {
  colorScheme: {
    control: 'select',
    options: colorSchemeOptions,
    labels: colorSchemeLabels,
  },
};

const clickableArgs = {
  colorScheme: '',
  disabled: false,
  href: 'https://www.carbondesignsystem.com/',
  linkRole: 'button',
  rel: '',
  target: '_self',
  onClick: fn(),
};

const clickableArgTypes: ArgTypes = {
  colorScheme: {
    control: 'select',
    options: colorSchemeOptions,
    labels: colorSchemeLabels,
  },
  disabled: {
    control: 'boolean',
  },
  href: {
    control: 'text',
  },
  linkRole: {
    control: 'text',
  },
  rel: {
    control: 'text',
  },
  target: {
    control: 'select',
    options: ['_self', '_blank', '_parent', '_top'],
  },
  onClick: {
    action: 'onClick',
  },
};

const selectableArgs = {
  checkmarkLabel: 'Selected',
  colorScheme: '',
  disabled: false,
  selected: false,
  onChange: fn(),
};

const selectableArgTypes: ArgTypes = {
  checkmarkLabel: {
    control: 'text',
  },
  colorScheme: {
    control: 'select',
    options: colorSchemeOptions,
    labels: colorSchemeLabels,
  },
  disabled: {
    control: 'boolean',
  },
  selected: {
    control: 'boolean',
  },
  onChange: {
    action: 'onChange',
  },
};

const radioArgs = {
  checkmarkLabel: 'Selected',
  colorScheme: '',
  disabled: false,
  name: 'options',
  selectedValue: 'option-2',
  onChange: fn(),
};

const radioArgTypes: ArgTypes = {
  checkmarkLabel: {
    control: 'text',
  },
  colorScheme: {
    control: 'select',
    options: colorSchemeOptions,
    labels: colorSchemeLabels,
  },
  disabled: {
    control: 'boolean',
  },
  name: {
    control: 'text',
  },
  selectedValue: {
    control: 'select',
    options: ['option-1', 'option-2', 'option-3'],
  },
  onChange: {
    action: 'onChange',
  },
};

const expandableArgs = {
  colorScheme: '',
  disableChange: false,
  expanded: false,
  onBeforeChange: fn(),
  onChange: fn(),
};

const expandableArgTypes: ArgTypes = {
  colorScheme: {
    control: 'select',
    options: colorSchemeOptions,
    labels: colorSchemeLabels,
  },
  disableChange: {
    control: 'boolean',
    description: 'Prevent user-initiated changes to the expanded state.',
  },
  expanded: {
    control: 'boolean',
  },
  onBeforeChange: {
    action: 'onBeforeChange',
  },
  onChange: {
    action: 'onChange',
  },
};

const withControls = (argTypes: Record<string, unknown>) => ({
  controls: {
    include: Object.keys(argTypes),
  },
});

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Tile',
  decorators: [
    moduleMetadata({
      imports: [
        AiLabelActionButtonComponent,
        AiLabelComponent,
        ButtonComponent,
        ClickableTileComponent,
        ExpandableTileComponent,
        IconButtonComponent,
        LinkComponent,
        RadioTileComponent,
        SelectableTileComponent,
        TextInputComponent,
        TileComponent,
        TileGroupComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

/** Prevents the toggle when `disableChange` is set, like the WC stories. */
const expandableHandlers = (storyArgs: Record<string, unknown>) => ({
  ...storyArgs,
  handleBeforeChanged(event: Event) {
    (storyArgs['onBeforeChange'] as (e: Event) => void)?.(event);
    if (storyArgs['disableChange']) {
      event.preventDefault();
    }
  },
});

// WC: Default
export const Default: Story = {
  args: tileArgs,
  argTypes: tileArgTypes,
  parameters: withControls(tileArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tile [colorScheme]="colorScheme">
        Default tile
        <br />
        <br />
        <cds-ng-link href="https://carbondesignsystem.com">Link</cds-ng-link>
      </cds-ng-tile>
    `,
  }),
};

// WC: DefaultWithLayer
export const DefaultWithLayer: Story = {
  args: tileArgs,
  argTypes: tileArgTypes,
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
    ...withControls(tileArgTypes),
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tile [colorScheme]="colorScheme">
        Default layer
        <br />
        <br />
        <cds-ng-link href="https://carbondesignsystem.com">Link</cds-ng-link>
      </cds-ng-tile>
    `,
  }),
};

// WC: clickable
export const clickable: Story = {
  args: clickableArgs,
  argTypes: clickableArgTypes,
  parameters: withControls(clickableArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-clickable-tile
        [colorScheme]="colorScheme"
        [disabled]="disabled"
        [href]="href"
        [linkRole]="linkRole"
        [rel]="rel"
        [target]="target"
        (click)="onClick($event)">
        Clickable tile
      </cds-ng-clickable-tile>
    `,
  }),
};

// WC: clickableWithCustomIcon
export const clickableWithCustomIcon: Story = {
  args: clickableArgs,
  argTypes: clickableArgTypes,
  parameters: withControls(clickableArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-clickable-tile
        [colorScheme]="colorScheme"
        [disabled]="disabled"
        [href]="href"
        [linkRole]="linkRole"
        [rel]="rel"
        [target]="target"
        (click)="onClick($event)">
        Clickable tile ${iconToSvg(Launch16, { slot: 'icon' })}
      </cds-ng-clickable-tile>
    `,
  }),
};

// WC: ClickableWithLayer
export const ClickableWithLayer: Story = {
  args: clickableArgs,
  argTypes: clickableArgTypes,
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
    ...withControls(clickableArgTypes),
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-clickable-tile
        [colorScheme]="colorScheme"
        [disabled]="disabled"
        [href]="href"
        [linkRole]="linkRole"
        [rel]="rel"
        [target]="target"
        (click)="onClick($event)">
        Clickable tile
      </cds-ng-clickable-tile>
    `,
  }),
};

// WC: expandable
export const expandable: Story = {
  args: expandableArgs,
  argTypes: expandableArgTypes,
  parameters: withControls(expandableArgTypes),
  render: (storyArgs) => ({
    props: expandableHandlers(storyArgs),
    // The fold content uses plain elements: the WC story's
    // `cds-tile-above-the-fold-content` tags are not registered elements.
    template: `
      <div style="width: 400px">
        <cds-ng-expandable-tile
          [colorScheme]="colorScheme"
          [expanded]="expanded"
          (expandableTileBeingtoggled)="handleBeforeChanged($event)"
          (expandableTileToggled)="onChange($event)">
          <div slot="above-the-fold-content" style="height: 200px">
            Above the fold content here
          </div>
          <div style="height: 300px">
            Below the fold content here
          </div>
        </cds-ng-expandable-tile>
      </div>
    `,
  }),
};

// WC: ExpandableWithInteractive
export const ExpandableWithInteractive: Story = {
  args: expandableArgs,
  argTypes: expandableArgTypes,
  parameters: withControls(expandableArgTypes),
  render: (storyArgs) => ({
    props: expandableHandlers(storyArgs),
    template: `
      <div style="width: 400px">
        <cds-ng-expandable-tile
          [colorScheme]="colorScheme"
          [withInteractive]="true"
          [expanded]="expanded"
          (expandableTileBeingtoggled)="handleBeforeChanged($event)"
          (expandableTileToggled)="onChange($event)">
          <div slot="above-the-fold-content" style="height: 200px; width: 200px">
            Above the fold content here
            <div style="padding-top:1rem;">
              <cds-ng-button>Example</cds-ng-button>
            </div>
          </div>
          <div style="height: 200px; width: 200px">
            Below the fold content here
            <cds-ng-text-input></cds-ng-text-input>
          </div>
        </cds-ng-expandable-tile>
      </div>
    `,
  }),
};

// WC: ExpandableWithLayer
export const ExpandableWithLayer: Story = {
  args: expandableArgs,
  argTypes: expandableArgTypes,
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
    ...withControls(expandableArgTypes),
  },
  render: (storyArgs) => ({
    props: expandableHandlers(storyArgs),
    template: `
      <cds-ng-expandable-tile
        style="width:400px"
        [colorScheme]="colorScheme"
        [expanded]="expanded"
        (expandableTileBeingtoggled)="handleBeforeChanged($event)"
        (expandableTileToggled)="onChange($event)">
        <div slot="above-the-fold-content" style="height: 100px">
          Above the fold content here
        </div>
        <div style="height: 200px">
          Below the fold content here
        </div>
      </cds-ng-expandable-tile>
    `,
  }),
};

// WC: MultiSelect
export const MultiSelect: Story = {
  args: selectableArgs,
  argTypes: selectableArgTypes,
  parameters: withControls(selectableArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tile-group>
        <cds-ng-selectable-tile
          [checkmarkLabel]="checkmarkLabel"
          [colorScheme]="colorScheme"
          [selected]="selected"
          value="option-1"
          (selectableTileChanged)="onChange($event)"
          [disabled]="disabled">
          Option 1
        </cds-ng-selectable-tile>
        <cds-ng-selectable-tile
          [checkmarkLabel]="checkmarkLabel"
          [colorScheme]="colorScheme"
          [selected]="selected"
          value="option-2"
          (selectableTileChanged)="onChange($event)"
          [disabled]="disabled">
          Option 2
        </cds-ng-selectable-tile>
        <cds-ng-selectable-tile
          [checkmarkLabel]="checkmarkLabel"
          [colorScheme]="colorScheme"
          [selected]="selected"
          value="option-3"
          (selectableTileChanged)="onChange($event)"
          [disabled]="disabled">
          Option 3
        </cds-ng-selectable-tile>
      </cds-ng-tile-group>
    `,
  }),
};

const radioTile = (value: string, label: string) => `
  <cds-ng-radio-tile
    [checkmarkLabel]="checkmarkLabel"
    [colorScheme]="colorScheme"
    [name]="name"
    value="${value}"
    [disabled]="disabled"
    [selected]="selectedValue === '${value}'"
    (radioTileSelected)="onChange($event)">
    ${label}
  </cds-ng-radio-tile>
`;

// WC: Radio
export const Radio: Story = {
  args: radioArgs,
  argTypes: radioArgTypes,
  parameters: withControls(radioArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tile-group>
        <legend slot="legend">Radio tile group</legend>
        ${radioTile('option-1', 'Option 1')}
        ${radioTile('option-2', 'Option 2')}
        ${radioTile('option-3', 'Option 3')}
      </cds-ng-tile-group>
    `,
  }),
};

// WC: RadioWithLayer
export const RadioWithLayer: Story = {
  args: radioArgs,
  argTypes: {
    ...radioArgTypes,
    selectedValue: {
      ...radioArgTypes.selectedValue,
      options: ['option-1', 'option-2'],
    },
  },
  decorators: [withLayers],
  parameters: {
    layout: 'fullscreen',
    ...withControls(radioArgTypes),
  },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-tile-group>
        <legend slot="legend">Radio tile group</legend>
        ${radioTile('option-1', 'Option 1')}
        ${radioTile('option-2', 'Option 2')}
      </cds-ng-tile-group>
    `,
  }),
};

// WC: Selectable
export const Selectable: Story = {
  args: selectableArgs,
  argTypes: selectableArgTypes,
  parameters: withControls(selectableArgTypes),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <cds-ng-selectable-tile
        [checkmarkLabel]="checkmarkLabel"
        [colorScheme]="colorScheme"
        [disabled]="disabled"
        [selected]="selected"
        (selectableTileChanged)="onChange($event)">
        Selectable
      </cds-ng-selectable-tile>
    `,
  }),
};

const tileContainer = `
  <div class="tile-container">
    <h4>Title</h4>
    <p>
      Lorem ipsum dolor sit amet consectetur. Posuere duis fermentum sit at
      consectetur turpis mauris gravida penatibus.
    </p>
    <div class="ai-data">
      <div class="data-container">
        <p>Data Quality</p>
        <h3>85%</h3>
      </div>
      <div class="data-container">
        <p>Label text</p>
        <h3>16%</h3>
      </div>
    </div>
  </div>
`;

const aiLabel = (slot = '') => `
  <cds-ng-ai-label alignment="bottom-left"${slot ? ` slot="${slot}"` : ''}>
    ${content}${actions}
  </cds-ng-ai-label>
`;

// WC: WithAILabel
export const WithAILabel: Story = {
  args: {
    hasRoundedCorners: false,
  },
  argTypes: {
    hasRoundedCorners: {
      control: 'boolean',
    },
  },
  parameters: withControls({ hasRoundedCorners: true }),
  render: (storyArgs) => ({
    props: storyArgs,
    template: `
      <div class="ai-label-tile-container">
        <cds-ng-tile [hasRoundedCorners]="hasRoundedCorners">
          ${tileContainer}
          ${aiLabel('decorator')}
        </cds-ng-tile>

        <cds-ng-clickable-tile
          href="https://example.com"
          [aiLabel]="true"
          [hasRoundedCorners]="hasRoundedCorners">
          ${iconToSvg(ArrowRight16, { slot: 'icon' })}
          ${tileContainer}
        </cds-ng-clickable-tile>

        <cds-ng-expandable-tile
          [withInteractive]="true"
          [hasRoundedCorners]="hasRoundedCorners">
          <div slot="above-the-fold-content">
            ${tileContainer}
          </div>
          <div>
            <h6>Expanded Section</h6>
            <p>
              Lorem ipsum dolor sit amet consectetur. Posuere duis fermentum sit
              at consectetur turpis mauris.
            </p>
          </div>
          ${aiLabel()}
        </cds-ng-expandable-tile>
      </div>
      <div class="ai-label-selectable-tile-container">
        <cds-ng-tile-group>
          <legend slot="legend">Selectable tile group</legend>
          <div>
            <cds-ng-selectable-tile [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 1</span>
              ${aiLabel()}
            </cds-ng-selectable-tile>

            <cds-ng-selectable-tile [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 2</span>
              ${aiLabel()}
            </cds-ng-selectable-tile>

            <cds-ng-selectable-tile [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 3</span>
              ${aiLabel()}
            </cds-ng-selectable-tile>
          </div>
        </cds-ng-tile-group>
      </div>
      <div class="ai-label-selectable-tile-container">
        <cds-ng-tile-group>
          <legend slot="legend">Radio tile group</legend>
          <div>
            <cds-ng-radio-tile
              name="options"
              [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 1</span>
              ${aiLabel()}
            </cds-ng-radio-tile>

            <cds-ng-radio-tile
              name="options"
              [selected]="true"
              [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 2</span>
              ${aiLabel()}
            </cds-ng-radio-tile>

            <cds-ng-radio-tile
              name="options"
              [hasRoundedCorners]="hasRoundedCorners">
              <span>Option 3</span>
              ${aiLabel()}
            </cds-ng-radio-tile>
          </div>
        </cds-ng-tile-group>
      </div>
    `,
  }),
};
