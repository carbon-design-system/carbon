/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  Children,
  forwardRef,
  isValidElement,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react';
import cx from 'classnames';
import { createOverflowHandler } from '@carbon/utilities';
import { MenuItem } from '../../Menu';
import { MenuButton } from '../../MenuButton';
import { OverflowMenu } from '../../OverflowMenu/next';
import useIsomorphicEffect from '../../../internal/useIsomorphicEffect';
import { usePrefix } from '../../../internal/usePrefix';
import { isComponentElement } from '../../../internal/utils';
import type {
  SidePanelHeaderActionItemProps,
  SidePanelHeaderActionsProps,
} from './SidePanel.types';

export const SidePanelHeaderActionItem = ({
  children,
  className,
  id,
}: SidePanelHeaderActionItemProps) => {
  const prefix = usePrefix();
  const blockClass = `${prefix}--side-panel__next`;

  return (
    // `data-id` lets `SidePanelHeaderActions` match an overflowed element
    // back to its item.
    <div
      className={cx(`${blockClass}__header-action-item`, className)}
      data-id={id}>
      {children}
    </div>
  );
};
SidePanelHeaderActionItem.displayName = 'SidePanelHeaderActionItem';

interface OverflowItem {
  id: string;
  label: string;
  disabled?: boolean;
  renderIcon?: ElementType;
  onClick?: (
    event: MouseEvent<HTMLLIElement> | KeyboardEvent<HTMLLIElement>
  ) => void;
}

interface ActionControlProps {
  disabled?: boolean;
  onClick?: OverflowItem['onClick'];
  renderIcon?: ElementType;
}

/**
 * A row of actions that folds the ones that do not fit into a trailing overflow
 * menu. Use it in `SidePanel.HeaderContent`'s `headerActions`, or as a child of
 * `SidePanel.Toolbar`.
 *
 * In the header it sits in the second column of the title row, next to the AI
 * label and close button. It is as wide as the actions need, capped at
 * `overflowWidth` (default 50% of the header, shared with the AI label and
 * close button). In a toolbar it is capped at `overflowWidth` of the toolbar.
 */
export const SidePanelHeaderActions = forwardRef<
  HTMLDivElement,
  SidePanelHeaderActionsProps
>(
  (
    {
      children,
      className,
      overflowWidth,
      overflowTrigger = 'icon',
      overflowMenuProps: {
        label: overflowMenuLabel,
        ...overflowMenuProps
      } = {},
      menuButtonProps: { label: menuButtonLabel, ...menuButtonProps } = {},
    },
    ref
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--side-panel__next`;
    const containerRef = useRef<HTMLDivElement>(null);
    const offsetRef = useRef<HTMLSpanElement>(null);
    const [hiddenItems, setHiddenItems] = useState<OverflowItem[]>([]);

    const items = useMemo(() => {
      const result: OverflowItem[] = [];
      Children.forEach(children, (child) => {
        if (!isComponentElement(child, SidePanelHeaderActionItem)) {
          return;
        }
        const control = isValidElement<ActionControlProps>(child.props.children)
          ? (child.props.children as ReactElement<ActionControlProps>).props
          : undefined;
        result.push({
          id: child.props.id,
          label: child.props.overflowItemLabel,
          disabled: control?.disabled,
          renderIcon: control?.renderIcon,
          onClick: control?.onClick,
        });
      });
      return result;
    }, [children]);

    useIsomorphicEffect(() => {
      if (!containerRef.current || items.length === 0) {
        return;
      }

      const handler = createOverflowHandler({
        container: containerRef.current,
        gap: parseFloat(getComputedStyle(containerRef.current).columnGap) || 0,
        onChange: (visible) => {
          setHiddenItems(items.slice(visible.length));
        },
      });

      return () => {
        handler?.disconnect();
      };
    }, [containerRef.current, items]);

    const menuItems = hiddenItems.map((item) => (
      <MenuItem
        key={item.id}
        label={item.label}
        disabled={item.disabled}
        renderIcon={item.renderIcon}
        onClick={item.onClick}
      />
    ));

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        }}
        // eslint-disable-next-line react/forbid-dom-props -- https://github.com/carbon-design-system/carbon/issues/20452
        style={
          overflowWidth !== undefined
            ? {
                maxWidth:
                  typeof overflowWidth === 'number'
                    ? `${overflowWidth}px`
                    : overflowWidth,
              }
            : undefined
        }
        className={cx(`${blockClass}__header-actions`, className)}>
        {children}
        {items.length > 0 && (
          <span
            ref={offsetRef}
            data-offset
            data-hidden
            data-floating-menu-container
            className={`${blockClass}__header-actions-overflow`}>
            {overflowTrigger === 'button' ? (
              <MenuButton
                kind="ghost"
                size="md"
                menuAlignment="bottom-end"
                label={menuButtonLabel ?? 'Actions'}
                {...menuButtonProps}>
                {menuItems}
              </MenuButton>
            ) : (
              <OverflowMenu
                size="md"
                label={overflowMenuLabel ?? 'More actions'}
                {...overflowMenuProps}>
                {menuItems}
              </OverflowMenu>
            )}
          </span>
        )}
      </div>
    );
  }
);
SidePanelHeaderActions.displayName = 'SidePanelHeaderActions';
