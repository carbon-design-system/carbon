/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import React, { StrictMode, useState, type ComponentProps } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useCombobox } from 'downshift';
import userEvent from '@testing-library/user-event';
import { FilterableMultiSelect } from '../';
import {
  assertMenuOpen,
  assertMenuClosed,
  findMenuIconNode,
  generateItems,
  generateGenericItem,
} from '../../ListBox/test-helpers';
import { AILabel } from '../../AILabel';

const prefix = 'cds';

type SelectAllItem = {
  label: string;
  isSelectAll?: boolean;
  disabled?: boolean;
};

type Item = ReturnType<typeof generateGenericItem>;

const waitForPosition = () => act(async () => {});

const openMenu = async () => {
  await userEvent.click(screen.getByRole('combobox'));
};

describe('FilterableMultiSelect', () => {
  type MockProps = Pick<
    ComponentProps<typeof FilterableMultiSelect<Item>>,
    'id' | 'disabled' | 'items' | 'initialSelectedItems' | 'placeholder'
  > & {
    onChange: ReturnType<typeof jest.fn>;
    onMenuChange: ReturnType<typeof jest.fn>;
  };
  let mockProps: MockProps;

  beforeEach(() => {
    mockProps = {
      id: 'test-filterable-multiselect',
      disabled: false,
      items: generateItems(5, generateGenericItem),
      initialSelectedItems: [],
      onChange: jest.fn(),
      onMenuChange: jest.fn(),
      placeholder: 'Placeholder...',
    };
  });

  it('should throw for interactive content in titleText', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      expect(() => {
        render(
          <FilterableMultiSelect
            {...mockProps}
            titleText={
              <>
                FilterableMultiselect title <button type="button">Help</button>
              </>
            }
          />
        );
      }).toThrow(
        'The FilterableMultiSelect component `titleText` prop must have no interactive content'
      );

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Error: The FilterableMultiSelect component `titleText` prop must have no interactive content'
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
        <FilterableMultiSelect
          {...mockProps}
          titleText={
            <>
              FilterableMultiselect title
              <span>additional title content</span>
            </>
          }
        />
      );
    }).not.toThrow();
  });

  it('should display all items when the menu is open', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await openMenu();
    expect(screen.getAllByRole('option').length).toBe(mockProps.items.length);
  });

  it('should call `onMenuChange` when the user clicks on the combobox', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await userEvent.click(screen.getByRole('combobox'));
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);
  });

  it('should call `onMenuChange` when the user clicks on the screen', async () => {
    render(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    await userEvent.click(document.body);
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(false);
  });

  it('should not be interactive if readonly', async () => {
    const items = generateItems(4, generateGenericItem);
    const { container } = render(
      <FilterableMultiSelect
        id="test"
        readOnly={true}
        titleText="test-label"
        items={items}
      />
    );
    await waitForPosition();

    await userEvent.click(screen.getByRole('combobox'));

    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
      container.querySelector('[aria-expanded="true"][aria-haspopup="listbox"]')
    ).toBeFalsy();
  });

  it('should display helper text instead of warning when disabled', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        disabled
        warn
        warnText="Warning message"
        helperText="Helper text"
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
      <FilterableMultiSelect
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
      <FilterableMultiSelect
        {...mockProps}
        disabled
        invalid
        invalidText="Invalid message"
        helperText="Helper text"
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
      <FilterableMultiSelect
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

  it('should initially have the menu open when open prop is provided', async () => {
    render(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    assertMenuOpen(mockProps);
  });

  it('should call `onMenuChange` when open prop is provided', async () => {
    render(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);
  });

  it('should open the menu with a down arrow', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const menuIconNode = findMenuIconNode();

    await userEvent.type(menuIconNode, '{arrowdown}');
    expect(screen.getAllByRole('option').length).toBe(mockProps.items.length);
  });

  it('should call `onMenuChange` when the user types a down arrow', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const menuIconNode = findMenuIconNode();
    await userEvent.type(menuIconNode, '{arrowdown}');
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);
  });

  it('should let the user toggle the menu by the menu icon', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await userEvent.click(findMenuIconNode());

    assertMenuOpen(mockProps);
    await userEvent.click(findMenuIconNode());

    assertMenuClosed();
  });

  it('should call `onMenuChange` when the user toggles the menu by the menu icon', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await userEvent.click(findMenuIconNode());
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);

    await userEvent.click(findMenuIconNode());
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(false);
  });

  it('should not close the menu after a user makes a selection', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await openMenu();

    await userEvent.click(screen.getAllByRole('option')[0]);

    assertMenuOpen(mockProps);
  });

  it('should filter a list of items by the input value', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await waitForPosition();

    await openMenu();
    expect(screen.getAllByRole('option').length).toBe(mockProps.items.length);

    await userEvent.type(screen.getByPlaceholderText('test'), '3');

    expect(screen.getAllByRole('option').length).toBe(1);
  });

  it('should call `onChange` with each update to selected items', async () => {
    render(<FilterableMultiSelect {...mockProps} selectionFeedback="top" />);
    await waitForPosition();

    await openMenu();

    // Select the first two items
    await userEvent.click(screen.getAllByRole('option')[0]);

    expect(mockProps.onChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [mockProps.items[0]],
    });

    await userEvent.click(screen.getAllByRole('option')[1]);

    expect(mockProps.onChange).toHaveBeenCalledTimes(2);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [mockProps.items[0], mockProps.items[1]],
    });

    // Un-select the next two items
    await userEvent.click(screen.getAllByRole('option')[0]);
    expect(mockProps.onChange).toHaveBeenCalledTimes(3);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [mockProps.items[0]],
    });

    await userEvent.click(screen.getAllByRole('option')[0]);
    expect(mockProps.onChange).toHaveBeenCalledTimes(4);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [],
    });
  });

  it('should support selecting items from multiple instances with the same id', async () => {
    const user = userEvent.setup();
    const firstOnChange = jest.fn();
    const secondOnChange = jest.fn();

    render(
      <>
        <FilterableMultiSelect
          {...mockProps}
          id="shared-filterable-multiselect"
          titleText="Filterable MultiSelect"
          onChange={firstOnChange}
        />
        <FilterableMultiSelect
          {...mockProps}
          id="shared-filterable-multiselect"
          titleText="Filterable MultiSelect"
          onChange={secondOnChange}
        />
      </>
    );
    await waitForPosition();

    const comboboxes = screen.getAllByRole('combobox');
    const controls = comboboxes.map((combobox) => {
      const listBox = combobox.closest(`.${prefix}--list-box`);
      if (!listBox) {
        throw new Error('Unable to find the list box.');
      }
      const toggleButton = listBox.querySelector(
        'button[id$="-toggle-button"]'
      );
      const menu = listBox.querySelector('[role="listbox"]');
      const label = document.querySelector(`label[for="${combobox.id}"]`);
      if (!toggleButton || !menu || !label) {
        throw new Error('Unable to find generated list box controls.');
      }

      return {
        listBox,
        combobox,
        toggleButton,
        menu,
        label,
      };
    });
    const generatedIds = controls.flatMap(
      ({ combobox, toggleButton, menu, label }) => [
        combobox.id,
        toggleButton.id,
        menu.id,
        label.id,
      ]
    );

    expect(new Set(generatedIds).size).toBe(generatedIds.length);
    controls.forEach(({ listBox, combobox, toggleButton, menu, label }) => {
      expect(listBox).toHaveAttribute('id', 'shared-filterable-multiselect');
      expect(label).toHaveAttribute('for', combobox.id);
      expect(combobox.id).toBe(label.getAttribute('for'));
      expect(toggleButton).toHaveAttribute('aria-controls', menu.id);
    });

    await user.click(comboboxes[1]);
    expect(comboboxes[1]).toHaveAttribute('aria-controls', controls[1].menu.id);
    await user.click(screen.getAllByRole('option')[0]);

    expect(firstOnChange).not.toHaveBeenCalled();
    expect(secondOnChange).toHaveBeenCalledWith({
      selectedItems: [mockProps.items[0]],
    });
  });

  it('should let items stay at their position after selecting', async () => {
    render(<FilterableMultiSelect {...mockProps} selectionFeedback="fixed" />);
    await waitForPosition();

    await openMenu();

    // Select the first two items
    await userEvent.click(screen.getAllByRole('option')[1]);

    expect(mockProps.onChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [mockProps.items[1]],
    });

    await userEvent.click(screen.getAllByRole('option')[1]);

    expect(mockProps.onChange).toHaveBeenCalledTimes(2);
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [],
    });
  });

  it('should not clear input value after a user makes a selection', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await waitForPosition();

    await openMenu();

    await userEvent.type(screen.getByPlaceholderText('test'), '3');

    await userEvent.click(screen.getAllByRole('option')[0]);

    expect(screen.getByPlaceholderText('test')).toHaveDisplayValue('3');
  });

  it('should clear input value when clicking on cross button', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await openMenu();

    await userEvent.type(screen.getByPlaceholderText('test'), '3');

    const clearButton = screen.getByRole('button', {
      name: 'Clear selected item',
    });
    await userEvent.click(clearButton);

    expect(screen.getByPlaceholderText('test')).toHaveDisplayValue('');
  });

  it('should move focus to the clear input button while it is pressed', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await openMenu();

    await userEvent.type(screen.getByPlaceholderText('test'), '3');

    const clearButton = screen.getByRole('button', {
      name: 'Clear selected item',
    });
    fireEvent.mouseDown(clearButton);

    expect(clearButton).toHaveFocus();
    expect(screen.getByPlaceholderText('test')).toHaveDisplayValue('3');
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('should return focus to the input after clearing the input value', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await openMenu();

    await userEvent.type(screen.getByPlaceholderText('test'), '3');

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear selected item' })
    );

    expect(screen.getByPlaceholderText('test')).toHaveDisplayValue('');
    expect(screen.getByPlaceholderText('test')).toHaveFocus();
  });

  it('should clear the input value when focus moves elsewhere', async () => {
    render(
      <>
        <FilterableMultiSelect {...mockProps} placeholder="test" />
        <button type="button">outside</button>
      </>
    );
    await openMenu();

    await userEvent.type(screen.getByPlaceholderText('test'), '3');
    await userEvent.click(screen.getByRole('button', { name: 'outside' }));

    expect(screen.getByPlaceholderText('test')).toHaveDisplayValue('');
  });

  it('should clear the input value when focus leaves without a related target', async () => {
    render(<FilterableMultiSelect {...mockProps} placeholder="test" />);
    await openMenu();

    const input = screen.getByPlaceholderText('test');
    await userEvent.type(input, '3');
    act(() => {
      input.blur();
    });

    expect(input).toHaveDisplayValue('');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('should respect slug prop', async () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <FilterableMultiSelect {...mockProps} slug={<AILabel />} />
    );
    await waitForPosition();

    expect(container.firstChild).toHaveClass(
      `${prefix}--list-box__wrapper--slug`
    );
    spy.mockRestore();
  });

  it('should respect decorator prop', async () => {
    const { container } = render(
      <FilterableMultiSelect {...mockProps} decorator={<AILabel />} />
    );
    await waitForPosition();

    expect(container.firstChild).toHaveClass(
      `${prefix}--list-box__wrapper--decorator`
    );
  });

  it('should preserve the listbox wrapper id', async () => {
    render(<FilterableMultiSelect {...mockProps} id="custom-id" />);
    await waitForPosition();

    expect(document.querySelector(`.${prefix}--list-box`)).toHaveAttribute(
      'id',
      'custom-id'
    );
  });

  it('should render with initial selected items', async () => {
    const initialSelectedItems = [mockProps.items[0], mockProps.items[1]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    expect(
      screen.getAllByRole('button', { name: 'Clear selected items' })
    ).toHaveLength(1);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should handle disabled state', async () => {
    render(<FilterableMultiSelect {...mockProps} disabled={true} />);
    await waitForPosition();

    expect(screen.getByRole('combobox')).toBeDisabled();
    await userEvent.click(screen.getByRole('combobox'));
    assertMenuClosed();
  });

  it('should handle invalid state', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        invalid={true}
        invalidText="Invalid selection"
      />
    );
    await waitForPosition();

    expect(screen.getByText('Invalid selection')).toBeInTheDocument();
    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).toHaveClass(`${prefix}--multi-select--invalid`);
  });

  it('should handle warning state', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        warn={true}
        warnText="Warning message"
      />
    );
    await waitForPosition();

    expect(screen.getByText('Warning message')).toBeInTheDocument();
    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).not.toHaveClass(`${prefix}--multi-select--invalid`);
  });

  it('should call onInputValueChange when typing', async () => {
    const onInputValueChange = jest.fn();
    render(
      <FilterableMultiSelect
        {...mockProps}
        onInputValueChange={onInputValueChange}
      />
    );
    await waitForPosition();

    await openMenu();
    await userEvent.type(screen.getByRole('combobox'), 'test');

    expect(onInputValueChange).toHaveBeenCalledTimes(4);
    expect(onInputValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ inputValue: 'test' })
    );
  });

  it('should support items filtered by an external search', async () => {
    const externallyFilteredItems = [
      { id: 'external-result', label: 'Server result', value: -1 },
    ];

    function CustomSearchMultiSelect() {
      const [items, setItems] = useState(mockProps.items);

      return (
        <FilterableMultiSelect
          {...mockProps}
          items={items}
          filterItems={(items) => [...items]}
          onInputValueChange={({ inputValue }) => {
            if (inputValue === 'remote') {
              setItems(externallyFilteredItems);
            }
          }}
        />
      );
    }

    render(<CustomSearchMultiSelect />);
    await waitForPosition();

    await openMenu();
    await userEvent.type(screen.getByRole('combobox'), 'remote');

    expect(screen.getByText('Server result')).toBeInTheDocument();
    expect(screen.queryByText('Item 0')).not.toBeInTheDocument();
  });

  it('should call onInputValueChange with empty string when clear button is clicked', async () => {
    const onInputValueChange = jest.fn();
    render(
      <FilterableMultiSelect
        {...mockProps}
        placeholder="test"
        onInputValueChange={onInputValueChange}
      />
    );
    await waitForPosition();

    const input = screen.getByPlaceholderText('test');

    await openMenu();
    await userEvent.type(input, 'abc');
    expect(input).toHaveDisplayValue('abc');

    onInputValueChange.mockClear();

    const clearButton = screen.getByRole('button', {
      name: 'Clear selected item',
    });
    await userEvent.click(clearButton);

    expect(input).toHaveDisplayValue('');
    expect(onInputValueChange).toHaveBeenCalledWith({
      inputValue: '',
      type: useCombobox.stateChangeTypes.FunctionSetInputValue,
    });
    expect(onInputValueChange).toHaveBeenCalledTimes(1);
  });

  it('should clear all selections when clicking clear all button', async () => {
    const initialSelectedItems = [mockProps.items[0], mockProps.items[1]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear selected items' })
    );

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should handle different sizes', async () => {
    const { rerender } = render(
      <FilterableMultiSelect {...mockProps} size="sm" />
    );
    await waitForPosition();

    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).toHaveClass(`${prefix}--list-box--sm`);

    rerender(<FilterableMultiSelect {...mockProps} size="lg" />);
    await waitForPosition();

    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).toHaveClass(`${prefix}--list-box--lg`);
  });

  it('should handle selectionFeedback prop', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        selectionFeedback="top-after-reopen"
      />
    );
    await waitForPosition();

    await openMenu();
    await userEvent.click(screen.getAllByRole('option')[2]);
    await userEvent.click(findMenuIconNode());
    await openMenu();

    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Item 2');
  });

  it('should handle custom itemToString prop', async () => {
    const customItemToString: NonNullable<
      ComponentProps<typeof FilterableMultiSelect<Item>>['itemToString']
    > = (item) => (item ? `Custom ${item.label}` : '');
    render(
      <FilterableMultiSelect {...mockProps} itemToString={customItemToString} />
    );
    await waitForPosition();

    await openMenu();

    expect(screen.getByText('Custom Item 0')).toBeInTheDocument();
  });

  it('should handle custom compareItems prop', async () => {
    const customCompareItems: NonNullable<
      ComponentProps<typeof FilterableMultiSelect<Item>>['compareItems']
    > = (a, b) => b.localeCompare(a);
    render(
      <FilterableMultiSelect {...mockProps} compareItems={customCompareItems} />
    );
    await waitForPosition();

    await openMenu();

    const options = screen.getAllByRole('option');
    expect(options.map(({ textContent }) => textContent)).toEqual([
      'Item 4',
      'Item 3',
      'Item 2',
      'Item 1',
      'Item 0',
    ]);
  });

  it('should handle autoAlign prop', async () => {
    // The shared Jest setup stubs out floating-ui positioning. This test
    // asserts on the computed size, so it needs the real hook.
    const useFloatingSpy = jest
      .spyOn(jest.requireMock('@floating-ui/react'), 'useFloating')
      .mockImplementation(jest.requireActual('@floating-ui/react').useFloating);

    try {
      const { container } = render(
        <FilterableMultiSelect {...mockProps} autoAlign />
      );
      await waitForPosition();

      expect(container.firstChild).toHaveClass(`${prefix}--autoalign`);

      await openMenu();
      await waitForPosition();

      const menu = screen.getByRole('listbox', { hidden: true });
      expect(menu.style.maxHeight).toBe('0px');
    } finally {
      useFloatingSpy.mockRestore();
    }
  });

  it('should handle inline type', async () => {
    const { container } = render(
      <FilterableMultiSelect {...mockProps} type="inline" />
    );
    await waitForPosition();

    expect(container.firstChild).toHaveClass(
      `${prefix}--multi-select__wrapper--inline`
    );
  });

  it('should render helperText with value 0', async () => {
    render(<FilterableMultiSelect {...mockProps} helperText={0} />);
    await waitForPosition();

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should not render helperText when helperText is an empty string', async () => {
    const { container } = render(
      <FilterableMultiSelect {...mockProps} helperText="" />
    );
    await waitForPosition();

    expect(
      container.querySelector(`.${prefix}--form__helper-text`)
    ).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).not.toHaveAttribute(
      'aria-describedby'
    );
  });

  it('should handle hideLabel prop', async () => {
    render(
      <FilterableMultiSelect {...mockProps} titleText="Test Title" hideLabel />
    );
    await waitForPosition();

    expect(screen.getByText('Test Title')).toHaveClass(
      `${prefix}--visually-hidden`
    );
  });

  it('should handle custom filterItems function', async () => {
    const customFilterItems = jest.fn<
      NonNullable<
        ComponentProps<typeof FilterableMultiSelect<Item>>['filterItems']
      >
    >((items) => items.filter((item) => item.label.includes('2')));
    render(
      <FilterableMultiSelect {...mockProps} filterItems={customFilterItems} />
    );
    await waitForPosition();

    await openMenu();
    await userEvent.type(screen.getByRole('combobox'), '2');

    expect(customFilterItems).toHaveBeenCalled();
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('should handle custom sortItems function', async () => {
    const customSortItems = jest.fn<
      NonNullable<
        ComponentProps<typeof FilterableMultiSelect<Item>>['sortItems']
      >
    >((items) => [...items].sort((a, b) => b.label.localeCompare(a.label)));
    render(
      <FilterableMultiSelect {...mockProps} sortItems={customSortItems} />
    );
    await waitForPosition();

    await openMenu();

    expect(customSortItems).toHaveBeenCalled();
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveTextContent('Item 4');
    expect(options[4]).toHaveTextContent('Item 0');
  });

  it('should handle helperText prop', async () => {
    render(
      <FilterableMultiSelect {...mockProps} helperText="This is helper text" />
    );
    await waitForPosition();

    expect(screen.getByText('This is helper text')).toHaveClass(
      `${prefix}--form__helper-text`
    );
  });

  it('should not apply aria-describedby helper text in invalid state', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        helperText="This is helper text"
        invalid
        invalidText="Something went wrong"
      />
    );
    await waitForPosition();

    const input = screen.getByRole('combobox');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should not apply aria-describedby helper text in warn state', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        helperText="This is helper text"
        warn
        warnText="Something might go wrong"
      />
    );
    await waitForPosition();

    const input = screen.getByRole('combobox');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(screen.getByText('Something might go wrong')).toBeInTheDocument();
  });

  it('should handle itemToElement prop', async () => {
    const items = [{ text: 'test-item' }];

    render(
      <FilterableMultiSelect
        id="custom-id"
        titleText="test-label"
        items={items}
        itemToString={(item) => (item ? item.text : '')}
        itemToElement={(item) => (
          <span className="test-element" data-testid="custom-id-item">
            {item.text}{' '}
            <span role="img" aria-label="fire">
              {' '}
              🔥
            </span>
          </span>
        )}
      />
    );
    await waitForPosition();

    await openMenu();

    expect(screen.getAllByTestId('custom-id-item')).toHaveLength(1);
    expect(screen.getByText('test-item')).toBeInTheDocument();
  });

  it('should handle custom translateWithId', async () => {
    const translateWithId = jest.fn((id) => `Custom ${id}`);
    render(
      <FilterableMultiSelect {...mockProps} translateWithId={translateWithId} />
    );
    await waitForPosition();

    await openMenu();
    expect(translateWithId).toHaveBeenCalled();
    expect(screen.getByTitle('Custom close.menu')).toBeInTheDocument();
  });

  it('should handle keyboard navigation', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const input = screen.getByRole('combobox');
    await userEvent.type(input, '{arrowdown}');
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);

    await userEvent.keyboard('[Enter]');
    expect(screen.getAllByRole('option')[0]).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await userEvent.type(input, '{escape}');
    assertMenuClosed();
  });

  it('should handle clearInputValue function', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await openMenu();
    await userEvent.type(screen.getByRole('combobox'), 'test');
    expect(screen.getByRole('combobox')).toHaveValue('test');

    const clearButton = screen.getByRole('button', {
      name: 'Clear selected item',
    });
    await userEvent.click(clearButton);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('should handle selectionFeedback prop with "fixed" value', async () => {
    render(<FilterableMultiSelect {...mockProps} selectionFeedback="fixed" />);
    await waitForPosition();

    await openMenu();
    await userEvent.click(screen.getAllByRole('option')[2]);
    await userEvent.click(findMenuIconNode());
    await openMenu();

    const options = screen.getAllByRole('option');
    expect(options[2]).toHaveTextContent('Item 2');
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('should call onMenuChange when menu is opened and closed via keyboard', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const input = screen.getByRole('combobox');
    await userEvent.type(input, '{arrowdown}');
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);

    await userEvent.type(input, '{escape}');
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(false);
  });

  it('should respect changes to the open prop over time', async () => {
    const { rerender } = render(
      <FilterableMultiSelect {...mockProps} open={false} />
    );
    await waitForPosition();
    assertMenuClosed();

    rerender(<FilterableMultiSelect {...mockProps} open={true} />);
    await waitForPosition();
    assertMenuOpen(mockProps);

    rerender(<FilterableMultiSelect {...mockProps} open={false} />);
    await waitForPosition();
    assertMenuClosed();
  });

  it('should not log render phase update warnings for controlled open changes in StrictMode', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const { rerender } = render(
        <StrictMode>
          <FilterableMultiSelect {...mockProps} open={false} />
        </StrictMode>
      );
      await waitForPosition();

      rerender(
        <StrictMode>
          <FilterableMultiSelect {...mockProps} open />
        </StrictMode>
      );
      await waitForPosition();

      rerender(
        <StrictMode>
          <FilterableMultiSelect {...mockProps} open={false} />
        </StrictMode>
      );
      await waitForPosition();

      const errors = errorSpy.mock.calls.flat().join(' ');

      expect(errors).not.toContain(
        'Cannot update a component while rendering a different component'
      );
      expect(errors).not.toContain('Too many re-renders');
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('should have proper aria attributes for accessibility', async () => {
    render(<FilterableMultiSelect {...mockProps} titleText="Test Title" />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-haspopup', 'listbox');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(combobox);

    expect(combobox).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('should render properly with an empty items array', async () => {
    render(<FilterableMultiSelect {...mockProps} items={[]} />);
    await waitForPosition();

    await userEvent.click(screen.getByRole('combobox'));

    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('should handle rapid selection and deselection of items', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await userEvent.click(screen.getByRole('combobox'));

    const options = screen.getAllByRole('option');

    // Rapidly select and deselect items
    await userEvent.click(options[0]);
    await userEvent.click(options[1]);
    await userEvent.click(options[0]);
    await userEvent.click(options[2]);
    await userEvent.click(options[1]);

    expect(mockProps.onChange).toHaveBeenCalledTimes(5);
    expect(mockProps.onChange).toHaveBeenLastCalledWith({
      selectedItems: [mockProps.items[2]],
    });
  });

  it('should update input value but not clear selection on Delete key press', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'test');
    await userEvent.keyboard('{Delete}');

    expect(input).toHaveValue();
    expect(mockProps.onChange).not.toHaveBeenCalled(); // Selection should remain unchanged
  });

  it('should clear selection when the clear selection button is clicked', async () => {
    const user = userEvent.setup();
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    const clearButton = screen.getByRole('button', {
      name: 'Clear selected item',
    });
    await user.click(clearButton);

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should handle multiple item selection and removal', async () => {
    const user = userEvent.setup();
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    // Select multiple items
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Item 0'));
    await user.click(screen.getByText('Item 1'));

    expect(mockProps.onChange).toHaveBeenLastCalledWith({
      selectedItems: [mockProps.items[0], mockProps.items[1]],
    });

    // Remove all selected items
    const clearButton = screen.getByRole('button', {
      name: 'Clear selected items',
    });
    await user.click(clearButton);

    expect(mockProps.onChange).toHaveBeenLastCalledWith({ selectedItems: [] });
  });

  it('should clear selection when Backspace is pressed on selected item (SelectedItemKeyDownBackspace)', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    // Get the selected item element (the tag/chip showing the selection)
    const selectionElement = screen.getByLabelText('Clear selected item');
    await userEvent.type(selectionElement, '{Backspace}');

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should clear selection when Delete is pressed on selected item (SelectedItemKeyDownDelete)', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    const selectionElement = screen.getByLabelText('Clear selected item');
    await userEvent.type(selectionElement, '{Delete}');

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should clear selection when Backspace is pressed in dropdown (DropdownKeyDownBackspace)', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    const user = userEvent.setup();

    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    // First click to open dropdown
    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    // Select the item to ensure it's in focus
    await user.click(screen.getByText('Item 0'));

    // Press backspace in the input
    await user.type(combobox, '{Backspace}', { skipClick: true });

    // Verify that onChange was called with empty selection
    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [],
    });
  });

  it('should clear selection when removal function is triggered (FunctionRemoveSelectedItem)', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    const clearButton = screen.getByLabelText('Clear selected item');
    await userEvent.click(clearButton);

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should clear selection when Backspace is pressed in dropdown with multiple selections', async () => {
    const initialSelectedItems = [mockProps.items[0], mockProps.items[1]];
    const user = userEvent.setup();

    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
        selectedItems={initialSelectedItems} // Add this to ensure controlled behavior
      />
    );
    await waitForPosition();

    const combobox = screen.getByRole('combobox');

    // First focus the input
    await user.tab(); // Focus into the component

    // Ensure we have the initial selections
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(combobox).toHaveValue('');

    // Now trigger the backspace
    await user.keyboard('{Backspace}');

    // Check that the onChange was called with empty selection
    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should clear selection using keyboard navigation and Delete key', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    // Navigate to the selected item using Tab
    await userEvent.tab();
    await userEvent.keyboard('{Delete}');

    expect(mockProps.onChange).toHaveBeenCalledWith({ selectedItems: [] });
  });

  it('should clear selection when Delete is pressed in dropdown', async () => {
    const initialSelectedItems = [mockProps.items[0]];
    const user = userEvent.setup();

    render(
      <FilterableMultiSelect
        {...mockProps}
        initialSelectedItems={initialSelectedItems}
      />
    );
    await waitForPosition();

    await user.tab();

    await user.keyboard('{Delete}');

    expect(mockProps.onChange).toHaveBeenCalledWith({
      selectedItems: [],
    });
  });

  it('should handle focus on regular elements', async () => {
    const user = userEvent.setup();
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    // Regular focus should show focus state
    expect(combobox.closest(`.${prefix}--list-box`)).toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );
  });

  it('should maintain focus state appropriately when selecting items', async () => {
    const user = userEvent.setup();
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    await user.click(combobox);

    // Select an item
    const options = screen.getAllByRole('option');
    await user.click(options[0]);

    // Verify focus state is maintained after selection
    expect(combobox.closest(`.${prefix}--list-box`)).toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );
  });

  it('should call `onMenuChange` exactly once on mount when `open` prop is provided', async () => {
    render(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    expect(mockProps.onMenuChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);
  });

  it('should not re-trigger `onMenuChange` on re-render if `open` prop remains unchanged', async () => {
    const { rerender } = render(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    // Initially called once on mount.
    expect(mockProps.onMenuChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);

    // Rerender with the same open prop value.
    rerender(<FilterableMultiSelect {...mockProps} open />);
    await waitForPosition();

    // The callback should not be called again.
    expect(mockProps.onMenuChange).toHaveBeenCalledTimes(1);
  });

  it('should not call `onMenuChange` on mount when uncontrolled', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    // Since uncontrolled mode only fires on interactions, expect no call on
    // mount.
    expect(mockProps.onMenuChange).not.toHaveBeenCalled();
  });

  it('should call `onMenuChange` when user interactions trigger state changes', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    // Open the menu by clicking the combobox.
    await userEvent.click(screen.getByRole('combobox'));
    expect(mockProps.onMenuChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(true);
    mockProps.onMenuChange.mockClear();

    // Close the menu by clicking outside of it.
    await userEvent.click(document.body);
    expect(mockProps.onMenuChange).toHaveBeenCalledTimes(1);
    expect(mockProps.onMenuChange).toHaveBeenCalledWith(false);
  });

  it('passes inputProps to the input element', async () => {
    render(
      <FilterableMultiSelect
        id="test-combo"
        items={[{ label: 'Item 1' }]}
        itemToString={(item) => item?.label ?? ''}
        inputProps={{
          maxLength: 10,
          placeholder: 'Type here',
          'aria-label': 'Choose an item',
          'aria-controls': 'test-combo__menu',
          tabIndex: 0,
          type: 'text',
        }}
      />
    );
    const input = screen.getByPlaceholderText('Type here');
    const menu = screen.getByRole('listbox', { hidden: true });
    const attributes = Array.from(input.attributes).reduce(
      (acc, { name, value }) => ({ ...acc, [name]: value }),
      {}
    );

    expect(input).toBeInTheDocument();
    expect(attributes).toEqual({
      'aria-activedescendant': '',
      'aria-autocomplete': 'list',
      'aria-controls': menu.id,
      'aria-expanded': 'false',
      'aria-haspopup': 'listbox',
      'aria-label': 'Choose an item',
      autocomplete: 'off',
      class: 'cds--text-input cds--text-input--empty',
      id: expect.stringMatching(/^test-combo-id-.+-input$/),
      maxlength: '10',
      placeholder: 'Type here',
      role: 'combobox',
      tabindex: '0',
      type: 'text',
      value: '',
    });
  });

  it('should lose focus in one click after interacting with menu items', async () => {
    const user = userEvent.setup();
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    const combobox = screen.getByRole('combobox');

    // Open the menu
    await user.click(combobox);
    assertMenuOpen(mockProps);

    // Verify input is focused
    expect(combobox.closest(`.${prefix}--list-box`)).toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );

    // Interact with menu items (click on an option to select it)
    const options = screen.getAllByRole('option');
    await user.click(options[0]);

    // Verify menu is still open and input is still focused after selection
    assertMenuOpen(mockProps);
    expect(combobox.closest(`.${prefix}--list-box`)).toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );

    // Click outside the component (simulate clicking on document body)
    await user.click(document.body);

    // Menu should close and component should lose focus in ONE click
    assertMenuClosed();
    expect(combobox.closest(`.${prefix}--list-box`)).not.toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );

    // Verify onMenuChange was called to close the menu
    expect(mockProps.onMenuChange).toHaveBeenLastCalledWith(false);
  });

  it('should not steal focus from TextInput after user interaction', async () => {
    const user = userEvent.setup();

    // Render both components in the same container
    render(
      <div>
        <FilterableMultiSelect {...mockProps} />
        <input type="text" data-testid="text-input" placeholder="Text input" />
      </div>
    );
    await waitForPosition();

    const multiselect = screen.getByRole('combobox');
    const textInput = screen.getByTestId('text-input');

    // Interact with FilterableMultiSelect
    await user.click(multiselect);
    assertMenuOpen(mockProps);

    // Select an item
    const options = screen.getAllByRole('option');
    await user.click(options[0]);

    // Click on TextInput to move focus
    await user.click(textInput);

    // Verify focus is on TextInput and stays there
    expect(textInput).toHaveFocus();

    // Type in TextInput to ensure focus is stable
    await user.type(textInput, 'test');
    expect(textInput).toHaveValue('test');
    expect(textInput).toHaveFocus();

    // Verify FilterableMultiSelect lost focus
    expect(multiselect.closest(`.${prefix}--list-box`)).not.toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );
    assertMenuClosed();
  });
  it('should close menu options when open the menu and click on it again', async () => {
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await openMenu();
    expect(screen.getAllByRole('option').length).toBe(mockProps.items.length);
    await openMenu();
    assertMenuClosed();
  });
  it('should focus when user open menu, select one item, unselect item and close the menu', async () => {
    const user = userEvent.setup();
    render(<FilterableMultiSelect {...mockProps} />);
    await waitForPosition();

    await openMenu();
    const options = screen.getAllByRole('option');
    expect(options.length).toBe(mockProps.items.length);
    await user.click(options[0]);
    expect(options[0].closest(`.${prefix}--list-box__menu-item`)).toHaveClass(
      `${prefix}--list-box__menu-item cds--list-box__menu-item--active cds--list-box__menu-item--highlighted`
    );
    act(() => {
      user.click(options[0]);
    });
    await openMenu();
    expect(
      screen.getByRole('combobox').closest(`.${prefix}--list-box`)
    ).toHaveClass(`${prefix}--multi-select--filterable--input-focused`);
    assertMenuClosed();
  });
  it('should remove focus styling when tabbing away from component', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <FilterableMultiSelect {...mockProps} />
        <button data-testid="other-button">Other Button</button>
      </div>
    );
    await waitForPosition();

    const combobox = screen.getByRole('combobox');
    const otherButton = screen.getByTestId('other-button');

    // Open the menu and verify focus styling is applied
    await user.click(combobox);
    assertMenuOpen(mockProps);
    expect(combobox.closest(`.${prefix}--list-box`)).toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );

    // Tab away to the other button
    await user.tab();
    expect(otherButton).toHaveFocus();

    // Verify focus styling is removed
    expect(combobox.closest(`.${prefix}--list-box`)).not.toHaveClass(
      `${prefix}--multi-select--filterable--input-focused`
    );
  });

  it('should render a "Select all" option at the top when enabled', async () => {
    render(
      <FilterableMultiSelect
        {...mockProps}
        items={[{ label: 'Select all', isSelectAll: true }, ...mockProps.items]}
      />
    );
    await waitForPosition();

    await openMenu();
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveTextContent('Select all');
  });

  it('should select every non-disabled item when "Select all" is clicked', async () => {
    const items: SelectAllItem[] = [
      { label: 'Select all', isSelectAll: true },
      ...generateItems(3, (i) => ({ label: `Item ${i}`, disabled: i === 2 })),
    ];
    render(
      <FilterableMultiSelect
        id={mockProps.id}
        items={items}
        onChange={mockProps.onChange}
      />
    );
    await waitForPosition();
    await openMenu();

    await userEvent.click(screen.getAllByRole('option')[0]);
    expect(mockProps.onChange).toHaveBeenLastCalledWith({
      selectedItems: [
        { label: 'Item 0', disabled: false },
        { label: 'Item 1', disabled: false },
      ],
    });
  });

  it('should clear every item when "Select all" is clicked if everything is already selected', async () => {
    const items = [
      { label: 'Select all', isSelectAll: true },
      ...generateItems(2, generateGenericItem),
    ];
    const initial = items.slice(1);
    render(
      <FilterableMultiSelect
        {...mockProps}
        items={items}
        initialSelectedItems={initial}
      />
    );
    await waitForPosition();
    await openMenu();

    await userEvent.click(screen.getAllByRole('option')[0]);
    expect(mockProps.onChange).toHaveBeenLastCalledWith({ selectedItems: [] });
  });

  it('should show the correct checkbox state (checked / indeterminate) on the "Select all" option', async () => {
    const items = [
      { label: 'Select all', isSelectAll: true },
      ...generateItems(3, generateGenericItem),
    ];
    render(<FilterableMultiSelect {...mockProps} items={items} />);
    await waitForPosition();
    await openMenu();

    const [selectAllOption, itemOption] = screen.getAllByRole('option');

    // initial state should be empty
    const checkbox = selectAllOption.querySelector('input[type="checkbox"]');
    expect(checkbox).toHaveProperty('indeterminate', false);
    expect(checkbox).toHaveProperty('checked', false);

    // select all items
    await userEvent.click(selectAllOption);
    expect(checkbox).toHaveProperty('checked', true);
    expect(checkbox).toHaveProperty('indeterminate', false);

    // clear selection
    await userEvent.click(selectAllOption);
    expect(checkbox).toHaveProperty('checked', false);
    expect(checkbox).toHaveProperty('indeterminate', false);

    // select one item
    await userEvent.click(itemOption);
    expect(checkbox).toHaveProperty('checked', false);
    expect(checkbox).toHaveProperty('indeterminate', true);
  });

  it('should update “Select all” checkbox state when filtering and then clearing the filter', async () => {
    const items = [
      { label: 'Select all', isSelectAll: true },
      ...generateItems(4, generateGenericItem),
    ];
    render(<FilterableMultiSelect {...mockProps} items={items} />);
    await waitForPosition();
    await openMenu();

    // filter for Item 2
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'Item 2');

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    const selectAllOption = options[0];
    const selectAllCheckbox = selectAllOption.querySelector(
      'input[type="checkbox"]'
    );

    // select all filtered (Item 2)
    await userEvent.click(selectAllOption);
    expect(selectAllCheckbox).toHaveProperty('checked', true);
    expect(selectAllCheckbox).toHaveProperty('indeterminate', false);

    // clear filter, now only one item shown is selected
    await userEvent.clear(input);
    expect(selectAllCheckbox).toHaveProperty('checked', false);
    expect(selectAllCheckbox).toHaveProperty('indeterminate', true);
  });

  it('should reflect external control actions for select all and clear', async () => {
    const items = [
      { label: 'Select all', isSelectAll: true },
      { label: 'Item 0' },
      { label: 'Item 1' },
      { label: 'Item 2' },
    ];

    const ControlledFilterableMultiSelect = () => {
      const [selectedItems, setSelectedItems] = useState<SelectAllItem[]>([]);
      return (
        <>
          <FilterableMultiSelect
            id="controlled-filterable"
            titleText="Controlled test"
            items={items}
            selectedItems={selectedItems}
            onChange={({ selectedItems }) => setSelectedItems(selectedItems)}
            itemToString={(item) => (item ? item.label : '')}
          />
          <button
            onClick={() =>
              setSelectedItems(items.filter((i) => !i.isSelectAll))
            }>
            External Select All
          </button>
          <button onClick={() => setSelectedItems([])}>External Clear</button>
        </>
      );
    };

    render(<ControlledFilterableMultiSelect />);

    // Trigger external select all
    await userEvent.click(screen.getByText('External Select All'));

    // Open dropdown to verify all items are selected
    const combobox = screen.getByRole('combobox');
    await userEvent.click(combobox);

    let selectAllCheckbox = screen
      .getAllByRole('option')[0]
      .querySelector('input[type="checkbox"]');
    expect(selectAllCheckbox).toHaveProperty('checked', true);

    // Trigger external clear
    await userEvent.click(screen.getByText('External Clear'));

    // Re-open dropdown to verify cleared state
    await userEvent.click(combobox);

    selectAllCheckbox = screen
      .getAllByRole('option')[0]
      .querySelector('input[type="checkbox"]');
    expect(selectAllCheckbox).toHaveProperty('checked', false);
    expect(selectAllCheckbox).toHaveProperty('indeterminate', false);

    // Ensure all individual items are unselected
    screen
      .getAllByRole('option')
      .slice(1)
      .forEach((opt) => expect(opt).toHaveAttribute('aria-selected', 'false'));
  });

  it('should prioritize disabled over readOnly when both are true', () => {
    const items = generateItems(5, generateGenericItem);
    render(
      <FilterableMultiSelect
        id="filterable-multiselect"
        items={items}
        itemToString={(item) => (item ? item.label : '')}
        titleText="FilterableMultiSelect label"
        disabled={true}
        readOnly={true}
      />
    );

    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('disabled', '');
    expect(input.disabled).toBe(true);
    expect(input.readOnly).toBe(false);
  });
});

