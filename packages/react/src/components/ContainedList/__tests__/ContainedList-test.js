/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import ContainedList, { ContainedListItem } from '../';
import ExpandableSearch from '../../ExpandableSearch';
import Search from '../../Search';
import { render, screen, within } from '@testing-library/react';

const prefix = 'cds';

const defaultProps = {
  list: {
    label: 'Heading',
  },
  item: {
    children: 'List item',
  },
};
let wrapper;

function TestComponent({ list, item }) {
  const props = {
    list: {
      ...defaultProps.list,
      ...list,
    },
    item: {
      ...defaultProps.item,
      ...item,
    },
  };

  return (
    <ContainedList {...props.list}>
      <ContainedListItem {...props.item} />
    </ContainedList>
  );
}

beforeEach(() => {
  jest.mock('../../../internal/deprecateFieldOnObject');
  wrapper = render(<TestComponent />);
});

describe('ContainedList', () => {
  it('should apply correct class for kind="on-page"', () => {
    wrapper.rerender(<TestComponent list={{ kind: 'on-page' }} />);
    expect(wrapper.container.firstChild).toHaveClass(
      `${prefix}--contained-list--on-page`
    );
  });

  it('should apply correct class for kind="disclosed"', () => {
    wrapper.rerender(<TestComponent list={{ kind: 'disclosed' }} />);
    expect(wrapper.container.firstChild).toHaveClass(
      `${prefix}--contained-list--disclosed`
    );
  });

  it('should apply  inset class when isInset is true', () => {
    wrapper.rerender(<TestComponent list={{ isInset: true }} />);
    expect(wrapper.container.firstChild).toHaveClass(
      `${prefix}--contained-list--inset-rulers`
    );
  });

  it('should apply not apply inset class when isInset is false', () => {
    wrapper.rerender(<TestComponent list={{ isInset: false }} />);
    expect(wrapper.container.firstChild).not.toHaveClass(
      `${prefix}--contained-list--inset-rulers`
    );
  });

  it('list and label ids match', () => {
    const list = screen.getByRole('list');
    const label = screen.getByText(defaultProps.list.label);

    expect(list).toHaveAttribute('aria-labelledby', label.id);
  });

  it('renders props.label', () => {
    const label = screen.getByText(defaultProps.list.label);

    expect(label).toHaveClass(`${prefix}--contained-list__label`);
    expect(label).toHaveTextContent(defaultProps.list.label);
  });

  it('supports additional css class names', () => {
    const className = 'some-class';
    wrapper.rerender(<TestComponent list={{ className }} />);

    expect(wrapper.container.firstChild).toHaveClass(className);
  });

  it('should render ExpandableSearch as an action', () => {
    render(
      <ContainedList
        label="label"
        action={
          <ExpandableSearch
            labelText="Expandable Search"
            data-testid="test-id"
          />
        }
      />
    );

    expect(screen.getByTestId('test-id')).toBeInTheDocument();
    expect(screen.getByRole('search').parentElement).toHaveClass(
      `${prefix}--contained-list__action`
    );
  });

  it('should render search as a child', () => {
    render(
      <ContainedList label="label">
        <Search labelText="Search" data-testid="test-id" />
      </ContainedList>
    );

    expect(screen.getByTestId('test-id')).toBeInTheDocument();
  });

  it('should not render a child "Search" component when an "ExpandableSearch" component is passed in as an action', () => {
    render(
      <ContainedList
        label="label"
        action={
          <ExpandableSearch
            labelText="Expandable Search"
            data-testid="test-expandable-search-id"
          />
        }>
        <Search labelText="Search" data-testid="test-search-id" />
      </ContainedList>
    );

    expect(screen.getByTestId('test-expandable-search-id')).toBeInTheDocument();
    expect(screen.queryByTestId('test-search-id')).not.toBeInTheDocument();
  });

  it('should not render a child `ExpandableSearch` component when a `Search` component is passed in as an action', () => {
    render(
      <ContainedList
        label="label"
        action={
          <Search labelText="Search Action" data-testid="search-action-id" />
        }>
        <ExpandableSearch
          labelText="Expandable Search Child"
          data-testid="expandable-search-child-id"
        />
      </ContainedList>
    );

    expect(screen.getByTestId('search-action-id')).toBeInTheDocument();
    expect(
      screen.queryByTestId('expandable-search-child-id')
    ).not.toBeInTheDocument();
  });

  it('should not treat components with `displayName` "Search" as `Search`', () => {
    const FauxSearch = () => (
      <button data-testid="faux-search-action">Action</button>
    );
    FauxSearch.displayName = 'Search';

    render(
      <ContainedList label="label" action={<FauxSearch />}>
        <Search labelText="Search Child" data-testid="search-child-id" />
      </ContainedList>
    );

    expect(screen.getByTestId('faux-search-action')).toBeInTheDocument();
    expect(screen.getByTestId('search-child-id')).toBeInTheDocument();
  });

  it('should render Search as the first child', () => {
    const { container } = render(
      <ContainedList label="label">
        <Search labelText="Search" data-testid="search-child" />
        <ContainedListItem>Item 1</ContainedListItem>
        <ContainedListItem>Item 2</ContainedListItem>
      </ContainedList>
    );

    // Verify the first child is Search
    const listItems = container.querySelectorAll('ul');
    expect(listItems[0]).toContainElement(screen.getByTestId('search-child'));
  });

  it('should handle action', () => {
    const action = <button data-testid="action-button">Click me</button>;

    render(
      <ContainedList label="label" action={action}>
        <ContainedListItem>Item 1</ContainedListItem>
        <ContainedListItem>Item 2</ContainedListItem>
      </ContainedList>
    );

    const actionButton = screen.getByTestId('action-button');
    expect(actionButton).toBeInTheDocument();
    expect(actionButton.tagName).toBe('BUTTON');
  });
});

