/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import React, { type ReactElement } from 'react';
import { render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComboBox from '../../components/ComboBox';
import Dropdown from '../../components/Dropdown';
import {
  FilterableMultiSelect,
  MultiSelect,
} from '../../components/MultiSelect';
import {
  downshiftEnvironment,
  getComposedTarget,
} from '../downshiftEnvironment';

type Item = { id: string; text: string };

const items: Item[] = [
  { id: 'a', text: 'Alpha' },
  { id: 'b', text: 'Beta' },
];
const props = {
  id: 'test',
  items,
  itemToString: (item: Item | null) => item?.text ?? '',
  label: 'Choose an item',
  titleText: 'Title',
};

const hosts: HTMLElement[] = [];

const createShadowRoot = () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  hosts.push(host);

  return host.attachShadow({ mode: 'open' });
};

const renderInShadowRoot = (element: ReactElement) => {
  const shadowRoot = createShadowRoot();
  const container = document.createElement('div');
  const outside = document.createElement('button');
  shadowRoot.append(container, outside);
  render(element, { container });

  return { outside, ...within(container) };
};

afterEach(() => {
  hosts.splice(0).forEach((host) => host.remove());
});

describe('downshiftEnvironment', () => {
  it('should give listeners the original target of an event from a shadow root', () => {
    const button = document.createElement('button');
    createShadowRoot().appendChild(button);
    const windowTargets: (EventTarget | null)[] = [];
    const environmentEvents: Event[] = [];
    const onWindowClick = (event: Event) => windowTargets.push(event.target);
    const onEnvironmentClick = (event: Event) => {
      environmentEvents.push(event);
      event.preventDefault();
      expect(event.target).toBe(button);
      expect(event.type).toBe('click');
    };

    window.addEventListener('click', onWindowClick);
    downshiftEnvironment?.addEventListener('click', onEnvironmentClick);
    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      composed: true,
    });
    button.dispatchEvent(event);
    window.removeEventListener('click', onWindowClick);
    downshiftEnvironment?.removeEventListener('click', onEnvironmentClick);

    expect(windowTargets).toEqual([hosts[0]]);
    expect(environmentEvents).toHaveLength(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('should pass the native event through when it did not cross a shadow boundary', () => {
    const listener = jest.fn();
    const event = new MouseEvent('click', { bubbles: true });

    downshiftEnvironment?.addEventListener('click', listener);
    document.body.dispatchEvent(event);
    downshiftEnvironment?.removeEventListener('click', listener);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0]).toBe(event);
  });

  it('should remove a listener', () => {
    const listener = jest.fn();

    downshiftEnvironment?.addEventListener('click', listener);
    downshiftEnvironment?.removeEventListener('click', listener);
    document.body.click();

    expect(listener).not.toHaveBeenCalled();
  });

  it('should support a listener object', () => {
    const listener = { handleEvent: jest.fn() };

    downshiftEnvironment?.addEventListener('click', listener);
    document.body.click();
    downshiftEnvironment?.removeEventListener('click', listener);
    document.body.click();

    expect(listener.handleEvent).toHaveBeenCalledTimes(1);
  });
});

describe('getComposedTarget', () => {
  it('should return `event.target` when the event is no longer dispatched', () => {
    const event = new MouseEvent('click', { bubbles: true });
    document.body.dispatchEvent(event);

    expect(event.composedPath()).toEqual([]);
    expect(getComposedTarget(event)).toBe(document.body);
  });
});

describe.each([
  {
    name: 'Dropdown',
    selected: { selectedItem: items[1] },
    renderComponent: (onChange) => <Dropdown {...props} onChange={onChange} />,
  },
  {
    name: 'ComboBox',
    selected: { selectedItem: items[1] },
    renderComponent: (onChange) => <ComboBox {...props} onChange={onChange} />,
  },
  {
    name: 'MultiSelect',
    selected: { selectedItems: [items[1]] },
    renderComponent: (onChange) => (
      <MultiSelect {...props} onChange={onChange} />
    ),
  },
  {
    name: 'FilterableMultiSelect',
    selected: { selectedItems: [items[1]] },
    renderComponent: (onChange) => (
      <FilterableMultiSelect {...props} onChange={onChange} />
    ),
  },
] as {
  name: string;
  selected: Record<string, unknown>;
  renderComponent: (onChange: () => void) => ReactElement;
}[])('$name in a shadow root', ({ selected, renderComponent }) => {
  it('should select the clicked item', async () => {
    const onChange = jest.fn();
    const { getByRole } = renderInShadowRoot(renderComponent(onChange));

    await userEvent.click(getByRole('combobox'));
    await userEvent.click(getByRole('option', { name: 'Beta' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining(selected));
  });

  it('should close the menu on a click elsewhere in the shadow root', async () => {
    const { getByRole, outside } = renderInShadowRoot(
      renderComponent(jest.fn())
    );

    await userEvent.click(getByRole('combobox'));
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(outside);
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should close the menu on a click outside the shadow root', async () => {
    const { getByRole } = renderInShadowRoot(renderComponent(jest.fn()));

    await userEvent.click(getByRole('combobox'));
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(document.body);
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });
});
