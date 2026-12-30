/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @jest-environment node
 */

import React from 'react';
import { renderToString } from 'react-dom/server';
import { Menu, MenuItem } from './';
import { ComboButton } from '../ComboButton';
import { MenuButton } from '../MenuButton';
import { OverflowMenu } from '../OverflowMenu';
import { FeatureFlags } from '../FeatureFlags';

describe('Menu SSR', () => {
  it('should not render a closed root menu on the server', () => {
    const html = renderToString(
      <Menu label="Menu">
        <MenuItem label="Item" />
      </Menu>
    );

    expect(html).not.toContain('role="menu"');
  });

  it('should not render the menu of a closed ComboButton on the server', () => {
    const html = renderToString(
      <ComboButton label="Primary action">
        <MenuItem label="Item" />
      </ComboButton>
    );

    expect(html).toContain('Primary action');
    expect(html).not.toContain('role="menu"');
  });

  it('should not render the menu of a closed MenuButton on the server', () => {
    const html = renderToString(
      <MenuButton label="Actions">
        <MenuItem label="Item" />
      </MenuButton>
    );

    expect(html).toContain('Actions');
    expect(html).not.toContain('role="menu"');
  });

  it('should not render the menu of a closed OverflowMenu on the server', () => {
    const html = renderToString(
      <FeatureFlags enableV12Overflowmenu>
        <OverflowMenu label="Options">
          <MenuItem label="Item" />
        </OverflowMenu>
      </FeatureFlags>
    );

    expect(html).toContain('aria-haspopup');
    expect(html).not.toContain('role="menu"');
  });
});
