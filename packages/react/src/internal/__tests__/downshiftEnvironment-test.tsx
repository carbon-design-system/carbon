/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import React, { useLayoutEffect, useRef, type ReactElement } from 'react';
import { fireEvent, render, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComboBox from '../../components/ComboBox';
import Dropdown from '../../components/Dropdown';
import {
  FilterableMultiSelect,
  MultiSelect,
} from '../../components/MultiSelect';
import {
  createDownshiftEnvironment,
  getComposedTarget,
  getScopedTarget,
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

const downshiftEnvironment = createDownshiftEnvironment();

/**
 * Renders `text` in the open shadow root of a custom element, like a label
 * component built with web components.
 */
const ShadowLabel = ({ text }: { text: string }) => {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const host = ref.current;

    if (!host || host.shadowRoot) return;

    const label = document.createElement('span');
    label.textContent = text;
    host.attachShadow({ mode: 'open' }).appendChild(label);
  }, [text]);

  return React.createElement('shadow-label', { ref, 'data-label': text });
};

const shadowLabelProps = {
  itemToElement: (item: Item) => <ShadowLabel text={item.text} />,
};

/** Returns the element inside the shadow root of an item's label. */
const getShadowLabel = (root: ParentNode, text: string) => {
  const label = root
    .querySelector(`[data-label="${text}"]`)
    ?.shadowRoot?.querySelector('span');

  if (!label) throw new Error(`No shadow label for ${text}`);

  return label;
};

/** Taps an element the way a touch screen does: touch events, then a click. */
const tap = async (element: Element) => {
  fireEvent.touchStart(element);
  fireEvent.touchEnd(element);
  await userEvent.click(element);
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

describe('getScopedTarget', () => {
  const dispatchFrom = (element: Element, scope: Node | null) => {
    let target: EventTarget | null = null;
    const listener = (event: Event) => {
      target = getScopedTarget(event, scope);
    };

    window.addEventListener('click', listener);
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true })
    );
    window.removeEventListener('click', listener);

    return target;
  };

  const createNestedHost = (parent: ParentNode) => {
    const host = document.createElement('span');
    const inner = document.createElement('span');
    parent.appendChild(host);
    host.attachShadow({ mode: 'open' }).appendChild(inner);

    return { host, inner };
  };

  it('should return the host of a shadow root nested in the tree of the scope', () => {
    const menu = document.createElement('ul');
    document.body.appendChild(menu);
    const { host, inner } = createNestedHost(menu);

    expect(dispatchFrom(inner, menu)).toBe(host);
    menu.remove();
  });

  it('should return the original target in the shadow root of the scope', () => {
    const shadowRoot = createShadowRoot();
    const menu = document.createElement('ul');
    const item = document.createElement('li');
    menu.appendChild(item);
    shadowRoot.appendChild(menu);

    expect(dispatchFrom(item, menu)).toBe(item);
  });

  it('should return the host in the shadow root of the scope', () => {
    const shadowRoot = createShadowRoot();
    const menu = document.createElement('ul');
    shadowRoot.appendChild(menu);
    const { host, inner } = createNestedHost(menu);

    expect(dispatchFrom(inner, menu)).toBe(host);
  });

  it('should return the original target outside the shadow root of the scope', () => {
    const menu = document.createElement('ul');
    createShadowRoot().appendChild(menu);
    const outside = document.createElement('button');
    document.body.appendChild(outside);

    expect(dispatchFrom(outside, menu)).toBe(outside);
    outside.remove();
  });

  it('should return the original target without a scope', () => {
    const { inner } = createNestedHost(createShadowRoot());

    expect(dispatchFrom(inner, null)).toBe(inner);
  });
});

describe.each([
  {
    name: 'Dropdown',
    selected: { selectedItem: items[1] },
    renderComponent: (onChange, extra = {}) => (
      <Dropdown {...props} {...extra} onChange={onChange} />
    ),
  },
  {
    name: 'ComboBox',
    selected: { selectedItem: items[1] },
    renderComponent: (onChange, extra = {}) => (
      <ComboBox {...props} {...extra} onChange={onChange} />
    ),
  },
  {
    name: 'MultiSelect',
    selected: { selectedItems: [items[1]] },
    renderComponent: (onChange, extra = {}) => (
      <MultiSelect {...props} {...extra} onChange={onChange} />
    ),
  },
  {
    name: 'FilterableMultiSelect',
    selected: { selectedItems: [items[1]] },
    renderComponent: (onChange, extra = {}) => (
      <FilterableMultiSelect {...props} {...extra} onChange={onChange} />
    ),
  },
] as {
  name: string;
  selected: Record<string, unknown>;
  renderComponent: (
    onChange: () => void,
    extra?: Record<string, unknown>
  ) => ReactElement;
}[])('$name', ({ selected, renderComponent }) => {
  it('should select an item tapped on a label in its own shadow root', async () => {
    const onChange = jest.fn();
    const { container, getByRole } = render(
      renderComponent(onChange, shadowLabelProps)
    );

    await userEvent.click(getByRole('combobox'));
    await tap(getShadowLabel(container, 'Beta'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining(selected));
  });

  it('should select an item tapped on a label in its own shadow root, in a shadow root', async () => {
    const onChange = jest.fn();
    const { getByRole } = renderInShadowRoot(
      renderComponent(onChange, shadowLabelProps)
    );

    await userEvent.click(getByRole('combobox'));
    await tap(getShadowLabel(getByRole('listbox'), 'Beta'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining(selected));
  });

  it('should select an item tapped in a shadow root', async () => {
    const onChange = jest.fn();
    const { getByRole } = renderInShadowRoot(renderComponent(onChange));

    await userEvent.click(getByRole('combobox'));
    await tap(getByRole('option', { name: 'Beta' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining(selected));
  });

  it('should close the menu on a tap outside', async () => {
    const { getByRole } = renderInShadowRoot(renderComponent(jest.fn()));

    await userEvent.click(getByRole('combobox'));
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');

    await tap(document.body);
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should select an item clicked in a shadow root', async () => {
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

  it('should close the menu on a click outside its shadow root', async () => {
    const { getByRole } = renderInShadowRoot(renderComponent(jest.fn()));

    await userEvent.click(getByRole('combobox'));
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(document.body);
    expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });
});
