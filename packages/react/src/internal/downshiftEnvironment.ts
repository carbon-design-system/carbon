/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { useMemo, type RefObject } from 'react';
import type { UseSelectProps } from 'downshift';
import { canUseDOM } from './environment';

type Environment = NonNullable<UseSelectProps<unknown>['environment']>;

/**
 * Returns the element that dispatched an event.
 *
 * The browser retargets an event that crosses a shadow boundary: a listener
 * outside the shadow root gets the shadow host as `event.target`. The first
 * entry of the composed path is the original element.
 */
export const getComposedTarget = (event: Event): EventTarget | null =>
  event.composedPath()[0] ?? event.target;

/**
 * Returns whether `root` is the root of `scope` or of one of the shadow hosts
 * that `scope` is nested in.
 */
const isRootOfScope = (root: Node, scope: Node) => {
  let node = scope;

  for (;;) {
    const scopeRoot = node.getRootNode();

    if (scopeRoot === root) return true;
    if (!(scopeRoot instanceof ShadowRoot)) return false;

    node = scopeRoot.host;
  }
};

/**
 * Returns the target of an event as seen from the tree that `scope` is in.
 *
 * This is the original target when it is in that tree. When the original
 * target is in a shadow root nested below it, such as the shadow root of a
 * custom element inside a menu item, it is the host in that tree, so that
 * `scope`'s tree can tell whether the event happened inside one of its
 * elements. Without a scope it is the original target.
 */
export const getScopedTarget = (
  event: Event,
  scope: Node | null
): EventTarget | null => {
  if (!scope) return getComposedTarget(event);

  for (const entry of event.composedPath()) {
    if (entry instanceof Node && isRootOfScope(entry.getRootNode(), scope)) {
      return entry;
    }
  }

  return event.target;
};

const withScopedTarget = (event: Event, scope: Node | null): Event => {
  const target = getScopedTarget(event, scope);

  if (target === event.target) return event;

  return new Proxy(event, {
    get(source, property) {
      if (property === 'target') return target;

      // Native event accessors throw if `this` is the proxy.
      const value = Reflect.get(source, property, source);

      return typeof value === 'function' ? value.bind(source) : value;
    },
  });
};

export const createDownshiftEnvironment = (
  getScope: () => Node | null = () => null
): Environment => {
  const wrappedListeners = new WeakMap<object, EventListener>();

  // Downshift removes a listener with the reference that it added, so each
  // listener must always map to the same wrapper.
  const wrapListener = (listener: EventListenerOrEventListenerObject) => {
    let wrapped = wrappedListeners.get(listener);

    if (!wrapped) {
      wrapped = (event) => {
        const composedEvent = withScopedTarget(event, getScope());

        if (typeof listener === 'function') {
          listener.call(window, composedEvent);
        } else {
          listener.handleEvent(composedEvent);
        }
      };
      wrappedListeners.set(listener, wrapped);
    }

    return wrapped;
  };

  return {
    addEventListener: (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions
    ) => {
      window.addEventListener(type, wrapListener(listener), options);
    },
    removeEventListener: (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions
    ) => {
      window.removeEventListener(type, wrapListener(listener), options);
    },
    document: window.document,
    Node: window.Node,
  };
};

/**
 * Returns an `environment` for Downshift hooks.
 *
 * Downshift listens on `window` and compares `event.target` with its own
 * elements to detect an outside click or tap. In a shadow root that target is
 * the shadow host, so Downshift closes the menu before it can select an item.
 * This environment gives Downshift the target as seen from the tree of
 * `scopeRef`, which must be an element in the same tree as the Downshift
 * elements, such as the toggle button or the input.
 */
export const useDownshiftEnvironment = (
  scopeRef: RefObject<Node | null>
): Environment | undefined =>
  useMemo(
    () =>
      canUseDOM
        ? createDownshiftEnvironment(() => scopeRef.current)
        : undefined,
    [scopeRef]
  );
