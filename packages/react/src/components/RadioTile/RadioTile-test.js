/**
 * Copyright IBM Corp. 2022, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import RadioTile from './RadioTile';
import { AILabel } from '../AILabel';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { FeatureFlags } from '../FeatureFlags';

describe('RadioTile', () => {
  describe('renders as expected - Component API', () => {
    it('should warn without throwing for interactive content in children', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      expect(() => {
        render(
          <RadioTile value="standard">
            Option 1 <button type="button">Help</button>
          </RadioTile>
        );
      }).not.toThrow();

      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Warning: The RadioTile component `children` prop must have no interactive content'
        )
      );

      spy.mockRestore();
    });

    it('should allow non-interactive content in children', () => {
      expect(() => {
        render(
          <RadioTile value="standard">
            Option 1 <span>additional label content</span>
          </RadioTile>
        );
      }).not.toThrow();
    });

    it('should spread extra props onto outermost element', () => {
      render(
        <RadioTile value="standard" data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(document.querySelector('.cds--tile')).toHaveAttribute(
        'data-testid',
        'test-id'
      );
    });

    it('should respect checked prop', () => {
      render(
        <RadioTile value="standard" checked data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toBeChecked();
      expect(screen.getByTestId('test-id')).toHaveClass(
        'cds--tile--is-selected'
      );
    });

    it('should support a custom `className` prop on the outermost element', () => {
      render(
        <RadioTile
          value="standard"
          className="custom-class"
          data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByTestId('test-id')).toHaveClass('custom-class');
    });

    it('should respect disabled prop', () => {
      render(
        <RadioTile value="standard" disabled data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toBeDisabled();
      expect(screen.getByTestId('test-id')).toHaveClass('cds--tile--disabled');
    });

    it('keeps a read-only radio focusable without selecting it', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <RadioTile value="standard" readOnly onChange={onChange}>
          Option 1
        </RadioTile>
      );

      const radio = screen.getByRole('radio', { name: 'Option 1' });
      const label = screen.getByText('Option 1').closest('label');
      expect(radio).toBeEnabled();
      expect(radio).toHaveAttribute('aria-disabled', 'true');
      expect(label).not.toHaveAttribute('readonly');
      expect(label).not.toHaveAttribute('aria-disabled');

      await user.tab();
      expect(radio).toHaveFocus();
      await user.keyboard('{Enter}[Space]');
      await user.click(label);
      await user.click(radio);
      expect(radio).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('applies aria-disabled to the input and respects string values', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const { rerender } = render(
        <RadioTile value="standard" aria-disabled="true" onChange={onChange}>
          Option 1
        </RadioTile>
      );
      const radio = screen.getByRole('radio');
      expect(radio).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByText('Option 1').closest('label')).not.toHaveAttribute(
        'aria-disabled'
      );
      await user.click(radio);
      expect(radio).not.toBeChecked();
      expect(onChange).not.toHaveBeenCalled();

      rerender(
        <RadioTile value="standard" aria-disabled="false" onChange={onChange}>
          Option 1
        </RadioTile>
      );
      await user.click(radio);
      expect(radio).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('keeps native disabled behavior when readOnly is also set', async () => {
      const user = userEvent.setup();
      render(<RadioTile value="standard" disabled readOnly />);
      const radio = screen.getByRole('radio');
      expect(radio).toBeDisabled();
      await user.tab();
      expect(radio).not.toHaveFocus();
    });

    it('should respect id prop', () => {
      render(
        <RadioTile value="standard" id="tile-1">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toHaveAttribute('id', 'tile-1');
    });

    it('should add name to input', () => {
      render(
        <RadioTile value="standard" name="tile">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toHaveAttribute('name', 'tile');
    });

    it('should call onChange when expected', async () => {
      const onChange = jest.fn();
      render(
        <RadioTile value="standard" onChange={onChange}>
          Option 1
        </RadioTile>
      );

      await userEvent.click(screen.getByRole('radio'));
      await userEvent.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it('should respect tabIndex prop', () => {
      render(
        <RadioTile value="standard" tabIndex={-1}>
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toHaveAttribute('tabIndex', '-1');
    });

    it('should respect value prop', () => {
      render(<RadioTile value="standard">Option 1</RadioTile>);

      expect(screen.getByDisplayValue('standard')).toBeInTheDocument();
    });

    it('should pass a given ref to the input element', () => {
      const ref = React.createRef();
      render(
        <RadioTile ref={ref} value="some test value">
          Option 1
        </RadioTile>
      );

      expect(ref.current.type).toEqual('radio');
      expect(ref.current.value).toEqual('some test value');
    });

    it('should scroll the visible tile into view when the input receives focus', () => {
      const scrollIntoView = jest.fn();
      const originalScrollIntoView =
        window.HTMLElement.prototype.scrollIntoView;
      window.HTMLElement.prototype.scrollIntoView = scrollIntoView;

      try {
        render(<RadioTile value="standard">Option 1</RadioTile>);

        screen.getByRole('radio').focus();

        expect(scrollIntoView.mock.instances[0]).toBe(
          screen.getByText('Option 1').closest('label')
        );
        expect(scrollIntoView).toHaveBeenCalledWith({
          block: 'nearest',
          inline: 'nearest',
        });
      } finally {
        window.HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
      }
    });

    it('should pass "required" prop to the input element', () => {
      render(
        <RadioTile required value="some test value">
          Option 1
        </RadioTile>
      );
      expect(screen.getByRole('radio')).toHaveAttribute('required');
    });

    it('should apply "aria-describedby" to the input element', () => {
      render(
        <RadioTile value="standard" aria-describedby="description-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toHaveAttribute(
        'aria-describedby',
        'description-id'
      );
    });

    it('should apply "aria-labelledby" to the input element', () => {
      render(
        <RadioTile value="standard" aria-labelledby="label-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByRole('radio')).toHaveAttribute(
        'aria-labelledby',
        'label-id'
      );
    });

    it('should apply both "aria-describedby" and "aria-labelledby" to the input element', () => {
      render(
        <RadioTile
          value="standard"
          aria-describedby="description-id"
          aria-labelledby="label-id">
          Option 1
        </RadioTile>
      );

      const input = screen.getByRole('radio');
      expect(input).toHaveAttribute('aria-describedby', 'description-id');
      expect(input).toHaveAttribute('aria-labelledby', 'label-id');
    });

    it('should not apply "aria-describedby" to the label element', () => {
      render(
        <RadioTile
          value="standard"
          aria-describedby="description-id"
          data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByTestId('test-id')).not.toHaveAttribute(
        'aria-describedby'
      );
    });

    it('should not apply "aria-labelledby" to the label element', () => {
      render(
        <RadioTile
          value="standard"
          aria-labelledby="label-id"
          data-testid="test-id">
          Option 1
        </RadioTile>
      );

      expect(screen.getByTestId('test-id')).not.toHaveAttribute(
        'aria-labelledby'
      );
    });
  });

  it('should check decorator prop and if AILabel exists on radio tile and is xs', async () => {
    const { container } = render(
      <RadioTile value="standard" decorator={<AILabel />}>
        {' '}
        Option 1{' '}
      </RadioTile>
    );
    expect(screen.getByRole('button')).toHaveClass(`cds--ai-label__button--xs`);
    expect(container.querySelector('label')).not.toContainElement(
      screen.getByRole('button')
    );
  });

  it('should check deprecated slug prop and if AILabel exists on radio tile and is xs', async () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <RadioTile value="standard" slug={<AILabel />}>
        {' '}
        Option 1{' '}
      </RadioTile>
    );
    expect(screen.getByRole('button')).toHaveClass(`cds--ai-label__button--xs`);
    expect(container.querySelector('label')).not.toContainElement(
      screen.getByRole('button')
    );
    spy.mockRestore();
  });

  //Feature flag : enable-v12-tile-radio-icons
  it('should have a checked attribute if the prop checked is provided', () => {
    render(
      <FeatureFlags enableV12TileRadioIcons>
        <RadioTile id="test-1" value="test-1" checked>
          Option 1
        </RadioTile>
      </FeatureFlags>
    );

    expect(screen.getByDisplayValue('test-1')).toEqual(
      screen.getByRole('radio', {
        checked: true,
        name: 'Option 1',
      })
    );
  });
});
