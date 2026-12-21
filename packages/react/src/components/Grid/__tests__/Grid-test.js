/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { render, screen } from '@testing-library/react';
import React from 'react';
import { FlexGrid } from '../';

describe('FlexGrid', () => {
  it('should support a custom element as the root node', () => {
    const { container } = render(<FlexGrid as="section" />);
    expect(container.firstChild.tagName).toBe('SECTION');
  });

  it('should include a custom className', () => {
    const { container } = render(<FlexGrid className="test" />);
    expect(container.firstChild).toHaveClass('test');
  });

  it('should pass un-used props to the top-level node that is rendered', () => {
    const { container } = render(<FlexGrid id="test" />);
    expect(container.firstChild).toHaveAttribute('id', 'test');
  });

  it('should render `children` that are given', () => {
    render(
      <FlexGrid>
        <span id="test">Test</span>
      </FlexGrid>
    );
    expect(screen.getByText('Test')).toHaveAttribute('id', 'test');
  });

  it('should support setting the condensed class through the `condensed` prop', () => {
    const { container } = render(<FlexGrid condensed />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--condensed')
    );
  });

  it('should support setting the full-width class through the `fullWidth` prop', () => {
    const { container } = render(<FlexGrid fullWidth />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--full-width')
    );
  });

  it('should support setting the with-row-gap class through the `withRowGap` prop', () => {
    const { container } = render(<FlexGrid withRowGap />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--with-row-gap')
    );
  });

  it('should not set the with-row-gap class when `withRowGap` is false', () => {
    const { container } = render(<FlexGrid withRowGap={false} />);
    expect(container.firstChild.className).not.toEqual(
      expect.stringContaining('grid--with-row-gap')
    );
  });

  it('should not set the with-row-gap class when `withRowGap` is not set', () => {
    const { container } = render(<FlexGrid />);
    expect(container.firstChild.className).not.toEqual(
      expect.stringContaining('grid--with-row-gap')
    );
  });
});

describe('Grid', () => {
  let Grid;
  let cleanup;
  let render;
  let screen;

  beforeEach(() => {
    jest.resetModules();
    const { enable } = require('@carbon/feature-flags');
    enable('enable-css-grid');

    cleanup = require('@testing-library/react/pure').cleanup;
    render = require('@testing-library/react/pure').render;
    screen = require('@testing-library/react/pure').screen;
    Grid = require('../Grid').Grid;
  });

  afterEach(() => {
    cleanup();
  });

  it('should use CSS Grid for the grid and columns when the flag is disabled', () => {
    const { disable } = require('@carbon/feature-flags');
    const Column = require('../Column').default;
    disable('enable-css-grid');

    const { container } = render(
      <Grid>
        <Column data-testid="column" lg={4} />
      </Grid>
    );

    expect(container.firstChild).toHaveClass('cds--css-grid');
    expect(screen.getByTestId('column')).toHaveClass(
      'cds--css-grid-column',
      'cds--lg:col-span-4'
    );
  });

  it('should use CSS Grid when the flag is disabled in a FeatureFlags scope', () => {
    const { FeatureFlags } = require('../../FeatureFlags');
    const Column = require('../Column').default;

    const { container } = render(
      <FeatureFlags flags={{ 'enable-css-grid': false }}>
        <Grid>
          <Column data-testid="column" lg={4} />
        </Grid>
      </FeatureFlags>
    );

    expect(container.firstChild).toHaveClass('cds--css-grid');
    expect(screen.getByTestId('column')).toHaveClass(
      'cds--css-grid-column',
      'cds--lg:col-span-4'
    );
  });

  it('should support a custom element as the root node', () => {
    const { container } = render(<Grid as="section" />);
    expect(container.firstChild.tagName).toBe('SECTION');
  });

  it('should include a custom className', () => {
    const { container } = render(<Grid className="test" />);
    expect(container.firstChild).toHaveClass('test');
  });

  it('should pass un-used props to the top-level node that is rendered', () => {
    const { container } = render(<Grid id="test" />);
    expect(container.firstChild).toHaveAttribute('id', 'test');
  });

  it('should render `children` that are given', () => {
    render(
      <Grid>
        <span id="test">Test</span>
      </Grid>
    );
    expect(screen.getByText('Test')).toHaveAttribute('id', 'test');
  });

  it('should support setting the condensed class through the `condensed` prop', () => {
    const { container } = render(<Grid condensed />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--condensed')
    );
  });

  it('should support setting the full-width class through the `fullWidth` prop', () => {
    const { container } = render(<Grid fullWidth />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--full-width')
    );
  });

  it('should support setting the align class through the `align` prop as start', () => {
    const { container } = render(<Grid align="start" />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--start')
    );
  });

  it('should support setting the align class through the `align` prop as end', () => {
    const { container } = render(<Grid align="end" />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('grid--end')
    );
  });

  it('should support setting the with-row-gap class through the `withRowGap` prop', () => {
    const { container } = render(<Grid withRowGap />);
    expect(container.firstChild.className).toEqual(
      expect.stringContaining('css-grid--with-row-gap')
    );
  });

  it('should not set the with-row-gap class when `withRowGap` is false', () => {
    const { container } = render(<Grid withRowGap={false} />);
    expect(container.firstChild.className).not.toEqual(
      expect.stringContaining('css-grid--with-row-gap')
    );
  });

  it('should not set the with-row-gap class when `withRowGap` is not set', () => {
    const { container } = render(<Grid />);
    expect(container.firstChild.className).not.toEqual(
      expect.stringContaining('css-grid--with-row-gap')
    );
  });

  // Add subgrid tests:
  it('should support setting the with-row-gap class on subgrid through the `withRowGap` prop', () => {
    const { container } = render(
      <Grid>
        <Grid withRowGap />
      </Grid>
    );
    // Query for nested grid with subgrid class
    const subgrid = container.querySelector('.cds--subgrid');
    expect(subgrid.className).toEqual(
      expect.stringContaining('subgrid--with-row-gap')
    );
  });
});
