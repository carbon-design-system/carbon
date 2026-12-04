/**
 * Copyright IBM Corp. 2016, 2023, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { OverflowMenu } from './';
import { MenuItem, MenuItemDivider } from '../Menu';
import { Filter } from '@carbon/icons-react';
import mdx from './OverflowMenu.mdx';

const args = {
  flipped: document?.dir === 'rtl',
  focusTrap: false,
  iconDescription: 'Options',
  open: false,
  size: 'md',
};

const argTypes = {
  align: {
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
    control: { type: 'select' },
    description:
      'Specify how the tooltip on the trigger button should be aligned',
  },
  autoAlign: {
    control: { type: 'boolean' },
    description:
      'Will attempt to automatically align the tooltip on the trigger button to avoid collisions with the viewport',
  },
  defaultOpen: {
    control: { type: 'boolean' },
    description:
      'Specify whether the tooltip should be open when it first renders',
  },
  disabled: {
    control: { type: 'boolean' },
    description: 'Specify whether the trigger button should be disabled',
  },
  enterDelayMs: {
    control: { type: 'number' },
    description:
      'Specify the duration in milliseconds to delay before displaying the tooltip',
  },
  flipped: {
    control: { type: 'boolean' },
  },
  focusTrap: {
    control: { type: 'boolean' },
  },
  iconDescription: {
    control: { type: 'text' },
  },
  leaveDelayMs: {
    control: { type: 'number' },
    description:
      'Specify the duration in milliseconds to delay before hiding the tooltip',
  },
  open: {
    control: { type: 'boolean' },
  },
  size: {
    options: ['xs', 'sm', 'md', 'lg'],
    control: { type: 'select' },
  },
};

export default {
  title: 'Components/OverflowMenu',
  component: OverflowMenu,
  subcomponents: {
    MenuItem,
  },
  parameters: {
    docs: {
      page: mdx,
    },
    controls: {
      exclude: [
        'direction',
        'iconClass',
        'id',
        'light',
        'menuOffset',
        'menuOffsetFlip',
        'menuOptionsClass',
        'renderIcon',
      ],
    },
  },
  args,
  argTypes,
};

export const RenderCustomIcon = (args) => {
  return (
    <OverflowMenu {...args} renderIcon={Filter}>
      <MenuItem label="Filter A" />
      <MenuItem label="Filter B" />
    </OverflowMenu>
  );
};

export const Default = (args) => {
  return (
    <OverflowMenu {...args} label="overflow-menu">
      <MenuItem label="Stop app" />
      <MenuItem label="Restart app" />
      <MenuItem label="Rename app" />
      <MenuItem label="Clone and move app" disabled />
      <MenuItem label="Edit routes and access" />
      <MenuItemDivider />
      <MenuItem label="Delete app" kind="danger" />
    </OverflowMenu>
  );
};
