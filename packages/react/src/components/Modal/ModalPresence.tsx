/**
 * Copyright IBM Corp. 2016, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  createContext,
  useContext,
  type ComponentType,
  type PropsWithChildren,
} from 'react';
import {
  PresenceHoldContext,
  usePresenceContext,
  type PresenceContext,
} from '../../internal/usePresenceContext';

export interface ModalPresenceProps {
  /**
   * Specify whether the Modal is currently open
   */
  open: boolean;

  /**
   * Internal property to predefine the presence context's id for exclusivity.
   */
  _presenceId?: string;
}

export const ModalPresence = ({
  open,
  _presenceId: presenceId,
  children,
}: PropsWithChildren<ModalPresenceProps>) => {
  const [isPresent, context] = usePresenceContext(open, presenceId);

  if (!isPresent) return null;

  return (
    <ModalPresenceContext.Provider value={context}>
      <PresenceHoldContext.Provider value={context}>
        {children}
      </PresenceHoldContext.Provider>
    </ModalPresenceContext.Provider>
  );
};

export const ModalPresenceContext = createContext<PresenceContext | undefined>(
  undefined
);

/**
 * Handles occurrences where only a single modal must consume a context.
 */
export const useExclusiveModalPresenceContext = (id: string) => {
  const ctx = useContext(ModalPresenceContext);
  return ctx?.isPresenceExclusive(id) ? ctx : undefined;
};

type WithModalPresenceProps = Pick<ModalPresenceProps, 'open'>;

/**
 * Higher-order function that wraps a component with ModalPresence
 */
export const withModalPresence = <TProps extends object>(
  Component: ComponentType<TProps>
) => {
  const WithModalPresence = ({
    open,
    ...componentProps
  }: TProps & WithModalPresenceProps) => (
    <ModalPresence open={open}>
      <Component {...(componentProps as TProps)} />
    </ModalPresence>
  );

  WithModalPresence.displayName = `withModalPresence(${Component.displayName || Component.name || 'Component'})`;

  return WithModalPresence;
};
