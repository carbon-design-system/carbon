/**
 * Copyright IBM Corp. 2023, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { createContext, KeyboardEvent, RefObject } from 'react';

type RegisterItemPayload = {
  ref: RefObject<HTMLLIElement | HTMLAnchorElement | null>;
  disabled: boolean;
};

type ActionType =
  | {
      type: 'enableIcons' | 'enableSelectableItems';
    }
  | {
      type: 'registerItem';
      payload: RegisterItemPayload;
    };

type StateType = {
  isRoot: boolean;
  hasIcons: boolean;
  hasSelectableItems: boolean;
  size: 'xs' | 'sm' | 'md' | 'lg' | null;
  items: RegisterItemPayload[];
  requestCloseRoot: (e: Pick<KeyboardEvent<HTMLUListElement>, 'type'>) => void;
};

const menuDefaultState: StateType = {
  isRoot: true,
  hasIcons: false,
  hasSelectableItems: false,
  size: null,
  items: [],
  requestCloseRoot: () => {},
};

function menuReducer(state: StateType, action: ActionType) {
  switch (action.type) {
    case 'enableIcons':
      return {
        ...state,
        hasIcons: true,
      };
    case 'enableSelectableItems':
      return {
        ...state,
        hasSelectableItems: true,
      };
    case 'registerItem': {
      const newItem = action.payload;
      // Drop stale entries (unmounted refs) as well as any existing entry
      // for this same ref, so registering the same item twice (e.g. React
      // StrictMode's double-invoked effects) doesn't duplicate it.
      const items = state.items.filter(
        (item) => item.ref.current && item.ref !== newItem.ref
      );
      // Compare document positions instead of siblings, because an item that
      // renders as a link is nested inside of its own `<li>`.
      const idx = items.findIndex(
        (item) =>
          item.ref.current &&
          newItem.ref.current &&
          newItem.ref.current.compareDocumentPosition(item.ref.current) &
            Node.DOCUMENT_POSITION_FOLLOWING
      );
      items.splice(idx < 0 ? items.length : idx, 0, newItem);
      return { ...state, items };
    }
  }
}

type MenuContextProps = {
  state: StateType;
  dispatch: (props: ActionType) => void;
};

const MenuContext = createContext<MenuContextProps>({
  state: menuDefaultState,
  // 'dispatch' is populated by the root menu
  dispatch: () => {},
});

export { MenuContext, menuReducer };
