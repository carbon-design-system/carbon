/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import React, { createRef, type ComponentProps, useState } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import { generateGenericItem, generateItems } from '../../ListBox/test-helpers';
import { isElementVisible } from '@carbon/test-utils/dom';

import { AILabel } from '../../AILabel';
import Button from '../../Button';
import ButtonSet from '../../ButtonSet';
import { MultiSelect } from '../';
import userEvent from '@testing-library/user-event';
import { tabbable } from 'tabbable';

const prefix = 'cds';

type GenericItem = ReturnType<typeof generateGenericItem>;

type SelectableItem = {
  id: string;
  text: string;
  isSelectAll?: boolean;
};

type SelectableItemsChange = Parameters<
  NonNullable<ComponentProps<typeof MultiSelect<SelectableItem>>['onChange']>
>[0];

const waitForPosition = () => act(async () => {});

describe('MultiSelect', () => {
  type MockProps = Pick<
    ComponentProps<typeof MultiSelect<GenericItem>>,
    'id' | 'initialSelectedItems' | 'items' | 'label'
  > & {
    onChange: ReturnType<typeof jest.fn>;
  };
  let mockProps: MockProps;
  beforeEach(() => {
    jest.mock('../../../internal/deprecateFieldOnObject');
    mockProps = {
      id: 'test-multiselect',
      initialSelectedItems: [],
      items: generateItems(5, generateGenericItem),
      label: 'Test label',
      onChange: jest.fn(),
    };
  });

  describe('automated accessibility tests', () => {
    it('should have no axe violations', async () => {
      const items = generateItems(4, generateGenericItem);
      const { container } = render(
        <MultiSelect
          id="test"
          label="Field"
          titleText="Multiselect title"
          items={items}
        />
      );
      await waitForPosition();

      await expect(container).toHaveNoAxeViolations();
    });
  });

  it('should throw for interactive content in titleText', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      expect(() => {
        render(
          <MultiSelect
            {...mockProps}
            titleText={
              <>
                Multiselect title <button type="button">Help</button>
              </>
            }
          />
        );
      }).toThrow(
        'The MultiSelect component `titleText` prop must have no interactive content'
      );

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Error: The MultiSelect component `titleText` prop must have no interactive content'
        )
      );
    } finally {
      spy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it('should allow non-interactive content in titleText', () => {
    expect(() => {
      render(
        <MultiSelect
          {...mockProps}
          titleText={
            <>
              Multiselect title <span>additional title content</span>
            </>
          }
        />
      );
    }).not.toThrow();
  });

  it('should throw for interactive content in label', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      expect(() => {
        render(
          <MultiSelect
            {...mockProps}
            label={
              <>
                Choose options <a href="/">Help</a>
              </>
            }
          />
        );
      }).toThrow(
        'The MultiSelect component `label` prop must have no interactive content'
      );

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Error: The MultiSelect component `label` prop must have no interactive content'
        )
      );
    } finally {
      spy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it('should allow non-interactive content in label', () => {
    expect(() => {
      render(
        <MultiSelect
          {...mockProps}
          label={
            <>
              Choose options <span>additional label content</span>
            </>
          }
        />
      );
    }).not.toThrow();
  });

  it('does not render items with undefined values', async () => {
    const items = [{ text: 'joey' }, { text: 'johnny' }, { text: undefined }];
    const label = 'test-label';
    render(
      <MultiSelect
        id="custom-id"
        label={label}
        items={items}
        itemToString={(item) => item.text ?? ''}
      />
    );
    await waitForPosition();

    const labelNode = screen.getByRole('combobox');
    await userEvent.click(labelNode);

    expect(screen.getByRole('option', { name: 'joey' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'johnny' })).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'undefined' })
    ).not.toBeInTheDocument();
  });

  it('should initially render with a given label', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    expect(isElementVisible(labelNode)).toBe(true);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeNull();
  });

  it('should open the menu when a user clicks on the label', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    await userEvent.click(labelNode);

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-haspopup',
      'listbox'
    );
  });

  it('should open the menu when a user hits space while the field is focused', async () => {
    const items = generateItems(4, generateGenericItem);
    render(<MultiSelect id="test" label="test-label" items={items} />);
    await waitForPosition();

    await userEvent.tab();
    await userEvent.keyboard('[Space]');

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-haspopup',
      'listbox'
    );
  });

  it('should open the menu when a user hits enter while the field is focused', async () => {
    const items = generateItems(4, generateGenericItem);
    render(<MultiSelect id="test" label="test-label" items={items} />);
    await waitForPosition();

    await userEvent.tab();
    await userEvent.keyboard('[Enter]');

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-haspopup',
      'listbox'
    );
  });

  it('should let the user toggle item selection with a mouse', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    await userEvent.click(labelNode);

    const [item] = items;
    // eslint-disable-next-line testing-library/prefer-screen-queries
    const itemNode = within(container).getByText(item.label);
    const options = screen.getAllByRole('option');
    for (const option of options) {
      expect(option).toHaveAttribute('aria-selected', 'false');
    }

    await userEvent.click(itemNode);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(itemNode);
    expect(options[0]).toHaveAttribute('aria-selected', 'false');
  });

  it('should close the menu when the user hits the Escape key', async () => {
    const items = generateItems(4, generateGenericItem);
    const { container } = render(
      <MultiSelect id="test" label="test-label" items={items} />
    );

    await userEvent.tab();
    await userEvent.keyboard('[Space]');

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeInstanceOf(HTMLElement);

    await userEvent.keyboard('[Escape]');

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeNull();
  });

  it('should only set `aria-activedescendant` when an option is highlighted', async () => {
    const items = generateItems(4, generateGenericItem);
    render(<MultiSelect id="test" label="test-label" items={items} />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    expect(combobox).not.toHaveAttribute('aria-activedescendant');

    await userEvent.click(combobox);
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
    expect(combobox).not.toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('[ArrowDown]');
    const options = screen.getAllByRole('option');
    expect(combobox).toHaveAttribute('aria-activedescendant', options[0].id);

    await userEvent.keyboard('[ArrowDown]');
    expect(combobox).toHaveAttribute('aria-activedescendant', options[1].id);

    await userEvent.keyboard('[Escape]');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(combobox).not.toHaveAttribute('aria-activedescendant');
  });

  it('should exclude the open menu contents from the tab order', async () => {
    render(<MultiSelect {...mockProps} />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    await userEvent.click(combobox);

    const menu = screen.getByRole('listbox');
    expect(screen.getAllByRole('option')).toHaveLength(mockProps.items.length);
    expect(tabbable(menu, { displayCheck: 'none' })).toEqual([]);
    expect(combobox).toHaveFocus();
  });

  it('should move focus to the next control when the user tabs away with the menu open', async () => {
    jest.useFakeTimers();

    const user = userEvent.setup({
      advanceTimers: jest.advanceTimersByTime,
    });

    try {
      const items = generateItems(4, generateGenericItem);
      render(
        <>
          <MultiSelect id="test" label="test-label" items={items} />
          <input data-testid="next-input" type="text" />
        </>
      );

      const combobox = screen.getByRole('combobox');
      const nextInput = screen.getByTestId('next-input');

      // Tab to focus the combobox
      await user.tab();
      expect(combobox).toHaveFocus();

      // Open the menu with Space
      await user.keyboard('[Space]');
      expect(combobox).toHaveAttribute('aria-expanded', 'true');

      // Verify focus is still on combobox before tabbing
      expect(combobox).toHaveFocus();

      // Tab away from the combobox
      await user.tab();
      act(() => {
        jest.runOnlyPendingTimers();
      });

      // Verify focus moved to the next interactive element
      expect(nextInput).toHaveFocus();
      expect(document.activeElement).toBe(nextInput);

      // Verify menu is closed after tabbing away
      expect(combobox).toHaveAttribute('aria-expanded', 'false');
    } finally {
      jest.useRealTimers();
    }
  });

  it('close menu with click outside of field', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeFalsy();

    await userEvent.click(labelNode);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeTruthy();

    await userEvent.click(document.body);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeFalsy();
  });

  it('should not call `onMenuChange` on mount when `open` remains unchanged', async () => {
    const onMenuChange = jest.fn();
    const items = generateItems(4, generateGenericItem);
    const { rerender } = render(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        open={false}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();

    expect(onMenuChange).not.toHaveBeenCalled();

    rerender(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        open={false}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();

    expect(onMenuChange).not.toHaveBeenCalled();
  });

  it('should call `onMenuChange` when the controlled `open` prop changes', async () => {
    const onMenuChange = jest.fn();
    const items = generateItems(4, generateGenericItem);
    const { rerender } = render(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        open={false}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();

    rerender(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        open={true}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();
    expect(onMenuChange).toHaveBeenCalledTimes(1);
    expect(onMenuChange).toHaveBeenLastCalledWith(true);

    rerender(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        open={false}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();
    expect(onMenuChange).toHaveBeenCalledTimes(2);
    expect(onMenuChange).toHaveBeenLastCalledWith(false);
  });

  it('should call `onMenuChange` when user interaction toggles the menu', async () => {
    const onMenuChange = jest.fn();
    const items = generateItems(4, generateGenericItem);

    render(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        onMenuChange={onMenuChange}
      />
    );
    await waitForPosition();

    const combobox = screen.getByRole('combobox');

    await userEvent.click(combobox);
    expect(onMenuChange).toHaveBeenNthCalledWith(1, true);

    await userEvent.keyboard('[Escape]');
    expect(onMenuChange).toHaveBeenNthCalledWith(2, false);
  });

  it('should toggle selection with enter', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    render(<MultiSelect id="test" label={label} items={items} />);
    await waitForPosition();

    await userEvent.tab();
    await userEvent.keyboard('[Space]');

    const options = screen.getAllByRole('option');
    for (const option of options) {
      expect(option).toHaveAttribute('aria-selected', 'false');
    }

    expect(options[0]).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('[Enter]');
    await userEvent.keyboard('[ArrowDown]');
    await userEvent.keyboard('[Enter]');

    expect(options[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('should clear selected items when the user clicks the clear selection button', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    await userEvent.click(labelNode);

    const [item] = items;
    // eslint-disable-next-line testing-library/prefer-screen-queries
    const itemNode = within(container).getByText(item.label);
    await userEvent.click(itemNode);

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear selected item' })
    );

    expect(
      screen.queryByRole('button', { name: 'Clear selected item' })
    ).not.toBeInTheDocument();
  });

  it('should clear selected items and announce it when Delete is pressed', async () => {
    const items = generateItems(4, generateGenericItem);
    render(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        initialSelectedItems={[items[0]]}
      />
    );
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    expect(
      screen.getByRole('button', { name: 'Clear selected item' })
    ).toBeInTheDocument();

    await userEvent.click(combobox);
    await userEvent.keyboard('[Escape]');
    await userEvent.keyboard('[Delete]');

    expect(
      screen.queryByRole('button', { name: 'Clear selected item' })
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('all items have been cleared')).toBeVisible();
  });

  it('should not be interactive if disabled', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" disabled label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    await userEvent.click(labelNode);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeFalsy();
  });

  it('should not be interactive if readonly', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const { container } = render(
      <MultiSelect id="test" readOnly={true} label={label} items={items} />
    );
    await waitForPosition();

    // eslint-disable-next-line testing-library/prefer-screen-queries
    const labelNode = within(container).getByText(label);
    await userEvent.click(labelNode);

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeFalsy();
  });

  describe('Component API', () => {
    it('should set the default selected items with the `initialSelectedItems` prop', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const { container } = render(
        <MultiSelect
          id="test-multiselect"
          label={label}
          items={items}
          initialSelectedItems={[items[0], items[1]]}
        />
      );
      await waitForPosition();

      expect(
        // eslint-disable-next-line testing-library/no-node-access
        document.querySelector('[aria-label="Clear selected items"]')
      ).toBeTruthy();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);

      await userEvent.click(labelNode);

      const options = screen.getAllByRole('option');
      expect(options[0]).toHaveAttribute('aria-selected', 'true');
      expect(options[1]).toHaveAttribute('aria-selected', 'true');
      expect(options[2]).toHaveAttribute('aria-selected', 'false');
      expect(options[3]).toHaveAttribute('aria-selected', 'false');
    });

    it('should trigger onChange with selected items', async () => {
      const testFunction = jest.fn();
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const { container } = render(
        <MultiSelect
          id="custom-id"
          onChange={testFunction}
          selectedItems={[]}
          label={label}
          items={items}
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);
      await userEvent.click(labelNode);

      const [item] = items;
      // eslint-disable-next-line testing-library/prefer-screen-queries
      const itemNode = within(container).getByText(item.label);

      await userEvent.click(itemNode);
      expect(testFunction).toHaveBeenCalledWith({ selectedItems: [item] });
    });

    it('should place the given id on the ___ node when passed in as a prop', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';

      render(
        <MultiSelect
          id="custom-id"
          label={label}
          items={items}
          initialSelectedItems={[items[0], items[1]]}
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/no-node-access
      expect(document.getElementById('custom-id')).toBeTruthy();
    });

    it('should support a custom itemToString with object items', async () => {
      const items = [
        { text: 'joey' },
        { text: 'johnny' },
        { text: 'tommy' },
        { text: 'dee dee' },
        { text: 'marky' },
      ];
      const label = 'test-label';
      const { container } = render(
        <MultiSelect
          id="custom-id"
          label={label}
          items={items}
          itemToString={({ text }) => text}
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);

      await userEvent.click(labelNode);

      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(within(container).getByText('joey')).toBeInTheDocument();
      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(within(container).getByText('johnny')).toBeInTheDocument();
      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(within(container).getByText('tommy')).toBeInTheDocument();
      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(within(container).getByText('dee dee')).toBeInTheDocument();
      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(within(container).getByText('marky')).toBeInTheDocument();
    });

    it('should support a custom itemToElement', async () => {
      const items = [{ text: 'test-item' }];
      const label = 'test-label';
      const { container } = render(
        <MultiSelect
          id="custom-id"
          label={label}
          items={items}
          itemToString={({ text }) => text}
          itemToElement={(item) =>
            item ? (
              <span className="test-element">
                {item.text}{' '}
                <span role="img" aria-label="fire">
                  {' '}
                  🔥
                </span>
              </span>
            ) : (
              <span></span>
            )
          }
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);
      await userEvent.click(labelNode);

      // eslint-disable-next-line testing-library/no-node-access
      expect(document.querySelector('.test-element')).toBeTruthy();
      // eslint-disable-next-line testing-library/no-node-access
      expect(document.querySelector('span[role="img"]')).toBeTruthy();
    });

    it('should support custom translation with translateWithId', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const translateWithId = jest.fn(() => 'message');

      render(
        <MultiSelect
          id="custom-id"
          translateWithId={translateWithId}
          label={label}
          items={items}
        />
      );
      await waitForPosition();

      expect(translateWithId).toHaveBeenCalled();
    });

    it('should call onChange when the selection changes from user selection', async () => {
      const testFunction = jest.fn();
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';

      const { container } = render(
        <MultiSelect
          id="custom-id"
          onChange={testFunction}
          label={label}
          items={items}
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);
      await userEvent.click(labelNode);

      const [item] = items;
      // eslint-disable-next-line testing-library/prefer-screen-queries
      const itemNode = within(container).getByText(item.label);

      await userEvent.click(itemNode);

      expect(testFunction).toHaveBeenCalledTimes(1);
    });

    it('should support an invalid state with invalidText that describes the field', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';

      const { container } = render(
        <MultiSelect
          id="custom-id"
          invalid
          invalidText="Fool of a Took!"
          label={label}
          items={items}
        />
      );
      await waitForPosition();

      // eslint-disable-next-line testing-library/prefer-screen-queries
      expect(
        within(container).getByText('Fool of a Took!')
      ).toBeInTheDocument();

      // eslint-disable-next-line testing-library/no-node-access
      expect(document.querySelector('[data-invalid="true"')).toBeInstanceOf(
        HTMLElement
      );
    });

    it('should support different feedback modes with selectionFeedback', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const thirdItem = items[2];
      const { container } = render(
        <MultiSelect
          id="custom-id"
          selectionFeedback="top"
          label={label}
          items={items}
        />
      );
      await waitForPosition();

      // click the label to open the multiselect options menu
      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);
      await userEvent.click(labelNode);

      // click the third option down in the list
      // eslint-disable-next-line testing-library/prefer-screen-queries
      const itemNode = within(container).getByText(thirdItem.label);
      await userEvent.click(itemNode);

      // get an array of all the options
      const optionsArray = Array.from(
        // eslint-disable-next-line testing-library/no-node-access
        document.querySelectorAll('[role="option"]')
      );

      // the first option in the list to the the former third option in the list
      expect(optionsArray[0]).toHaveAttribute('aria-label', 'Item 2');
    });

    it('should keep item order when `selectionFeedback` is `fixed`', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const thirdItem = items[2];
      const { container } = render(
        <MultiSelect
          id="custom-id"
          selectionFeedback="fixed"
          label={label}
          items={items}
        />
      );

      await waitForPosition();

      const labelNode = within(container).getByText(label);
      await userEvent.click(labelNode);

      const itemNode = within(container).getByText(thirdItem.label);
      await userEvent.click(itemNode);

      const optionsArray = screen.getAllByRole('option');

      expect(optionsArray[0]).toHaveAttribute('aria-label', 'Item 0');
      expect(optionsArray[2]).toHaveAttribute('aria-label', 'Item 2');
    });

    it('should highlight and select the same item when `sortItems` returns a new array', async () => {
      const items = [
        { id: 'alpha', text: 'Alpha' },
        { id: 'bravo', text: 'Bravo' },
        { id: 'charlie', text: 'Charlie' },
      ];
      const onChange = jest.fn();
      render(
        <MultiSelect
          id="custom-id"
          label="test-label"
          items={items}
          itemToString={({ text }) => text}
          sortItems={(list) =>
            [...list].sort((a, b) => b.text.localeCompare(a.text))
          }
          onChange={onChange}
        />
      );
      await waitForPosition();

      await userEvent.tab();
      await userEvent.keyboard('[ArrowDown]');

      const combobox = screen.getByRole('combobox');
      const options = screen.getAllByRole('option');
      expect(options.map((option) => option.textContent)).toEqual([
        'Charlie',
        'Bravo',
        'Alpha',
      ]);
      expect(options[0]).toHaveClass(
        `${prefix}--list-box__menu-item--highlighted`
      );
      expect(combobox).toHaveAttribute('aria-activedescendant', options[0].id);

      await userEvent.keyboard('[ArrowDown]');
      expect(options[1]).toHaveClass(
        `${prefix}--list-box__menu-item--highlighted`
      );
      expect(combobox).toHaveAttribute('aria-activedescendant', options[1].id);

      await userEvent.keyboard('[Enter]');
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ selectedItems: [items[1]] })
      );
    });

    it('should apply floating styles when `autoAlign` is enabled', async () => {
      // The shared Jest setup stubs out floating-ui positioning. This test
      // asserts on the computed position, so it needs the real hook.
      const useFloatingSpy = jest
        .spyOn(jest.requireMock('@floating-ui/react'), 'useFloating')
        .mockImplementation(
          jest.requireActual('@floating-ui/react').useFloating
        );
      const items = generateItems(4, generateGenericItem);

      try {
        render(
          <MultiSelect
            autoAlign
            open
            id="test"
            label="test-label"
            items={items}
          />
        );
        await waitForPosition();

        const combobox = screen.getByRole('combobox');
        const listbox = screen.getByRole('listbox', { hidden: true });
        const multiSelect = combobox.closest(`.${prefix}--multi-select`);

        expect(multiSelect).toHaveClass(
          `${prefix}--multi-select`,
          `${prefix}--autoalign`,
          `${prefix}--list-box`,
          `${prefix}--list-box--expanded`,
          { exact: true }
        );

        await waitFor(() => {
          expect(listbox.style.visibility).toBe('hidden');
          expect(listbox.style.width).toBe('0px');
        });
      } finally {
        useFloatingSpy.mockRestore();
      }
    });

    it('should set maxHeight on the listbox when autoAlign is enabled', async () => {
      // The shared Jest setup stubs out floating-ui positioning. This test
      // asserts on the computed size, so it needs the real hook.
      const useFloatingSpy = jest
        .spyOn(jest.requireMock('@floating-ui/react'), 'useFloating')
        .mockImplementation(
          jest.requireActual('@floating-ui/react').useFloating
        );
      const items = generateItems(4, generateGenericItem);

      try {
        render(
          <MultiSelect
            autoAlign
            open
            id="test"
            label="test-label"
            items={items}
          />
        );
        await waitForPosition();

        const listbox = screen.getByRole('listbox', { hidden: true });
        expect(listbox.style.maxHeight).toBe('0px');
      } finally {
        useFloatingSpy.mockRestore();
      }
    });

    it('should accept a `ref` for the underlying button element', async () => {
      const ref = createRef<HTMLButtonElement>();
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      render(<MultiSelect id="test" label={label} items={items} ref={ref} />);
      await waitForPosition();

      expect(ref.current).toHaveAttribute('aria-haspopup', 'listbox');
    });

    it('should respect slug prop', async () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const { container } = render(
        <MultiSelect id="test" label={label} items={items} slug={<AILabel />} />
      );
      await waitForPosition();

      expect(container.firstChild).toHaveClass(
        `${prefix}--list-box__wrapper--slug`
      );
      spy.mockRestore();
    });

    it('should respect decorator prop', async () => {
      const items = generateItems(4, generateGenericItem);
      const label = 'test-label';
      const { container } = render(
        <MultiSelect
          id="test"
          label={label}
          items={items}
          decorator={<AILabel />}
        />
      );
      await waitForPosition();

      expect(container.firstChild).toHaveClass(
        `${prefix}--list-box__wrapper--decorator`
      );
    });

    it('should select all options when isSelectAll property in an item is provided', async () => {
      const items = [
        {
          id: 'select-all',
          text: 'All roles',
          isSelectAll: true,
        },
        {
          id: 'downshift-1-item-0',
          text: 'Editor',
        },
        {
          id: 'downshift-1-item-1',
          text: 'Owner',
        },
        {
          id: 'downshift-1-item-2',
          text: 'Uploader',
        },
      ];
      render(
        <MultiSelect
          id="test"
          label={'test-label'}
          titleText="Multiselect title"
          itemToString={({ text }) => text}
          helperText="This is helper text"
          items={items}
        />
      );

      const labelNode = screen.getByRole('combobox');
      await userEvent.click(labelNode);

      const options = screen.getAllByRole('option');

      await userEvent.click(screen.getByText('All roles'));
      options.forEach((option) => {
        expect(option).toHaveAttribute('aria-selected', 'true');
      });
      //verify all options are de-selected
      await userEvent.click(screen.getByText('All roles'));
      options.forEach((option) => {
        expect(option).toHaveAttribute('aria-selected', 'false');
      });
    });

    it('should display helper text instead of warning when disabled', async () => {
      render(
        <MultiSelect
          disabled
          warn
          warnText="Warning message"
          helperText="Helper text"
          {...mockProps}
        />
      );
      await waitForPosition();

      const warnMessage = screen.queryByText('Warning message');
      const helper = screen.queryByText('Helper text');
      expect(helper).toBeInTheDocument();
      expect(warnMessage).not.toBeInTheDocument();
    });

    it('should display helper text instead of warning when readOnly', async () => {
      render(
        <MultiSelect
          readOnly
          warn
          warnText="Warning message"
          helperText="Helper text"
          {...mockProps}
        />
      );
      await waitForPosition();

      const warnMessage = screen.queryByText('Warning message');
      const helper = screen.queryByText('Helper text');
      expect(warnMessage).not.toBeInTheDocument();
      expect(helper).toBeInTheDocument();
    });

    it('should display helper text instead of invalid message when disabled', async () => {
      render(
        <MultiSelect
          disabled
          invalid
          invalidText="Invalid message"
          helperText="Helper text"
          {...mockProps}
        />
      );
      await waitForPosition();

      const inputComponent = screen.getByRole('combobox');
      const invalidMessage = screen.queryByText('Invalid message');
      const helper = screen.queryByText('Helper text');
      expect(inputComponent).not.toHaveAttribute('data-invalid', 'true');
      expect(invalidMessage).not.toBeInTheDocument();
      expect(helper).toBeInTheDocument();
    });

    it('should display helper text instead of invalid message when readOnly', async () => {
      render(
        <MultiSelect
          readOnly
          invalid
          invalidText="Invalid message"
          helperText="Helper text"
          {...mockProps}
        />
      );
      await waitForPosition();

      const inputComponent = screen.getByRole('combobox');
      const invalidMessage = screen.queryByText('Invalid message');
      const helper = screen.queryByText('Helper text');
      expect(inputComponent).not.toHaveAttribute('data-invalid', 'true');
      expect(invalidMessage).not.toBeInTheDocument();
      expect(helper).toBeInTheDocument();
    });
  });

  describe('Controlled', () => {
    const ControlledMultiselect = () => {
      const items = generateItems(4, generateGenericItem);
      const [selectedItems, setSelectedItems] = useState<typeof items>([]);

      const onSelectionChanged = (value: typeof selectedItems | null) => {
        setSelectedItems(value ?? []);
      };
      return (
        <>
          <MultiSelect
            id="test"
            titleText="Multiselect title"
            label="test-label"
            items={items}
            selectedItems={selectedItems}
            onChange={(data) => onSelectionChanged(data.selectedItems)}
            selectionFeedback="top-after-reopen"
          />
          <br />
          <ButtonSet>
            <Button id="all" onClick={() => setSelectedItems(items)}>
              Select all
            </Button>
            <Button
              id="clear"
              kind="secondary"
              onClick={() => setSelectedItems([])}>
              Clear
            </Button>
          </ButtonSet>
        </>
      );
    };

    it('should initially render controlled multiselect with a given label', async () => {
      const label = 'test-label';
      const { container } = render(<ControlledMultiselect />);
      await waitForPosition();
      // eslint-disable-next-line testing-library/prefer-screen-queries
      const labelNode = within(container).getByText(label);
      expect(isElementVisible(labelNode)).toBe(true);

      expect(
        // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
        container.querySelector(
          '[aria-expanded="true"][aria-haspopup="listbox"]'
        )
      ).toBeNull();
    });
    it('should allow the items to be controlled from external state', async () => {
      const label = 'test-label';
      const { container } = render(<ControlledMultiselect />);
      const labelNode = within(container).getByText(label);
      expect(isElementVisible(labelNode)).toBe(true);
      //select all the items
      await userEvent.click(screen.getByText('Select all'));
      //open the dropdown to check
      const dropdownNode = screen.getByRole('combobox');
      await userEvent.click(dropdownNode);
      // Check if all items are selected
      const options = screen.getAllByRole('option');
      options.forEach((option) => {
        expect(option).toHaveAttribute('aria-selected', 'true');
      });

      //clear the selection
      await userEvent.click(screen.getByText('Clear'));
      await userEvent.click(dropdownNode);
      //check if all items are cleared
      const items = screen.getAllByRole('option');
      items.forEach((option) => {
        expect(option).toHaveAttribute('aria-selected', 'false');
      });
    });
    it('should support controlled component functionality with selectedItems and onChange', async () => {
      const onChange = jest.fn();
      const items = generateItems(4, generateGenericItem);
      const { rerender } = render(
        <MultiSelect
          items={items}
          label="test-label"
          id="test-id"
          selectedItems={[items[0]]}
          onChange={onChange}
        />
      );

      // The selected items should match what's passed into selectedItems
      const dropdownNode = screen.getByRole('combobox');
      await userEvent.click(dropdownNode);
      expect(screen.getAllByRole('option')[0]).toHaveAttribute(
        'aria-selected',
        'true'
      );

      // onChange should fire for interactions
      await userEvent.click(screen.getAllByRole('option')[1]);
      expect(onChange).toHaveBeenCalledTimes(1);

      // If the onChange event data is not used to update selectedItems, the selection should remain as it was before
      expect(screen.getAllByRole('option')[0]).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getAllByRole('option')[1]).toHaveAttribute(
        'aria-selected',
        'false'
      );

      // Force a re-render with updated selectedItems matching the initial selection and the onChange event data
      rerender(
        <MultiSelect
          items={items}
          label="test-label"
          id="test-id"
          selectedItems={[items[0], items[1]]}
          onChange={onChange}
        />
      );

      // Now both should be selected
      expect(screen.getAllByRole('option')[0]).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getAllByRole('option')[1]).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });
  });

  it('should prevent default behavior for ArrowDown, ArrowUp, Space, and Enter keys', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';

    render(<MultiSelect id="test" label={label} items={items} />);

    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    const keysToTest = ['ArrowDown', 'ArrowUp', ' ', 'Enter'];

    for (const key of keysToTest) {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
      });

      const preventDefaultMock = jest.fn();
      Object.defineProperty(event, 'preventDefault', {
        value: preventDefaultMock,
        writable: true,
      });

      // Wrap the event dispatch in act(...)
      await act(async () => {
        combobox.dispatchEvent(event);
      });

      expect(preventDefaultMock).toHaveBeenCalled();
    }
  });

  it('should focus the element if mergedRef.current is defined', async () => {
    const items = generateItems(4, generateGenericItem);
    const label = 'test-label';
    const mergedRef = createRef<HTMLButtonElement>();

    render(
      <MultiSelect id="test" label={label} items={items} ref={mergedRef} />
    );

    // Wait for mergedRef to be defined (i.e., after component mounts)
    await waitFor(() => expect(mergedRef.current).toBeDefined());

    // Wrap the action of focusing inside `act()`
    await act(async () => {
      if (mergedRef.current) {
        mergedRef.current.focus();
      }
    });

    // Verify that the element is focused
    if (mergedRef.current) {
      expect(mergedRef.current).toHaveFocus();
    }
  });

  it('should not throw an error when slug is not defined', () => {
    render(<MultiSelect id="test" label="Test Label" items={[]} />);

    const combobox = screen.getByRole('combobox');
    expect(combobox).toBeInTheDocument();
  });

  // TODO: Rewrite this test to assert the component's keydown behavior.
  it('should call preventDefault for select access keys when readonly is true', () => {
    const mockPreventDefault = jest.fn();
    render(
      <MultiSelect id="test" label="Test Label" items={[]} readOnly={true} />
    );
    const combobox = screen.getByRole('combobox');
    expect(combobox).toBeInTheDocument();
    combobox.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        mockPreventDefault();
      }
    });
    fireEvent.keyDown(combobox, { key: 'Enter' });
    expect(mockPreventDefault).toHaveBeenCalled();
  });

  // TODO: Rewrite this test to exercise `MultiSelect`, not a local formatter.
  it('should return a comma-separated string for an array of items', () => {
    const mockItems = [{ value: 'item1' }, { value: 'item2' }];
    const mockItemToString = jest.fn(
      (item: (typeof mockItems)[number]) => item.value
    );

    const selectProps = {
      stateReducer: jest.fn(),
      isOpen: false,
      itemToString: (filteredItems: typeof mockItems | null) =>
        Array.isArray(filteredItems)
          ? filteredItems.map(mockItemToString).join(', ')
          : '',
    };
    const result = selectProps.itemToString(mockItems);
    expect(result).toBe('item1, item2');
    expect(mockItemToString).toHaveBeenCalledTimes(2);
  });

  // TODO: Rewrite this test to exercise `MultiSelect`, not a local formatter.
  it('should return an empty string for non-array input', () => {
    const mockItemToString = jest.fn();

    const selectProps = {
      stateReducer: jest.fn(),
      isOpen: false,
      itemToString: (filteredItems: unknown) =>
        Array.isArray(filteredItems)
          ? filteredItems.map(mockItemToString).join(', ')
          : '',
    };

    const result = selectProps.itemToString(null);

    expect(result).toBe('');
    expect(mockItemToString).not.toHaveBeenCalled();
  });

  it('should add certain label props when `titleText` is a string', () => {
    render(<MultiSelect {...mockProps} titleText="MultiSelect Title" />);

    const label = screen.getByText('MultiSelect Title').closest('label');
    if (!label) {
      throw new Error('Unable to find multiselect label.');
    }
    const attributes = Array.from(label.attributes).reduce<
      Record<string, string>
    >((acc, { name, value }) => ({ ...acc, [name]: value }), {});
    const idPrefix = attributes.id.replace(/-label$/, '');

    expect(attributes).toEqual({
      class: 'cds--label',
      for: attributes.for,
      id: attributes.id,
    });
    expect(attributes.for).toBe(`${idPrefix}-toggle-button`);
  });

  it('should add certain label props when `titleText` is an element', () => {
    render(
      <MultiSelect {...mockProps} titleText={<span>MultiSelect Title</span>} />
    );

    const label = screen.getByText('MultiSelect Title').closest('label');
    if (!label) {
      throw new Error('Unable to find multiselect label.');
    }
    const attributes = Array.from(label.attributes).reduce<
      Record<string, string>
    >((acc, { name, value }) => ({ ...acc, [name]: value }), {});

    expect(attributes).toEqual({
      class: 'cds--label',
      id: attributes.id,
    });
  });

  it('should show indeterminate state after adding new items when all items were previously selected', async () => {
    // Initial test items with "select all" option
    const initialItems = [
      {
        id: 'downshift-1-item-0',
        text: 'Editor',
      },
      {
        id: 'downshift-1-item-1',
        text: 'Owner',
      },
      {
        id: 'downshift-1-item-2',
        text: 'Uploader',
      },
      {
        id: 'select-all',
        text: 'All roles',
        isSelectAll: true,
      },
    ];

    // Setup the test component
    const TestComponent = () => {
      const [items, setItems] = useState(initialItems);

      function addItems() {
        setItems((prevItems) => {
          const now = Date.now();
          return [
            ...prevItems,
            {
              id: `item-added-via-button-1${now}`,
              text: `item-added-via-button-1${now}`,
            },
            {
              id: `item-added-via-button-2${now}`,
              text: `item-added-via-button-2${now}`,
            },
          ];
        });
      }

      return (
        <>
          <MultiSelect
            id="test-multiselect"
            titleText="Multiselect title"
            label="test-label"
            items={items}
            itemToString={({ text }) => text}
          />
          <Button id="add-items" onClick={addItems}>
            Add Items
          </Button>
        </>
      );
    };

    render(<TestComponent />);
    await waitForPosition();

    // Open the dropdown
    const labelNode = screen.getByRole('combobox');
    await userEvent.click(labelNode);

    // Click the "All roles" option to select all items
    await userEvent.click(screen.getByText('All roles'));

    // Verify all options are selected
    const initialOptions = screen.getAllByRole('option');
    initialOptions.forEach((option) => {
      expect(option).toHaveAttribute('aria-selected', 'true');
    });

    // Close the dropdown
    await userEvent.click(document.body);

    // Add new items
    await userEvent.click(screen.getByText('Add Items'));

    // Open the dropdown again
    await userEvent.click(labelNode);

    // Get the "Select All" checkbox element
    const selectAllOption = screen.getByText('All roles').closest('li');
    const selectAllCheckbox = selectAllOption?.querySelector(
      'input[type="checkbox"]'
    );

    // Verify the "Select All" checkbox is in an indeterminate state
    expect(selectAllCheckbox).toHaveProperty('indeterminate', true);

    // Verify only original items are selected, not the new ones
    const updatedOptions = screen.getAllByRole('option');
    expect(updatedOptions.length).toBe(initialOptions.length + 2); // 2 new items added

    // First items should be selected (original items)
    initialOptions.forEach((option) => {
      expect(option).toHaveAttribute('aria-selected', 'true');
    });

    // Last two items should not be selected (new items)
    expect(updatedOptions[updatedOptions.length - 2]).toHaveAttribute(
      'aria-selected',
      'false'
    );
    expect(updatedOptions[updatedOptions.length - 1]).toHaveAttribute(
      'aria-selected',
      'false'
    );
  });

  it('should reflect external control actions and update the select-all item state correctly', async () => {
    const items = [
      { id: 'select-all', text: 'All roles', isSelectAll: true },
      { id: 'downshift-1-item-0', text: 'Editor' },

      { id: 'downshift-1-item-1', text: 'Owner' },
      { id: 'downshift-1-item-2', text: 'Uploader' },
    ];

    const ControlledMultiSelect = () => {
      const [selectedItems, setSelectedItems] = useState<SelectableItem[]>([]);
      return (
        <>
          <MultiSelect
            id="controlled-multi"
            label="Controlled test"
            items={items}
            selectedItems={selectedItems}
            onChange={(data) => setSelectedItems(data.selectedItems ?? [])}
            itemToString={({ text }) => text}
          />
          <Button
            id="external-all"
            onClick={() =>
              setSelectedItems(items.filter((i) => !i.isSelectAll))
            }>
            External Select All
          </Button>
          <Button
            id="external-one"
            onClick={() => setSelectedItems([items[1]])}>
            External Select One
          </Button>
          <Button
            id="external-clear"
            kind="secondary"
            onClick={() => setSelectedItems([])}>
            External Clear
          </Button>
        </>
      );
    };

    render(<ControlledMultiSelect />);

    const combobox = screen.getByRole('combobox');

    // External full select all (state update)
    await userEvent.click(screen.getByText('External Select All'));

    // Open dropdown AFTER state is updated to verify selection
    await userEvent.click(combobox);

    let options = screen.getAllByRole('option');
    options.forEach((option) =>
      expect(option).toHaveAttribute('aria-selected', 'true')
    );

    // "Select All" checkbox should be fully checked
    const selectAllOption = screen.getByText('All roles').closest('li');
    const selectAllCheckbox = selectAllOption?.querySelector(
      'input[type="checkbox"]'
    );
    expect(selectAllCheckbox).toHaveProperty('checked', true);
    expect(selectAllCheckbox).toHaveProperty('indeterminate', false);

    // External single select (partial selection)
    await userEvent.click(screen.getByText('External Select One'));
    await userEvent.click(combobox);

    // Select All should now be indeterminate
    const selectAllOption2 = screen.getByText('All roles').closest('li');
    const selectAllCheckbox2 = selectAllOption2?.querySelector(
      'input[type="checkbox"]'
    );
    expect(selectAllCheckbox2).toHaveProperty('indeterminate', true);
    expect(selectAllCheckbox2).toHaveProperty('checked', false);

    // External clear
    await userEvent.click(screen.getByText('External Clear'));
    await userEvent.click(combobox);

    options = screen.getAllByRole('option');
    options.forEach((option) =>
      expect(option).toHaveAttribute('aria-selected', 'false')
    );

    // Select All should now be unchecked
    const selectAllOption3 = screen.getByText('All roles').closest('li');
    const selectAllCheckbox3 = selectAllOption3?.querySelector(
      'input[type="checkbox"]'
    );
    expect(selectAllCheckbox3).toHaveProperty('checked', false);
    expect(selectAllCheckbox3).toHaveProperty('indeterminate', false);
  });

  it('should not include isSelectAll item in onChange handler output', async () => {
    const onChange = jest.fn();
    const items = [
      {
        id: 'select-all',
        text: 'All roles',
        isSelectAll: true,
      },
      {
        id: 'downshift-1-item-0',
        text: 'Editor',
      },
      {
        id: 'downshift-1-item-1',
        text: 'Owner',
      },
      {
        id: 'downshift-1-item-2',
        text: 'Uploader',
      },
    ];

    render(
      <MultiSelect
        id="test"
        label="test-label"
        titleText="Multiselect title"
        itemToString={({ text }) => text}
        items={items}
        onChange={onChange}
      />
    );

    const labelNode = screen.getByRole('combobox');
    await userEvent.click(labelNode);

    // Select all via "All roles"
    await userEvent.click(screen.getByText('All roles'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenNthCalledWith(1, {
      selectedItems: [
        { id: 'downshift-1-item-0', text: 'Editor' },
        { id: 'downshift-1-item-1', text: 'Owner' },
        { id: 'downshift-1-item-2', text: 'Uploader' },
      ],
    });

    onChange.mockClear();

    // Deselect all
    await userEvent.click(screen.getByText('All roles'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenNthCalledWith(1, { selectedItems: [] });

    onChange.mockClear();

    // Select individual items
    await userEvent.click(screen.getByText('Editor'));
    await userEvent.click(screen.getByText('Owner'));

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenNthCalledWith(1, {
      selectedItems: [{ id: 'downshift-1-item-0', text: 'Editor' }],
    });
    expect(onChange).toHaveBeenNthCalledWith(2, {
      selectedItems: [
        { id: 'downshift-1-item-0', text: 'Editor' },
        { id: 'downshift-1-item-1', text: 'Owner' },
      ],
    });

    onChange.mockClear();

    // Complete selection by selecting the last item
    await userEvent.click(screen.getByText('Uploader'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenNthCalledWith(1, {
      selectedItems: [
        { id: 'downshift-1-item-0', text: 'Editor' },
        { id: 'downshift-1-item-1', text: 'Owner' },
        { id: 'downshift-1-item-2', text: 'Uploader' },
      ],
    });
  });

  it('should handle controlled mode without including isSelectAll item in selectedItems', async () => {
    const items = [
      { id: 'select-all', text: 'All roles', isSelectAll: true },
      { id: 'downshift-1-item-0', text: 'Editor' },
      { id: 'downshift-1-item-1', text: 'Owner' },
      { id: 'downshift-1-item-2', text: 'Uploader' },
    ];

    const ControlledComponent = () => {
      const [selectedItems, setSelectedItems] = useState<SelectableItem[]>([]);
      const [changeHistory, setChangeHistory] = useState<
        { hasSelectAll: boolean; itemCount: number }[]
      >([]);

      const handleChange = (data: SelectableItemsChange) => {
        const dataItems = data.selectedItems ?? [];
        const hasSelectAll = dataItems.some((item) => item.isSelectAll);
        setChangeHistory((prev) => [
          ...prev,
          {
            hasSelectAll,
            itemCount: dataItems.length,
          },
        ]);
        setSelectedItems(dataItems);
      };

      return (
        <>
          <MultiSelect
            id="controlled-test"
            label="Controlled test"
            items={items}
            selectedItems={selectedItems}
            onChange={handleChange}
            itemToString={({ text }) => text}
          />
          <div data-testid="change-history">
            {changeHistory.map((change, idx) => (
              <div key={idx} data-testid={`change-${idx}`}>
                {`Change ${idx}: hasSelectAll=${change.hasSelectAll}, count=${change.itemCount}`}
              </div>
            ))}
          </div>
          <Button
            onClick={() => {
              const allSelectableItems = items.filter((i) => !i.isSelectAll);
              setSelectedItems(allSelectableItems);
            }}>
            External Select All
          </Button>
        </>
      );
    };

    render(<ControlledComponent />);

    const combobox = screen.getByRole('combobox');
    await userEvent.click(combobox);

    // Click "All roles" from dropdown
    await userEvent.click(screen.getByText('All roles'));

    await waitFor(() => {
      const change0 = screen.getByTestId('change-0');
      expect(change0).toHaveTextContent(
        'Change 0: hasSelectAll=false, count=3'
      );
    });

    // Click external button
    await userEvent.click(screen.getByText('External Select All'));

    await userEvent.click(combobox);
    const options = screen.getAllByRole('option');

    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
    expect(options[3]).toHaveAttribute('aria-selected', 'true');

    // Deselect all
    await userEvent.click(screen.getByText('All roles'));

    await waitFor(() => {
      const change1 = screen.getByTestId('change-1');
      expect(change1).toHaveTextContent(
        'Change 1: hasSelectAll=false, count=0'
      );
    });
  });

  it('should prioritize disabled over readOnly when both are true', () => {
    render(
      <MultiSelect
        id="multiselect"
        items={mockProps.items}
        titleText="MultiSelect label"
        disabled={true}
        readOnly={true}
      />
    );

    const button = screen.getByRole('combobox');
    expect(button).toHaveAttribute('disabled', '');
    expect(button.disabled).toBe(true);
    expect(button).not.toHaveAttribute('aria-readonly');
  });
});

// The v12 connected-fill and focus-ring styles select on this markup, so
// these tests guard the DOM contract the Sass depends on. jsdom cannot
// evaluate `:has()` or focus rings, so the visual result is covered by e2e.
describe('MultiSelect menu item markup used by connected-fill styles', () => {
  const items = [
    ...generateItems(4, generateGenericItem),
    { ...generateGenericItem(4), disabled: true },
    generateGenericItem(5),
  ];
  const isSelected = (option) => option.classList.contains(activeClass);
  const activeClass = `${prefix}--list-box__menu-item--active`;
  const highlightedClass = `${prefix}--list-box__menu-item--highlighted`;
  const optionClass = `${prefix}--list-box__menu-item__option`;

  // `fixed` keeps options in place; the default would float selected items to
  // the top and make positional assertions meaningless
  const renderOpen = async (props) => {
    render(
      <MultiSelect
        id="test"
        label="test-label"
        items={items}
        selectionFeedback="fixed"
        {...props}
      />
    );
    await waitForPosition();
    await userEvent.click(screen.getByRole('combobox'));
    return screen.getAllByRole('option');
  };

  it('should render the options as adjacent siblings of one list', async () => {
    const options = await renderOpen();

    expect(options).toHaveLength(items.length);
    options.forEach((option) => {
      expect(option.parentElement).toBe(options[0].parentElement);
      expect(option).toHaveClass(`${prefix}--list-box__menu-item`);
    });
  });

  it('should wrap the option content in a direct child that can own the focus ring', async () => {
    const options = await renderOpen();

    options.forEach((option) => {
      expect(option.firstElementChild).toHaveClass(optionClass);
      expect(option.children).toHaveLength(1);
    });
  });

  it('should only mark selected options as active', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[0], items[1], items[2], items[5]],
    });

    expect(options.map(isSelected)).toEqual([
      true,
      true,
      true,
      false,
      false,
      true,
    ]);
    options.forEach((option, index) => {
      expect(option).toHaveAttribute(
        'aria-selected',
        String(isSelected(option))
      );
      expect(index).toBeLessThan(items.length);
    });
  });

  it('should mark a disabled option with the disabled attribute and never as active', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[3]],
    });

    expect(options[4]).toHaveAttribute('disabled');
    expect(options[4]).not.toHaveClass(activeClass);
    expect(options[3]).not.toHaveAttribute('disabled');
  });

  it('should add an active neighbour when an option joins a selected group', async () => {
    const options = await renderOpen({ initialSelectedItems: [items[0]] });

    expect(options.map(isSelected)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);

    await userEvent.click(options[1]);

    expect(options.map(isSelected)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it('should split a selected group when its middle option is deselected', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[0], items[1], items[2]],
    });

    expect(options.map(isSelected).slice(0, 3)).toEqual([true, true, true]);

    await userEvent.click(options[1]);

    expect(options.map(isSelected).slice(0, 3)).toEqual([true, false, true]);
  });

  it('should keep every option selected and in place after "select all"-style full selection', async () => {
    const selectable = items.filter((item) => !item.disabled);
    const options = await renderOpen({ initialSelectedItems: selectable });

    expect(options.map(isSelected)).toEqual([
      true,
      true,
      true,
      true,
      false,
      true,
    ]);
  });

  it('should highlight exactly one option at a time and keep selection on it', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[0], items[1]],
    });
    const highlighted = () =>
      options.filter((option) => option.classList.contains(highlightedClass));

    await userEvent.keyboard('[ArrowDown]');
    const [first] = highlighted();
    expect(highlighted()).toHaveLength(1);

    await userEvent.keyboard('[ArrowDown]');
    const [second] = highlighted();
    expect(highlighted()).toHaveLength(1);
    expect(second).not.toBe(first);
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-activedescendant',
      second.id
    );

    // Moving the highlight never changes which options are selected
    expect(options.map(isSelected).slice(0, 3)).toEqual([true, true, false]);
  });

  it('should keep the focused option highlighted after toggling it with the keyboard', async () => {
    const options = await renderOpen();
    const combobox = screen.getByRole('combobox');

    await userEvent.keyboard('[ArrowDown]');
    await userEvent.keyboard('[Enter]');

    expect(options[0]).toHaveClass(activeClass, highlightedClass);
    expect(combobox).toHaveAttribute('aria-activedescendant', options[0].id);
    expect(combobox).toHaveFocus();

    await userEvent.keyboard('[Enter]');

    expect(options[0]).not.toHaveClass(activeClass);
    expect(options[0]).toHaveClass(highlightedClass);
    expect(combobox).toHaveAttribute('aria-activedescendant', options[0].id);
  });

  it('should not move the highlight onto a disabled option when arrowing past it', async () => {
    const options = await renderOpen();

    await userEvent.keyboard('[ArrowDown]'.repeat(4));
    expect(options[3]).toHaveClass(highlightedClass);

    await userEvent.keyboard('[ArrowDown]');
    expect(options[4]).not.toHaveClass(highlightedClass);
    expect(options[5]).toHaveClass(highlightedClass);
  });

  it('should render the same option markup in the inline variant', async () => {
    const options = await renderOpen({
      type: 'inline',
      initialSelectedItems: [items[0], items[1]],
    });

    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).toHaveClass(`${prefix}--list-box--inline`);
    expect(options.map(isSelected).slice(0, 3)).toEqual([true, true, false]);
    options.forEach((option) => {
      expect(option.firstElementChild).toHaveClass(optionClass);
    });
  });
});
