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
import { createOverflowHandler, getSize } from '@carbon/utilities';
import { MenuItem } from '../../Menu';
import { MenuButton } from '../../MenuButton';
import { OverflowMenu } from '../../OverflowMenu/next';
import { useMergedRefs } from '../../../internal/useMergedRefs';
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
    const mergedRef = useMergedRefs([ref, containerRef]);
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
      const container = containerRef.current;
      if (!container || items.length === 0) {
        return;
      }

      // The gap is a `gap` in the header and margins in a toolbar, so read it.
      const gap = parseFloat(getComputedStyle(container).columnGap) || 0;

      // Publish the width needed to show every action. The container sizes
      // itself to this value (capped in CSS), so the title can use whatever the
      // actions don't need. It is measured from all items, including folded
      // ones, so it never depends on the current overflow state.
      const itemElements = Array.from(container.children).filter(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && !el.hasAttribute('data-offset')
      );
      // In the header, the parent also holds the AI label and close button. A
      // toolbar has no title column to share space with, so it is left out.
      const parent = container.parentElement?.classList.contains(
        `${blockClass}__header-actions-container`
      )
        ? container.parentElement
        : null;
      const offsetElement = container.querySelector<HTMLElement>(
        ':scope > [data-offset]'
      );
      let active = true;

      const publishNaturalSize = () => {
        if (!active) {
          return;
        }
        const natural = itemElements.reduce(
          (sum, el) => sum + getSize(el, 'width', gap),
          -gap
        );
        container.style.setProperty(
          `--${blockClass}--actions-inline-size`,
          `${Math.ceil(natural)}px`
        );
      };

      // The container keeps its width so the overflow handler can measure it,
      // but once actions fold, the visible ones take less than that, and the
      // rest sits before the first visible action. Publish that unused space so
      // the CSS can pull the parent back by that much.
      const publishFreeSpace = () => {
        if (!active || !parent) {
          return;
        }
        const used = [
          ...itemElements,
          ...(offsetElement ? [offsetElement] : []),
        ]
          .filter((el) => !el.hasAttribute('data-hidden'))
          .reduce((sum, el) => sum + getSize(el, 'width', gap), -gap);
        parent.style.setProperty(
          `--${blockClass}--actions-free-space`,
          `${Math.max(0, Math.floor(container.clientWidth - used))}px`
        );
      };

      publishNaturalSize();
      publishFreeSpace();
      document.fonts?.ready?.then(() => {
        publishNaturalSize();
        publishFreeSpace();
      });

      const handler = createOverflowHandler({
        container,
        gap,
        // `clientWidth` is rounded, while item widths can be fractional. Allow
        // 1px of tolerance so an item that fills the container exactly is not
        // flipped in and out every frame.
        offsetValue: -1,
        onChange: (visible) => {
          setHiddenItems(items.slice(visible.length));
          publishFreeSpace();
        },
      });

      // `onChange` only fires when the set of folded actions changes. A resize,
      // such as switching the panel size, can change the free space without
      // that, so refresh it here. It is created after the overflow handler, so
      // its frame runs after the handler has updated `data-hidden`.
      let frame: number | undefined;
      const resizeObserver = new ResizeObserver(() => {
        if (frame !== undefined) {
          cancelAnimationFrame(frame);
        }
        frame = requestAnimationFrame(publishFreeSpace);
      });
      resizeObserver.observe(container);

      return () => {
        active = false;
        handler?.disconnect();
        resizeObserver.disconnect();
        if (frame !== undefined) {
          cancelAnimationFrame(frame);
        }
        container.style.removeProperty(`--${blockClass}--actions-inline-size`);
        parent?.style.removeProperty(`--${blockClass}--actions-free-space`);
      };
    }, [items, blockClass]);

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
        ref={mergedRef}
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
