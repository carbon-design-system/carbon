/**
 * Copyright IBM Corp. 2022, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import Button from '../Button';
import { default as TextInput } from '../TextInput';
import { default as RadioTile } from '../RadioTile';
import {
  ClickableTile,
  ExpandableTile,
  SelectableTile,
  Tile,
  TileAboveTheFoldContent,
  TileBelowTheFoldContent,
} from '.';
import { TileGroup } from '../TileGroup';
import { Layer } from '../Layer';
import './tile-story.scss';
import '../AILabel/ailabel-story.scss';
import { View, FolderOpen, Folders } from '@carbon/icons-react';
import { AILabel, AILabelContent, AILabelActions } from '../AILabel';
import { IconButton } from '../IconButton';

import { WithLayer } from '../../../.storybook/templates/WithLayer';
import { WithFeatureFlags } from '../../../.storybook/templates/WithFeatureFlags';
import { action } from 'storybook/actions';

export default {
  title: 'Components/Tile/Feature Flag',
  component: Tile,
  subcomponents: {
    ClickableTile,
    SelectableTile,
    ExpandableTile,
    RadioTile,
    TileGroup,
    TileAboveTheFoldContent,
    TileBelowTheFoldContent,
  },
  argTypes: {
    light: {
      table: {
        disable: true,
      },
    },
  },
  decorators: [
    (Story) => (
      <WithFeatureFlags>
        <Story />
      </WithFeatureFlags>
    ),
  ],
  tags: ['!autodocs'],
};

const previewClassname = 'preview-tile';

const clickableArgs = {
  clicked: false,
  disabled: false,
  href: 'https://www.carbondesignsystem.com/',
  light: false,
  rel: '',
  title: '',
  onClick: action('onClick'),
  onKeyDown: action('onKeyDown'),
};

const clickableArgTypes = {
  clicked: {
    control: 'boolean',
  },
  disabled: {
    control: 'boolean',
  },
  href: {
    control: 'text',
  },
  light: {
    control: 'boolean',
  },
  rel: {
    control: 'text',
  },
  title: {
    control: 'text',
  },
  onClick: {
    action: 'onClick',
  },
  onKeyDown: {
    action: 'onKeyDown',
  },
};

const clickableControls = Object.keys(clickableArgTypes);

const selectableArgs = {
  disabled: false,
  light: false,
  selected: false,
  tabIndex: 0,
  title: 'Selectable tile',
  onChange: action('onChange'),
  onClick: action('onClick'),
  onKeyDown: action('onKeyDown'),
};

const selectableArgTypes = {
  disabled: {
    control: 'boolean',
  },
  light: {
    control: 'boolean',
  },
  selected: {
    control: 'boolean',
  },
  tabIndex: {
    control: 'number',
  },
  title: {
    control: 'text',
  },
  onChange: {
    action: 'onChange',
  },
  onClick: {
    action: 'onClick',
  },
  onKeyDown: {
    action: 'onKeyDown',
  },
};

const selectableControls = Object.keys(selectableArgTypes);

const radioArgs = {
  disabled: false,
  legend: 'Radio Tile Group',
  name: 'radio tile group',
  readOnly: false,
  required: false,
  valueSelected: 'radio-tile-2',
  onChange: action('onChange'),
};

const radioArgTypes = {
  disabled: {
    control: 'boolean',
  },
  legend: {
    control: 'text',
  },
  name: {
    control: 'text',
  },
  readOnly: {
    control: 'boolean',
  },
  required: {
    control: 'boolean',
  },
  valueSelected: {
    control: 'select',
    options: ['radio-tile-1', 'radio-tile-2', 'radio-tile-3'],
  },
  onChange: {
    action: 'onChange',
  },
};

const radioControls = Object.keys(radioArgTypes);

const expandableArgs = {
  expanded: false,
  light: false,
  tileCollapsedIconText: 'Interact to expand tile',
  tileCollapsedLabel: '',
  tileExpandedIconText: 'Interact to collapse tile',
  tileExpandedLabel: '',
  tileMaxHeight: 0,
  tilePadding: 0,
  onClick: action('onClick'),
  onKeyUp: action('onKeyUp'),
};

const expandableArgTypes = {
  expanded: {
    control: 'boolean',
  },
  light: {
    control: 'boolean',
  },
  tileCollapsedIconText: {
    control: 'text',
  },
  tileCollapsedLabel: {
    control: 'text',
  },
  tileExpandedIconText: {
    control: 'text',
  },
  tileExpandedLabel: {
    control: 'text',
  },
  tileMaxHeight: {
    control: 'number',
  },
  tilePadding: {
    control: 'number',
  },
  onClick: {
    action: 'onClick',
  },
  onKeyUp: {
    action: 'onKeyUp',
  },
};

const expandableControls = Object.keys(expandableArgTypes);

export const Clickable = (args) => {
  return (
    <div className={previewClassname}>
      <ClickableTile
        id="clickable-tile-1"
        href="https://www.carbondesignsystem.com/"
        {...args}>
        Clickable Tile
      </ClickableTile>
    </div>
  );
};

Clickable.args = {
  ...clickableArgs,
};

Clickable.argTypes = clickableArgTypes;

Clickable.parameters = {
  controls: {
    include: clickableControls,
  },
};

export const ClickableWithLayer = (args) => {
  return (
    <WithLayer>
      {(layer) => (
        <div className={previewClassname}>
          <ClickableTile id={`clickable-tile-${layer}`} {...args}>
            Clickable Tile
          </ClickableTile>
        </div>
      )}
    </WithLayer>
  );
};

ClickableWithLayer.args = {
  ...clickableArgs,
};

ClickableWithLayer.argTypes = clickableArgTypes;

ClickableWithLayer.parameters = {
  controls: {
    include: clickableControls,
  },
};

export const Selectable = (args) => {
  return (
    <div className={previewClassname}>
      <SelectableTile
        id="selectable-tile-1"
        name="tiles"
        value="selectable"
        {...args}>
        Selectable
      </SelectableTile>
    </div>
  );
};

Selectable.args = {
  ...selectableArgs,
};

Selectable.argTypes = selectableArgTypes;

Selectable.parameters = {
  controls: {
    include: selectableControls,
  },
};

export const MultiSelect = (args) => {
  return (
    <div
      role="group"
      aria-label="selectable tiles"
      className={previewClassname}>
      <SelectableTile id="selectable-tile-1" name="tiles" {...args}>
        Option 1
      </SelectableTile>
      <SelectableTile id="selectable-tile-2" name="tiles" {...args}>
        Option 2
      </SelectableTile>
      <SelectableTile id="selectable-tile-3" name="tiles" {...args}>
        Option 3
      </SelectableTile>
    </div>
  );
};

MultiSelect.args = {
  ...selectableArgs,
};

MultiSelect.argTypes = selectableArgTypes;

MultiSelect.parameters = {
  controls: {
    include: selectableControls,
  },
};

export const Radio = (args) => {
  return (
    <div className={previewClassname}>
      <TileGroup {...args}>
        <RadioTile
          id="radio-tile-1"
          value="radio-tile-1"
          style={{ marginBottom: '.5rem' }}>
          Option 1
        </RadioTile>
        <RadioTile
          id="radio-tile-2"
          value="radio-tile-2"
          style={{ marginBottom: '.5rem' }}>
          Option 2
        </RadioTile>
        <RadioTile id="radio-tile-3" value="radio-tile-3" disabled>
          Option 3
        </RadioTile>
      </TileGroup>
    </div>
  );
};

Radio.args = {
  ...radioArgs,
};

Radio.argTypes = radioArgTypes;

Radio.parameters = {
  controls: {
    include: radioControls,
  },
};

export const RadioWithLayer = (args) => {
  return (
    <WithLayer>
      {(layer) => (
        <div className={previewClassname}>
          <TileGroup {...args}>
            <RadioTile
              id={`radio-tile-${layer}-1`}
              value="radio-tile-1"
              style={{ marginBottom: '.5rem' }}>
              Option 1
            </RadioTile>
            <RadioTile id={`radio-tile-${layer}-2`} value="radio-tile-2">
              Option 2
            </RadioTile>
          </TileGroup>
        </div>
      )}
    </WithLayer>
  );
};

RadioWithLayer.args = {
  ...radioArgs,
};

RadioWithLayer.argTypes = {
  ...radioArgTypes,
  valueSelected: {
    ...radioArgTypes.valueSelected,
    options: ['radio-tile-1', 'radio-tile-2'],
  },
};

RadioWithLayer.parameters = {
  controls: {
    include: radioControls,
  },
};

export const Expandable = (args) => (
  <div style={{ width: '400px' }} className={previewClassname}>
    <ExpandableTile id="expandable-tile-1" {...args}>
      <TileAboveTheFoldContent>
        <div style={{ height: '200px' }}>Above the fold content here</div>
      </TileAboveTheFoldContent>
      <TileBelowTheFoldContent>
        <div style={{ height: '400px' }}>Below the fold content here</div>
      </TileBelowTheFoldContent>
    </ExpandableTile>
  </div>
);

Expandable.args = {
  ...expandableArgs,
};

Expandable.argTypes = expandableArgTypes;

Expandable.parameters = {
  controls: {
    include: expandableControls,
  },
};

export const ExpandableWithInteractive = (args) => (
  <div style={{ width: '400px' }} className={previewClassname}>
    <ExpandableTile id="expandable-tile-1" {...args}>
      <TileAboveTheFoldContent>
        <div style={{ height: '200px', width: '200px' }}>
          Above the fold content here
          <div style={{ paddingTop: '1rem' }}>
            <Button>Example</Button>
          </div>
        </div>
      </TileAboveTheFoldContent>
      <TileBelowTheFoldContent>
        <div style={{ height: '200px', width: '200px' }}>
          Below the fold content here
          <TextInput id="test2" invalidText="A valid value is required" />
        </div>
      </TileBelowTheFoldContent>
    </ExpandableTile>
  </div>
);

ExpandableWithInteractive.args = {
  ...expandableArgs,
};

ExpandableWithInteractive.argTypes = expandableArgTypes;

ExpandableWithInteractive.parameters = {
  controls: {
    include: expandableControls,
  },
};

export const ExpandableWithLayer = (args) => {
  return (
    <WithLayer>
      {(layer) => (
        <div style={{ width: '400px' }} className={previewClassname}>
          <ExpandableTile id={`expandable-tile-${layer}`} {...args}>
            <TileAboveTheFoldContent>
              <div style={{ height: '100px', width: '200px' }}>
                Above the fold content here
              </div>
            </TileAboveTheFoldContent>
            <TileBelowTheFoldContent>
              <div style={{ height: '200px', width: '200px' }}>
                Below the fold content here
                <Layer>
                  <TextInput
                    id={`expandable-tile-${layer}-input`}
                    invalidText="A valid value is required"
                  />
                </Layer>
              </div>
            </TileBelowTheFoldContent>
          </ExpandableTile>
        </div>
      )}
    </WithLayer>
  );
};

ExpandableWithLayer.args = {
  ...expandableArgs,
};

ExpandableWithLayer.argTypes = expandableArgTypes;

ExpandableWithLayer.parameters = {
  controls: {
    include: expandableControls,
  },
};

const aiLabel = (
  <AILabel className="ai-label-container">
    <AILabelContent>
      <div>
        <p className="secondary">AI Explained</p>
        <h2 className="ai-label-heading">84%</h2>
        <p className="secondary bold">Confidence score</p>
        <p className="secondary">
          Lorem ipsum dolor sit amet, di os consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut fsil labore et dolore magna aliqua.
        </p>
        <hr />
        <p className="secondary">Model type</p>
        <p className="bold">Foundation model</p>
      </div>
      <AILabelActions>
        <IconButton kind="ghost" label="View">
          <View />
        </IconButton>
        <IconButton kind="ghost" label="Open Folder">
          <FolderOpen />
        </IconButton>
        <IconButton kind="ghost" label="Folders">
          <Folders />
        </IconButton>
        <Button>View details</Button>
      </AILabelActions>
    </AILabelContent>
  </AILabel>
);

export const _WithAILabel = {
  args: {
    hasRoundedCorners: false,
  },
  argTypes: {
    hasRoundedCorners: {
      control: 'boolean',
    },
  },
  parameters: {
    controls: {
      include: ['hasRoundedCorners'],
    },
  },
  render: (args) => (
    <div className="ai-label-selectable-tile-container ai-label-preview-radio-tile-container">
      <TileGroup
        defaultSelected="default-selected"
        legend="Radio Tile Group - Feature Flags enabled"
        name="radio tile group two"
        {...args}>
        <RadioTile
          className="ai-label-radio-tile"
          id="radio-tile-4"
          value="standard"
          decorator={aiLabel}
          {...args}>
          Option 1
        </RadioTile>
        <RadioTile
          className="ai-label-radio-tile"
          id="radio-tile-5"
          value="default-selected"
          decorator={aiLabel}
          {...args}>
          Option 2
        </RadioTile>
        <RadioTile
          className="ai-label-radio-tile"
          id="radio-tile-6"
          value="selected"
          decorator={aiLabel}
          {...args}>
          Option 3
        </RadioTile>
      </TileGroup>
    </div>
  ),
};
