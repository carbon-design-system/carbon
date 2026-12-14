/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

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

const withComposedTarget = (event: Event): Event => {
  const target = getComposedTarget(event);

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

const createDownshiftEnvironment = (): Environment => {
  const wrappedListeners = new WeakMap<object, EventListener>();

  // Downshift removes a listener with the reference that it added, so each
  // listener must always map to the same wrapper.
  const wrapListener = (listener: EventListenerOrEventListenerObject) => {
    let wrapped = wrappedListeners.get(listener);

    if (!wrapped) {
      wrapped = (event) => {
        const composedEvent = withComposedTarget(event);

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
 * The `environment` for Downshift hooks.
 *
 * Downshift listens on `window` and compares `event.target` with its own
 * elements to detect an outside click. In a shadow root that target is the
 * shadow host, so Downshift closes the menu before it can select an item. This
 * environment gives Downshift the original target instead.
 */
export const downshiftEnvironment = canUseDOM
  ? createDownshiftEnvironment()
  : undefined;
