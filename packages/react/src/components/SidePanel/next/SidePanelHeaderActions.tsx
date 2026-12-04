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
  useEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from 'react';
import cx from 'classnames';
import { createOverflowHandler, getSize } from '@carbon/utilities';
import { MenuItem } from '../../Menu';
import { MenuButton } from '../../MenuButton';
import { OverflowMenu } from '../../OverflowMenu/next';
import { useMergedRefs } from '../../../internal/useMergedRefs';
import { usePrefix } from '../../../internal/usePrefix';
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
    const mergedRef = useMergedRefs([ref, containerRef]);
    const [hiddenIds, setHiddenIds] = useState<string[]>([]);

    const items = useMemo(() => {
      const result: OverflowItem[] = [];
      Children.forEach(children, (child) => {
        if (
          !isValidElement<SidePanelHeaderActionItemProps>(child) ||
          child.type !== SidePanelHeaderActionItem
        ) {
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

    // Only re-create the overflow handler when the set of items changes.
    const itemIds = items.map(({ id }) => id).join('|');

    useEffect(() => {
      const container = containerRef.current;
      if (!container || !itemIds) {
        return;
      }

      // In the header, the grid that sizes the actions column is the parent,
      // so the sizes are published there. Elsewhere, such as a toolbar, the
      // actions size themselves.
      const parent = container.parentElement;
      const target = parent?.classList.contains(`${blockClass}__header-content`)
        ? parent
        : container;
      const gap = parseFloat(getComputedStyle(container).columnGap || '0') || 0;
      const sizeProperty = `--${blockClass}--header-actions-inline-size`;
      const maxSizeProperty = `--${blockClass}--header-actions-max-inline-size`;
      let active = true;

      if (overflowWidth !== undefined) {
        target.style.setProperty(
          maxSizeProperty,
          typeof overflowWidth === 'number'
            ? `${overflowWidth}px`
            : overflowWidth
        );
      }

      // Publish the width needed to show every action. The slot sizes itself
      // to this value, capped at `overflowWidth` in CSS. It is measured from
      // all items, including folded ones, so it never depends on the current
      // overflow state.
      const itemElements = Array.from(container.children).filter(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && !el.hasAttribute('data-offset')
      );
      const publishNaturalSize = () => {
        if (!active) {
          return;
        }
        const natural = itemElements.reduce(
          (sum, el) => sum + getSize(el, 'width', gap),
          -gap
        );
        target.style.setProperty(sizeProperty, `${Math.ceil(natural)}px`);
      };
      publishNaturalSize();
      document.fonts?.ready?.then(publishNaturalSize);

      const handler = createOverflowHandler({
        container,
        gap,
        // `clientWidth` is rounded to an integer while item widths can be
        // fractional. Allow 1px of tolerance so an item that exactly fills
        // the slot is not flipped in and out every frame.
        offsetValue: -1,
        onChange: (_visible, hidden) => {
          setHiddenIds(
            hidden.map((el) => el.dataset.id).filter((id): id is string => !!id)
          );
        },
      });

      return () => {
        active = false;
        handler.disconnect();
        target.style.removeProperty(sizeProperty);
        target.style.removeProperty(maxSizeProperty);
      };
    }, [itemIds, blockClass, overflowWidth]);

    const menuItems = items
      .filter(({ id }) => hiddenIds.includes(id))
      .map((item) => (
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
        ref={mergedRef}
        className={cx(`${blockClass}__header-actions`, className)}>
        {children}
        {items.length > 0 && (
          <div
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
          </div>
        )}
      </div>
    );
  }
);
SidePanelHeaderActions.displayName = 'SidePanelHeaderActions';
