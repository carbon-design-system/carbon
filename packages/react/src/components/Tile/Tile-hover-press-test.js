/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { attachHoverPress } from '@carbon/motion';
import {
  ClickableTile,
  SelectableTile,
  Tile,
  ExpandableTile,
  TileAboveTheFoldContent,
  TileBelowTheFoldContent,
} from './Tile';
import { RadioTile } from '../RadioTile';

jest.mock('@carbon/motion', () => ({
  attachHoverPress: jest.fn(),
}));

const detach = jest.fn();

beforeEach(() => {
  detach.mockClear();
  attachHoverPress.mockReset();
  attachHoverPress.mockReturnValue(detach);
});

describe('Tile hover and press', () => {
  describe('ClickableTile', () => {
    it('attaches on mount and cleans up on unmount', () => {
      const { unmount } = render(<ClickableTile href="/x">Tile</ClickableTile>);

      expect(attachHoverPress).toHaveBeenCalledTimes(1);
      expect(attachHoverPress.mock.calls[0][0]).toBe(screen.getByRole('link'));

      unmount();
      expect(detach).toHaveBeenCalledTimes(1);
    });

    it('attaches nothing when disabled', () => {
      render(
        <ClickableTile href="/x" disabled>
          Tile
        </ClickableTile>
      );
      expect(attachHoverPress).not.toHaveBeenCalled();
    });

    it('still forwards its ref', () => {
      const ref = createRef();
      render(
        <ClickableTile href="/x" ref={ref}>
          Tile
        </ClickableTile>
      );
      expect(ref.current).toBe(screen.getByRole('link'));
    });
  });

  describe('SelectableTile', () => {
    it('attaches on mount and cleans up on unmount', () => {
      const { unmount } = render(<SelectableTile id="s">Tile</SelectableTile>);

      expect(attachHoverPress).toHaveBeenCalledTimes(1);
      expect(attachHoverPress.mock.calls[0][0]).toBe(
        screen.getByRole('checkbox')
      );

      unmount();
      expect(detach).toHaveBeenCalledTimes(1);
    });

    it('attaches nothing when disabled', () => {
      render(
        <SelectableTile id="s" disabled>
          Tile
        </SelectableTile>
      );
      expect(attachHoverPress).not.toHaveBeenCalled();
    });

    it('still forwards its ref', () => {
      const ref = createRef();
      render(
        <SelectableTile id="s" ref={ref}>
          Tile
        </SelectableTile>
      );
      expect(ref.current).toBe(screen.getByRole('checkbox'));
    });
  });

  describe('RadioTile', () => {
    it('attaches to the label and cleans up on unmount', () => {
      const { unmount } = render(
        <RadioTile id="r" name="r" value="a">
          Tile
        </RadioTile>
      );

      expect(attachHoverPress).toHaveBeenCalledTimes(1);
      expect(attachHoverPress.mock.calls[0][0].tagName).toBe('LABEL');

      unmount();
      expect(detach).toHaveBeenCalledTimes(1);
    });

    it('attaches nothing when disabled', () => {
      render(
        <RadioTile id="r" name="r" value="a" disabled>
          Tile
        </RadioTile>
      );
      expect(attachHoverPress).not.toHaveBeenCalled();
    });
  });

  it('attaches nothing to a static Tile', () => {
    render(<Tile>Static</Tile>);
    expect(attachHoverPress).not.toHaveBeenCalled();
  });

  describe('ExpandableTile', () => {
    it('attaches hover only, and cleans up on unmount', () => {
      const { unmount } = render(
        <ExpandableTile>
          <TileAboveTheFoldContent>Above</TileAboveTheFoldContent>
          <TileBelowTheFoldContent>Below</TileBelowTheFoldContent>
        </ExpandableTile>
      );

      expect(attachHoverPress).toHaveBeenCalledTimes(1);
      const [el, options] = attachHoverPress.mock.calls[0];
      expect(el).toBe(screen.getByRole('button'));
      expect(options.press).toBe(false);

      unmount();
      expect(detach).toHaveBeenCalledTimes(1);
    });

    it('attaches nothing to an interactive tile, which holds its own controls', () => {
      render(
        <ExpandableTile>
          <TileAboveTheFoldContent>
            <a href="/x">Link</a>
          </TileAboveTheFoldContent>
          <TileBelowTheFoldContent>Below</TileBelowTheFoldContent>
        </ExpandableTile>
      );

      expect(attachHoverPress).not.toHaveBeenCalled();
    });
  });
});