// The v12 connected-fill and focus-ring styles select on this markup, so
// these tests guard the DOM contract the Sass depends on. jsdom cannot
// evaluate `:has()` or focus rings, so the visual result is covered by e2e.
describe('FilterableMultiSelect menu item markup used by connected-fill styles', () => {
  const items = [
    { id: 'item-0', text: 'Alpha one' },
    { id: 'item-1', text: 'Alpha two' },
    { id: 'item-2', text: 'Alpha three' },
    { id: 'item-3', text: 'Beta four' },
    { id: 'item-4', text: 'Beta five', disabled: true },
    { id: 'item-5', text: 'Beta six' },
  ];
  const activeClass = `${prefix}--list-box__menu-item--active`;
  const highlightedClass = `${prefix}--list-box__menu-item--highlighted`;
  const optionClass = `${prefix}--list-box__menu-item__option`;
  const isSelected = (option) => option.classList.contains(activeClass);
  const labels = (options) =>
    options.map((option) => option.getAttribute('aria-label'));

  // The default sort orders options alphabetically and floats selected items,
  // which would make positional assertions meaningless, so keep source order
  const renderOpen = async (props) => {
    render(
      <FilterableMultiSelect
        id="test"
        titleText="title"
        placeholder="Filter"
        items={items}
        itemToString={(item) => (item ? item.text : '')}
        selectionFeedback="fixed"
        sortItems={(list) => list}
        {...props}
      />
    );
    await waitForPosition();
    await openMenu();
    return screen.getAllByRole('option');
  };

  it('should render each option as a sibling wrapping a single focus-ring element', async () => {
    const options = await renderOpen();

    expect(options).toHaveLength(items.length);
    options.forEach((option) => {
      expect(option.parentElement).toBe(options[0].parentElement);
      expect(option.children).toHaveLength(1);
      expect(option.firstElementChild).toHaveClass(optionClass);
    });
  });

  it('should only mark selected options as active and disabled ones as disabled', async () => {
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
    expect(options[4]).toHaveAttribute('disabled');
    expect(options[4]).not.toHaveClass(activeClass);
    options.forEach((option) => {
      expect(option).toHaveAttribute(
        'aria-selected',
        String(isSelected(option))
      );
    });
  });

  it('should keep selected options adjacent and active when the list is filtered', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[0], items[1], items[3]],
    });

    expect(options.map(isSelected)).toEqual([
      true,
      true,
      false,
      true,
      false,
      false,
    ]);

    await userEvent.type(screen.getByRole('combobox'), 'Alpha');

    const filtered = screen.getAllByRole('option');
    expect(labels(filtered)).toEqual(['Alpha one', 'Alpha two', 'Alpha three']);
    expect(filtered.map(isSelected)).toEqual([true, true, false]);
  });

  it('should join a selected group after selecting while filtered', async () => {
    await renderOpen({ initialSelectedItems: [items[0]] });

    await userEvent.type(screen.getByRole('combobox'), 'Alpha');
    const filtered = screen.getAllByRole('option');
    expect(filtered.map(isSelected)).toEqual([true, false, false]);

    await userEvent.click(filtered[1]);

    expect(screen.getAllByRole('option').map(isSelected)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it('should restore the selected grouping when the filter is cleared', async () => {
    await renderOpen({
      initialSelectedItems: [items[0], items[1], items[3]],
    });
    const input = screen.getByRole('combobox');

    await userEvent.type(input, 'Beta');
    expect(screen.getAllByRole('option').map(isSelected)).toEqual([
      true,
      false,
      false,
    ]);

    await userEvent.clear(input);

    expect(screen.getAllByRole('option').map(isSelected)).toEqual([
      true,
      true,
      false,
      true,
      false,
      false,
    ]);
  });

  it('should render no options when the filter matches nothing', async () => {
    await renderOpen({ initialSelectedItems: [items[0]] });

    await userEvent.type(screen.getByRole('combobox'), 'zzz');

    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });

  it('should keep focus in the input while the highlight moves between options', async () => {
    const options = await renderOpen({
      initialSelectedItems: [items[0], items[1]],
    });
    const input = screen.getByRole('combobox');
    const highlighted = () =>
      options.filter((option) => option.classList.contains(highlightedClass));

    await userEvent.keyboard('[ArrowDown]');
    const [first] = highlighted();
    expect(highlighted()).toHaveLength(1);
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-activedescendant', first.id);

    await userEvent.keyboard('[ArrowDown]');
    const [second] = highlighted();
    expect(highlighted()).toHaveLength(1);
    expect(second).not.toBe(first);
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-activedescendant', second.id);
  });

  it('should keep the focused option highlighted and in the input after toggling it', async () => {
    const options = await renderOpen();
    const input = screen.getByRole('combobox');

    await userEvent.keyboard('[ArrowDown]');
    await userEvent.keyboard('[Enter]');

    expect(options[0]).toHaveClass(activeClass, highlightedClass);
    expect(input).toHaveFocus();

    await userEvent.keyboard('[Enter]');

    expect(options[0]).not.toHaveClass(activeClass);
    expect(options[0]).toHaveClass(highlightedClass);
    expect(input).toHaveFocus();
  });

  it('should render the same option markup in the inline variant', async () => {
    const options = await renderOpen({
      type: 'inline',
      initialSelectedItems: [items[0], items[1]],
    });

    expect(
      screen.getByRole('combobox').closest(`.${prefix}--multi-select`)
    ).toHaveClass(`${prefix}--multi-select--inline`);
    expect(options.map(isSelected).slice(0, 3)).toEqual([true, true, false]);
    options.forEach((option) => {
      expect(option.firstElementChild).toHaveClass(optionClass);
    });
  });
});
