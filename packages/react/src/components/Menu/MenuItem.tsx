/**
 * Copyright IBM Corp. 2023, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import cx from 'classnames';
import PropTypes from 'prop-types';
import React, {
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ComponentProps,
  type ElementType,
  type ForwardedRef,
  type HTMLAttributeAnchorTarget,
  type HTMLAttributes,
  type KeyboardEvent,
  type LiHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  useHover,
  useFloating,
  useInteractions,
  safePolygon,
  autoUpdate,
  offset,
  FloatingFocusManager,
  flip,
} from '@floating-ui/react';
import { CaretRight, CaretLeft, Checkmark } from '@carbon/icons-react';
import { keys, match } from '../../internal/keyboard';
import { useControllableState } from '../../internal/useControllableState';
import { useMergedRefs } from '../../internal/useMergedRefs';
import { usePrefix } from '../../internal/usePrefix';
import { useId } from '../../internal/useId';

import { Menu } from './Menu';
import { MenuContext } from './MenuContext';
import { useLayoutDirection } from '../LayoutDirection';
import { useFeatureFlag } from '../FeatureFlags';
import { Text } from '../Text';
import { defaultItemToString } from '../../internal';

// `HTMLAnchorElement` if `href` is set
type MenuItemElement = HTMLLIElement | HTMLAnchorElement;

type MenuItemAnchorProps = Pick<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  | 'download'
  | 'href'
  | 'hrefLang'
  | 'ping'
  | 'referrerPolicy'
  | 'rel'
  | 'target'
>;

export interface MenuItemProps
  extends LiHTMLAttributes<HTMLLIElement>,
    MenuItemAnchorProps {
  /**
   * Optionally provide another Menu to create a submenu. props.children can't be used to specify the content of the MenuItem itself. Use props.label instead.
   */
  children?: ReactNode;

  /**
   * Additional CSS class names.
   */
  className?: string;

  /**
   * Specify the message read by screen readers for the danger menu item variant
   */
  dangerDescription?: string;

  /**
   * Specify whether the MenuItem is disabled or not.
   */
  disabled?: boolean;

  /**
   * Provide a URL to render the MenuItem as a link. Has no effect if the MenuItem has a submenu.
   */
  href?: string;

  /**
   * Specify the kind of the MenuItem.
   */
  kind?: 'default' | 'danger';

  /**
   * A required label titling the MenuItem. Will be rendered as its text content.
   */
  label: string;

  /**
   * Provide an optional function to be called when the MenuItem is clicked.
   */
  onClick?: (
    event: KeyboardEvent<HTMLLIElement> | MouseEvent<HTMLLIElement>
  ) => void;

  /**
   * A component used to render an icon.
   */
  renderIcon?: ElementType;

  /**
   * Specify the relationship between the current page and the linked URL. Only applies if `href` is set.
   */
  rel?: string;

  /**
   * Provide a shortcut for the action of this MenuItem. Note that the component will only render it as a hint but not actually register the shortcut.
   */
  shortcut?: string;

  /**
   * Specify where to open the linked URL. Only applies if `href` is set.
   */
  target?: HTMLAttributeAnchorTarget;
}

