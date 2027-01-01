/**
 * Copyright IBM Corp. 2022, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { TileGroup } from '../TileGroup';
import RadioTile from '../../RadioTile/RadioTile';
import Button from '../../Button';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { FeatureFlags } from '../../FeatureFlags';

describe('TileGroup', () => {
  describe('renders as expected - Component API', () => {
    it('should render `legend` in a <legend>', () => {
      render(
        <TileGroup defaultSelected="test-1" legend="TestGroup" name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      const legend = screen.getByText('TestGroup', {
        selector: 'legend',
      });
      expect(legend).toBeInTheDocument();
    });

    it('should render <RadioTile> as children', () => {
      render(
        <TileGroup defaultSelected="test-1" legend="TestGroup" name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      const fieldset = screen.getByRole('group', { name: 'TestGroup' });
      expect(fieldset).toContainElement(screen.getByDisplayValue('test-1'));
      expect(fieldset).toContainElement(screen.getByDisplayValue('test-2'));
    });

    it('should place required on every child <RadioTile>', () => {
      render(
        <TileGroup
          defaultSelected="test-1"
          legend="TestGroup"
          name="test"
          required>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toBeRequired();
      expect(screen.getByDisplayValue('test-2')).toBeRequired();
    });

    it('should override required on every child <RadioTile>', () => {
      render(
        <TileGroup
          defaultSelected="test-1"
          legend="TestGroup"
          name="test"
          required>
          <RadioTile id="test-1" value="test-1" required={false}>
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toBeRequired();
      expect(screen.getByDisplayValue('test-2')).toBeRequired();
    });

    it('should handle non-RadioTile (null) children', async () => {
      const ToggleableRadioTiles = () => {
        const [showSecondTile, setShowSecondTile] = React.useState(true);
        return (
          <>
            <Button onClick={() => setShowSecondTile(!showSecondTile)}>
              Toggle second tile
            </Button>

            <TileGroup defaultSelected="test-1" legend="TestGroup" name="test">
              <RadioTile id="test-1" value="test-1">
                Option 1
              </RadioTile>
              {showSecondTile && (
                <RadioTile id="test-2" value="test-2">
                  Option 2
                </RadioTile>
              )}
            </TileGroup>
          </>
        );
      };
      render(<ToggleableRadioTiles />);

      expect(screen.getByDisplayValue('test-1')).toBeVisible();
      expect(screen.getByDisplayValue('test-2')).toBeVisible();

      await userEvent.click(screen.getByRole('button'));

      expect(screen.getByDisplayValue('test-1')).toBeVisible();
      expect(screen.queryByDisplayValue('test-2')).not.toBeInTheDocument();
    });

    it('should support a custom `className` on the outermost element', () => {
      const { container } = render(
        <TileGroup
          className="custom-class"
          defaultSelected="test-1"
          legend="TestGroup"
          name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('keeps a read-only selection focusable and included in form data', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const onFormChange = jest.fn();
      render(
        <form aria-label="Settings" onChange={onFormChange}>
          <TileGroup
            name="size"
            defaultSelected="s"
            readOnly
            onChange={onChange}>
            <RadioTile value="s">Small</RadioTile>
            <div>
              <RadioTile value="l" readOnly={false}>
                Large
              </RadioTile>
            </div>
          </TileGroup>
          <button type="submit">Save</button>
        </form>
      );
      const [small, large] = screen.getAllByRole('radio');
      expect(small).toHaveAttribute('aria-disabled', 'true');
      expect(large).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('group')).not.toHaveAttribute('readonly');
      await user.tab();
      expect(small).toHaveFocus();
      await user.keyboard('{ArrowRight}{ArrowDown}{ArrowLeft}{ArrowUp}');
      await user.click(screen.getByText('Large'));
      await user.keyboard('[Space]{Enter}');
      expect(small).toBeChecked();
      expect(large).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
      expect(onFormChange).not.toHaveBeenCalled();
      expect(new FormData(screen.getByRole('form')).get('size')).toBe('s');
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
    });

    it('accepts controlled selection updates while read-only', () => {
      const onChange = jest.fn();
      const group = (value) => (
        <TileGroup
          name="size"
          valueSelected={value}
          readOnly
          onChange={onChange}>
          <RadioTile value="s">Small</RadioTile>
          <RadioTile value="l">Large</RadioTile>
        </TileGroup>
      );
      const { rerender } = render(group('s'));
      expect(screen.getByRole('radio', { name: 'Small' })).toBeChecked();
      rerender(group('l'));
      expect(screen.getByRole('radio', { name: 'Large' })).toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('preserves individual read-only tiles in an editable group', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <TileGroup name="size" onChange={onChange}>
          <RadioTile value="s" readOnly>
            Small
          </RadioTile>
          <RadioTile value="l">Large</RadioTile>
        </TileGroup>
      );
      const [small, large] = screen.getAllByRole('radio');
      await user.click(small);
      expect(small).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
      await user.click(large);
      expect(large).toBeChecked();
      await user.click(small);
      expect(large).toBeChecked();
      expect(small).not.toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should support passing in disabled to disable the <fieldset>', () => {
      render(
        <TileGroup
          defaultSelected="test-1"
          legend="TestGroup"
          name="test"
          disabled>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      const fieldset = screen.getByRole('group', { name: 'TestGroup' });
      expect(fieldset).toBeDisabled();
    });

    it('should support passing in aria-label to the <fieldset>', () => {
      render(
        <TileGroup
          aria-label="Radio tile options"
          defaultSelected="test-1"
          name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(
        screen.getByRole('group', {
          name: 'Radio tile options',
        })
      ).toBeInTheDocument();
    });

    it('should support `defaultSelected` as a way to select a radio button', () => {
      render(
        <TileGroup
          defaultSelected="test-1"
          legend="TestGroup"
          name="test"
          disabled>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toEqual(
        screen.getByRole('radio', {
          checked: true,
        })
      );
    });

    //Feature flag : enable-v12-tile-radio-icons
    it('should keep radio unselected if no `defaultSelected` is provided', () => {
      render(
        <FeatureFlags enableV12TileRadioIcons>
          <TileGroup legend="TestGroup" name="test">
            <RadioTile id="test-1" value="test-1">
              Option 1
            </RadioTile>
            <RadioTile id="test-2" value="test-2">
              Option 2
            </RadioTile>
          </TileGroup>
        </FeatureFlags>
      );

      expect(screen.getByDisplayValue('test-1')).toEqual(
        screen.getByRole('radio', {
          checked: false,
          name: 'Option 1',
        })
      );

      expect(screen.getByDisplayValue('test-2')).toEqual(
        screen.getByRole('radio', {
          checked: false,
          name: 'Option 2',
        })
      );
    });

    it('should support `valueSelected` as a way to select a radio button', () => {
      const { rerender } = render(
        <TileGroup
          valueSelected="test-1"
          legend="TestGroup"
          name="test"
          disabled>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toEqual(
        screen.getByRole('radio', {
          checked: true,
        })
      );

      rerender(
        <TileGroup
          valueSelected="test-2"
          legend="TestGroup"
          name="test"
          disabled>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-2')).toEqual(
        screen.getByRole('radio', {
          checked: true,
        })
      );
    });

    it('should set expected props on children', () => {
      render(
        <TileGroup defaultSelected="test-1" legend="TestGroup" name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toHaveAttribute(
        'name',
        'test'
      );
    });
  });

  describe('behaves as expected', () => {
    it('should set `checked` on correct child when `onChange is called', async () => {
      const onChange = jest.fn();
      render(
        <TileGroup legend="TestGroup" name="test" onChange={onChange}>
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      await userEvent.click(screen.getByDisplayValue('test-1'));
      expect(onChange).toHaveBeenCalled();
      expect(onChange).toHaveBeenCalledWith(
        'test-1',
        'test',
        expect.objectContaining({
          target: screen.getByDisplayValue('test-1'),
        })
      );
      expect(screen.getByDisplayValue('test-1')).toEqual(
        screen.getByRole('radio', {
          checked: true,
        })
      );
    });
  });

  describe('Getting derived state from props', () => {
    it('should change the current selection upon change in props', () => {
      const { rerender } = render(
        <TileGroup valueSelected="test-1" legend="TestGroup" name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).toBeChecked();

      rerender(
        <TileGroup valueSelected="test-2" legend="TestGroup" name="test">
          <RadioTile id="test-1" value="test-1">
            Option 1
          </RadioTile>
          <RadioTile id="test-2" value="test-2">
            Option 2
          </RadioTile>
        </TileGroup>
      );

      expect(screen.getByDisplayValue('test-1')).not.toBeChecked();
      expect(screen.getByDisplayValue('test-2')).toBeChecked();
    });
  });
});
