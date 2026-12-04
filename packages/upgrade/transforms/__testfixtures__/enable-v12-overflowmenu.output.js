//prettier-ignore
import React from 'react';
import { MenuItem, MenuItemDivider, OverflowMenu, OverflowMenuItem } from '@carbon/react';

function TestComponent({ menuProps }) {
  return (
    (<div>
      {/* Old API usage - with explicit props */}
      <OverflowMenu
        aria-label="overflow-menu"
        align="bottom"
        flipped={true}
        light={true}
        size="xl">
        <MenuItem
          label="Stop app"
          disabled={false}
          onClick={() => {}}
          className='test-class'
        />
        <MenuItem label="Restart app" />
        <MenuItemDivider /><MenuItem kind='danger' label="Delete app" />
      </OverflowMenu>
      {/* Old API with spread props */}
      <OverflowMenu {...menuProps}>
        <MenuItem label="Dynamic item" />
        <MenuItemDivider /><MenuItem kind='danger' label="Remove" />
      </OverflowMenu>
      {/* Already using new API - should not be transformed */}
      <OverflowMenu label="Already migrated">
        <MenuItem label="Option 1" />
        <MenuItemDivider />
        <MenuItem label="Delete" kind="danger" />
      </OverflowMenu>
    </div>)
  );
}

export default TestComponent;