describe('ContainedListItem', () => {
  it('renders props.children', () => {
    const content = screen.getByRole('listitem');
    const { children: contentLabel } = defaultProps.item;

    expect(content).toHaveTextContent(contentLabel);
  });

  it('supports additional css class names', () => {
    const className = 'some-class';
    wrapper.rerender(<TestComponent item={{ className }} />);

    expect(screen.getByRole('listitem')).toHaveClass(className);
  });

  it('renders props.action adjacent to content', () => {
    wrapper.rerender(
      <TestComponent item={{ action: <div data-testid="action" /> }} />
    );
    const contentEl = wrapper.container.querySelector(
      `.${prefix}--contained-list-item__content`
    );

    expect(contentEl.nextSibling.firstChild.dataset['testid']).toBe('action');
  });

  it('supports props.renderIcon', () => {
    wrapper.rerender(
      <TestComponent item={{ renderIcon: () => <svg data-testid="svg" /> }} />
    );

    expect(screen.getByTestId('svg')).toHaveProperty('tagName', 'svg');
  });

  describe('interactive', () => {
    beforeEach(() => {
      wrapper.rerender(<TestComponent item={{ onClick: () => {} }} />);
    });

    it('renders content as button', () => {
      const item = screen.getByRole('listitem');
      const { children: contentLabel } = defaultProps.item;
      const content = within(item).getByRole('button', { name: contentLabel });

      expect(content).toHaveProperty('tagName', 'BUTTON');
      expect(content).toHaveClass(`${prefix}--contained-list-item__content`);
    });
  });
});

it('staggers added rows in order and cancels on rapid updates', () => {
  const animation = { animationName: 'arrive', finished: Promise.resolve() };
  const style = {
    '--cds-stagger-enter': '1',
    '--cds-stagger-animation': 'arrive',
  };
  const getAnimations = jest.fn(() => [animation]);
  const original = HTMLElement.prototype.getAnimations;
  HTMLElement.prototype.getAnimations = getAnimations;
  try {
    const view = render(
      <ContainedList label="Rows">
        {['A', 'B'].map((text) => (
          <ContainedListItem key={text} style={style}>
            {text}
          </ContainedListItem>
        ))}
      </ContainedList>
    );
    const [a, b] = within(view.container).getAllByRole('listitem');
    expect(a.style.getPropertyValue('--cds-stagger-delay')).toBe('0ms');
    expect(b.style.getPropertyValue('--cds-stagger-delay')).toBe('16ms');
    view.rerender(
      <ContainedList label="Rows">
        {['A', 'B', 'C'].map((text) => (
          <ContainedListItem key={text} style={style}>
            {text}
          </ContainedListItem>
        ))}
      </ContainedList>
    );
    expect(a.dataset.carbonStagger).toBeUndefined();
    expect(
      within(view.container).getAllByRole('listitem')[2]
    ).toHaveTextContent('C');
  } finally {
    if (original) HTMLElement.prototype.getAnimations = original;
    else delete HTMLElement.prototype.getAnimations;
  }
});