export const MenuItem = forwardRef<MenuItemElement, MenuItemProps>(
  function MenuItem(
    {
      children,
      className,
      dangerDescription = '',
      disabled,
      download,
      href,
      hrefLang,
      kind = 'default',
      label,
      onClick,
      ping,
      referrerPolicy,
      rel,
      renderIcon: IconElement,
      shortcut,
      target,
      ...rest
    },
    forwardRef
  ) {
    const [submenuOpen, setSubmenuOpen] = useState(false);
    const [rtl, setRtl] = useState(false);

    const enableV12Release = useFeatureFlag('enable-v12-release');

    // The submenu is positioned against the menu item, which in v12 is inset
    // from the menu's edge by the menu's inline padding ($spacing-02 = 4px).
    // Adjust the offset accordingly (by 4px).
    const submenuMainAxisOffset = enableV12Release ? -2 : -6;
    const submenuLeftMainAxisOffset = enableV12Release ? 14 : 10;

    const hasChildren = React.Children.toArray(children).length > 0;

    const {
      refs,
      floatingStyles,
      context: floatingContext,
    } = useFloating({
      open: submenuOpen,
      onOpenChange: (open, event) => {
        if (open) {
          setSubmenuOpen(true);
        } else {
          // Ignore close notifications when the submenu is already closed to
          // avoid stealing focus during arrow key navigation.
          if (!submenuOpen) {
            return;
          }

          const relatedTarget =
            event && 'relatedTarget' in event ? event.relatedTarget : null;

          // Do not close submenu if hovering back to its parent
          if (
            relatedTarget instanceof Node &&
            menuItem.current?.contains(relatedTarget)
          ) {
            return;
          }

          setSubmenuOpen(false);

          // do not focus parent menu if moving to another submenu,
          // focus should instead move to that submenu
          const movingToSubmenu =
            relatedTarget instanceof HTMLElement &&
            relatedTarget
              .closest('[role="menuitem"]')
              ?.querySelector('[role="menu"]');

          if (!movingToSubmenu) {
            menuItem.current?.focus();
          }
        }
      },
      placement: rtl ? 'left-start' : 'right-start',
      whileElementsMounted: autoUpdate,
      middleware: [
        flip(),
        offset(({ placement }) => ({
          mainAxis: placement.startsWith('left')
            ? submenuLeftMainAxisOffset
            : submenuMainAxisOffset,
          crossAxis: -6,
        })),
      ],
      strategy: 'fixed',
    });
    const { getReferenceProps, getFloatingProps } = useInteractions([
      useHover(floatingContext, {
        delay: 100,
        enabled: hasChildren,
        handleClose: safePolygon({
          requireIntent: false,
        }),
      }),
    ]);

    const prefix = usePrefix();
    const context = useContext(MenuContext);

    const menuItem = useRef<MenuItemElement>(null);
    const ref = useMergedRefs([forwardRef, menuItem, refs.setReference]);

    const isDisabled = disabled && !hasChildren;
    const isDanger = kind === 'danger' && !hasChildren;
    const isLink = Boolean(href) && !hasChildren;
    const hasDangerDescription = isDanger && Boolean(dangerDescription);

    function registerItem() {
      context.dispatch({
        type: 'registerItem',
        payload: {
          ref: menuItem,
          disabled: disabled ?? false,
        },
      });
    }

    function openSubmenu() {
      if (!menuItem.current) {
        return;
      }

      setSubmenuOpen(true);
    }

    function closeSubmenu() {
      setSubmenuOpen(false);
    }

    function handleClick(
      e: KeyboardEvent<HTMLLIElement> | MouseEvent<HTMLLIElement>
    ) {
      if (!isDisabled) {
        if (hasChildren) {
          openSubmenu();
        } else {
          context.state.requestCloseRoot(e);

          if (onClick) {
            onClick(e);
          }
        }
      }
    }

    // Avoid stray keyup event from MenuButton affecting MenuItem, and vice versa.
    // Keyboard click is handled differently for <button> vs. <li> and for Enter vs. Space.  See
    // https://www.stefanjudis.com/today-i-learned/keyboard-button-clicks-with-space-and-enter-behave-differently/.
    const pendingKeyboardClick = useRef(false);

    const keyboardClickEvent = (e: KeyboardEvent) =>
      match(e, keys.Enter) || match(e, keys.Space);

    function handleMouseDown(e: MouseEvent<HTMLLIElement>) {
      if (isDisabled) {
        e.preventDefault();
      }
    }

    function handleKeyDown(e: KeyboardEvent<HTMLLIElement>) {
      if (hasChildren && match(e, keys.ArrowRight)) {
        openSubmenu();
        requestAnimationFrame(() => {
          refs.floating.current?.focus();
        });
        e.stopPropagation();
        e.preventDefault();
      }

      if (isLink) {
        // The browser follows a focused link on Enter, but not on Space.
        pendingKeyboardClick.current = match(e, keys.Space);

        if (pendingKeyboardClick.current) {
          // Keep the page from scrolling.
          e.preventDefault();
        }
      } else {
        pendingKeyboardClick.current = keyboardClickEvent(e);
      }

      if (rest.onKeyDown) {
        rest.onKeyDown(e);
      }
    }

    function handleKeyUp(e: KeyboardEvent<HTMLLIElement>) {
      if (pendingKeyboardClick.current && keyboardClickEvent(e)) {
        if (isLink) {
          menuItem.current?.click();
        } else {
          handleClick(e);
        }
      }

      pendingKeyboardClick.current = false;
    }

    const classNames = cx(className, `${prefix}--menu-item`, {
      [`${prefix}--menu-item--disabled`]: isDisabled,
      [`${prefix}--menu-item--danger`]: isDanger,
    });

    // on first render, register this menuitem in the context's state
    // (used for keyboard navigation)
    useEffect(() => {
      registerItem();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Set RTL based on the document direction or `LayoutDirection`
    const { direction } = useLayoutDirection();
    useEffect(() => {
      if (document?.dir === 'rtl' || direction === 'rtl') {
        setRtl(true);
      } else {
        setRtl(false);
      }
    }, [direction]);

    useEffect(() => {
      if (IconElement && !context.state.hasIcons) {
        context.dispatch({ type: 'enableIcons' });
      }
    }, [IconElement, context.state.hasIcons, context]);

    useEffect(() => {
      Object.keys(floatingStyles).forEach((style) => {
        if (refs.floating.current && style !== 'position') {
          refs.floating.current.style[style] = floatingStyles[style];
        }
      });
    }, [floatingStyles, refs.floating]);

    const assistiveId = useId('danger-description');

    const itemProps: LiHTMLAttributes<HTMLLIElement> = {
      role: 'menuitem',
      ...rest,
      className: classNames,
      tabIndex: !disabled ? 0 : -1,
      'aria-disabled': isDisabled ?? undefined,
      'aria-haspopup': hasChildren ?? undefined,
      'aria-expanded': hasChildren ? submenuOpen : undefined,
      onMouseDown: handleMouseDown,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onKeyUp: handleKeyUp,
      title: label,
      ...getReferenceProps(),
    };

    const content = (
      <>
        <div className={`${prefix}--menu-item__selection-icon`}>
          {rest['aria-checked'] && <Checkmark />}
        </div>
        <div className={`${prefix}--menu-item__icon`}>
          {IconElement && <IconElement />}
        </div>
        <Text as="div" className={`${prefix}--menu-item__label`}>
          {label}
        </Text>
        {hasDangerDescription && (
          <span id={assistiveId} className={`${prefix}--visually-hidden`}>
            {dangerDescription}
          </span>
        )}
        {shortcut && !hasChildren && (
          <div className={`${prefix}--menu-item__shortcut`}>{shortcut}</div>
        )}
        {hasChildren && (
          <>
            <div className={`${prefix}--menu-item__shortcut`}>
              {rtl ? <CaretLeft /> : <CaretRight />}
            </div>
            <Menu
              label={label}
              open={submenuOpen}
              onClose={() => {
                closeSubmenu();
                menuItem.current?.focus();
              }}
              ref={refs.setFloating}
              {...getFloatingProps()}>
              {children}
            </Menu>
          </>
        )}
      </>
    );

    return (
      <FloatingFocusManager
        context={floatingContext}
        order={['reference', 'floating']}
        modal={false}>
        {isLink ? (
          <li role="none" className={`${prefix}--menu-item-link`}>
            <a
              {...(itemProps as HTMLAttributes<HTMLElement>)}
              // A disabled link has no `href`, so that it can't be followed.
              // https://www.scottohara.me/blog/2021/05/28/disabled-links.html
              href={isDisabled ? undefined : href}
              download={download}
              hrefLang={hrefLang}
              ping={ping}
              referrerPolicy={referrerPolicy}
              rel={rel ?? (target === '_blank' ? 'noopener' : undefined)}
              target={target}
              ref={ref as Ref<HTMLAnchorElement>}>
              {content}
            </a>
          </li>
        ) : (
          <li {...itemProps} ref={ref as Ref<HTMLLIElement>}>
            {content}
          </li>
        )}
      </FloatingFocusManager>
    );
  }
);

MenuItem.propTypes = {
  /**
   * Optionally provide another Menu to create a submenu. props.children can't be used to specify the content of the MenuItem itself. Use props.label instead.
   */
  children: PropTypes.node,

  /**
   * Additional CSS class names.
   */
  className: PropTypes.string,

  /**
   * Specify the message read by screen readers for the danger menu item variant
   */
  dangerDescription: PropTypes.string,

  /**
   * Specify whether the MenuItem is disabled or not.
   */
  disabled: PropTypes.bool,

  /**
   * Provide a URL to render the MenuItem as a link. Has no effect if the MenuItem has a submenu.
   */
  href: PropTypes.string,

  /**
   * Specify the kind of the MenuItem.
   */
  kind: PropTypes.oneOf(['default', 'danger']),

  /**
   * A required label titling the MenuItem. Will be rendered as its text content.
   */
  label: PropTypes.string.isRequired,

  /**
   * Provide an optional function to be called when the MenuItem is clicked.
   */
  onClick: PropTypes.func,

  /**
   * A component used to render an icon.
   */
  renderIcon: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),

  /**
   * Specify the relationship between the current page and the linked URL. Only applies if `href` is set.
   */
  rel: PropTypes.string,

  /**
   * Provide a shortcut for the action of this MenuItem. Note that the component will only render it as a hint but not actually register the shortcut.
   */
  shortcut: PropTypes.string,

  /**
   * Specify where to open the linked URL. Only applies if `href` is set.
   */
  target: PropTypes.string,
};

export interface MenuItemSelectableProps
  extends Omit<MenuItemProps, 'onChange' | keyof MenuItemAnchorProps> {
  /**
   * Specify whether the option should be selected by default.
   */
  defaultSelected?: boolean;

  /**
   * Provide an optional function to be called when the selection state changes.
   */
  onChange?: (checked: boolean) => void;

  /**
   * Controls the state of this option.
   */
  selected?: boolean;
}

export const MenuItemSelectable = forwardRef<
  HTMLLIElement,
  MenuItemSelectableProps
>(function MenuItemSelectable(
  { className, defaultSelected, label, onChange, selected, ...rest },
  forwardRef
) {
  const prefix = usePrefix();
  const context = useContext(MenuContext);

  const [checked, setChecked] = useControllableState({
    value: selected,
    onChange,
    defaultValue: defaultSelected ?? false,
  });

  function handleClick() {
    setChecked(!checked);
  }

  useEffect(() => {
    if (!context.state.hasSelectableItems) {
      context.dispatch({ type: 'enableSelectableItems' });
    }
  }, [context.state.hasSelectableItems, context]);

  const classNames = cx(className, `${prefix}--menu-item-selectable--selected`);

  return (
    <MenuItem
      {...rest}
      ref={forwardRef}
      label={label}
      className={classNames}
      role="menuitemcheckbox"
      aria-checked={checked}
      onClick={handleClick}
    />
  );
});

MenuItemSelectable.propTypes = {
  /**
   * Additional CSS class names.
   */
  className: PropTypes.string,

  /**
   * Specify whether the option should be selected by default.
   */
  defaultSelected: PropTypes.bool,

  /**
   * A required label titling this option.
   */
  label: PropTypes.string.isRequired,

  /**
   * Provide an optional function to be called when the selection state changes.
   */
  onChange: PropTypes.func,

  /**
   * Pass a bool to props.selected to control the state of this option.
   */
  selected: PropTypes.bool,
};

export interface MenuItemGroupProps extends ComponentProps<'ul'> {
  /**
   * A collection of MenuItems to be rendered within this group.
   */
  children?: ReactNode;

  /**
   * Additional CSS class names.
   */
  className?: string;

  /**
   * A required label titling this group.
   */
  label: string;
}

export const MenuItemGroup = forwardRef<HTMLLIElement, MenuItemGroupProps>(
  function MenuItemGroup({ children, className, label, ...rest }, forwardRef) {
    const prefix = usePrefix();

    const classNames = cx(className, `${prefix}--menu-item-group`);

    return (
      <li className={classNames} role="none" ref={forwardRef}>
        <ul {...rest} role="group" aria-label={label}>
          {children}
        </ul>
      </li>
    );
  }
);

MenuItemGroup.propTypes = {
  /**
   * A collection of MenuItems to be rendered within this group.
   */
  children: PropTypes.node,

  /**
   * Additional CSS class names.
   */
  className: PropTypes.string,

  /**
   * A required label titling this group.
   */
  label: PropTypes.string.isRequired,
};

export interface MenuItemRadioGroupProps<Item>
  extends Omit<ComponentProps<'ul'>, 'onChange'> {
  /**
   * Additional CSS class names.
   */
  className?: string;

  /**
   * Specify the default selected item. Must match the type of props.items.
   */
  defaultSelectedItem?: Item;

  /**
   * Converts an item into a string for display.
   */
  itemToString?: (item: Item) => string;

  /**
   * Provide the options for this radio group. Can be of any type, as long as you provide an appropriate props.itemToString function.
   */
  items: Item[];

  /**
   * A required label titling this radio group.
   */
  label: string;

  /**
   * Provide an optional function to be called when the selection changes.
   */
  onChange?: (selectedItem: Item) => void;

  /**
   * Provide props.selectedItem to control the state of this radio group. Must match the type of props.items.
   */
  selectedItem?: Item;
}

export const MenuItemRadioGroup = forwardRef(function MenuItemRadioGroup<Item>(
  {
    className,
    defaultSelectedItem,
    items,
    itemToString = defaultItemToString,
    label,
    onChange,
    selectedItem,
    ...rest
  }: MenuItemRadioGroupProps<Item>,
  forwardRef: ForwardedRef<HTMLLIElement>
) {
  const prefix = usePrefix();
  const context = useContext(MenuContext);

  const [selection, setSelection] = useControllableState({
    value: selectedItem,
    onChange,
    defaultValue: defaultSelectedItem ?? ({} as Item),
  });

  function handleClick(item) {
    setSelection(item);
  }

  useEffect(() => {
    if (!context.state.hasSelectableItems) {
      context.dispatch({ type: 'enableSelectableItems' });
    }
  }, [context.state.hasSelectableItems, context]);

  const classNames = cx(className, `${prefix}--menu-item-radio-group`);

  return (
    <li className={classNames} role="none" ref={forwardRef}>
      <ul {...rest} role="group" aria-label={label}>
        {items.map((item, i) => (
          <MenuItem
            key={i}
            label={itemToString(item)}
            role="menuitemradio"
            aria-checked={item === selection}
            onClick={() => {
              handleClick(item);
            }}
          />
        ))}
      </ul>
    </li>
  );
});

MenuItemRadioGroup.propTypes = {
  /**
   * Additional CSS class names.
   */
  className: PropTypes.string,

  /**
   * Specify the default selected item. Must match the type of props.items.
   */
  defaultSelectedItem: PropTypes.any,

  /**
   * Converts an item into a string for display.
   */
  itemToString: PropTypes.func,

  /**
   * Provide the options for this radio group. Can be of any type, as long as you provide an appropriate props.itemToString function.
   */
  items: PropTypes.array,

  /**
   * A required label titling this radio group.
   */
  label: PropTypes.string.isRequired,

  /**
   * Provide an optional function to be called when the selection changes.
   */
  onChange: PropTypes.func,

  /**
   * Provide props.selectedItem to control the state of this radio group. Must match the type of props.items.
   */
  selectedItem: PropTypes.any,
};

export interface MenuItemDividerProps extends ComponentProps<'li'> {
  /**
   * Additional CSS class names.
   */
  className?: string;
}

export const MenuItemDivider = forwardRef<HTMLLIElement, MenuItemDividerProps>(
  function MenuItemDivider({ className, ...rest }, forwardRef) {
    const prefix = usePrefix();

    const classNames = cx(className, `${prefix}--menu-item-divider`);

    return (
      // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- https://github.com/carbon-design-system/carbon/issues/20452
      <li {...rest} className={classNames} role="separator" ref={forwardRef} />
    );
  }
);

MenuItemDivider.propTypes = {
  /**
   * Additional CSS class names.
   */
  className: PropTypes.string,
};
