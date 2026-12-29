/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import cx from 'classnames';
import PropTypes from 'prop-types';
import React, {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  forwardRef,
} from 'react';
import { keys, match } from '../../internal/keyboard';
import { usePrefix } from '../../internal/usePrefix';
import { warning } from '../../internal/warning';
import { Text } from '../Text';
import { useId } from '../../internal/useId';

type AnchorAttributeNames = Exclude<
  keyof AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof HTMLAttributes<HTMLElement>
>;

type AnchorAttributeProps = Omit<
  Pick<AnchorHTMLAttributes<HTMLAnchorElement>, AnchorAttributeNames>,
  'href' | 'type'
>;

interface OverflowMenuItemBaseProps extends HTMLAttributes<HTMLElement> {
  /**
   * The CSS class name to be placed on the button element
   */
  className?: string;

  /**
   * A callback to tell the parent menu component that the menu should be closed.
   */
  closeMenu?: () => void;

  /**
   * Specify the message read by screen readers for the danger overflow menu item variant
   */
  dangerDescription?: string;

  /**
   * `true` to make this menu item disabled.
   */
  disabled?: boolean;

  handleOverflowMenuItemFocus?: (options: {
    currentIndex?: number;
    direction: number;
  }) => void;

  /**
   * `true` to make this menu item a divider.
   */
  hasDivider?: boolean;

  index?: number;

  /**
   * The text to show for the menu item
   */
  itemText?: ReactNode;

  /**
   * `true` to make this menu item a danger button.
   */
  isDelete?: boolean;

  /**
   * accepts a ref to the button element
   */
  ref?: (element: HTMLElement) => void;

  /**
   * `true` to require the title attribute.
   */
  requireTitle?: boolean;

  /**
   * The title attribute.
   */
  title?: string;

  /**
   * The CSS class name to be placed on the wrapper element
   */
  wrapperClassName?: string;
}

type ButtonAttributeProps = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type'
>;

type ButtonOnlyProps = {
  [key in keyof AnchorAttributeProps]?: never;
};

export type OverflowMenuItemProps =
  | (OverflowMenuItemBaseProps &
      ButtonAttributeProps &
      ButtonOnlyProps & { href?: undefined })
  | (OverflowMenuItemBaseProps &
      AnchorAttributeProps & {
        /**
         * If given, overflow item will render as a link with the given href
         */
        href: string;
      });

const frFn = forwardRef<HTMLElement, OverflowMenuItemProps>;

const OverflowMenuItem = frFn((props, ref) => {
  const {
    className,
    closeMenu,
    dangerDescription = '',
    disabled = false,
    handleOverflowMenuItemFocus,
    hasDivider = false,
    href,
    isDelete = false,
    index,
    itemText = 'Provide itemText',
    onClick = () => {},
    onKeyDown = () => {},
    requireTitle,
    title,
    wrapperClassName,
    ...rest
  } = props;
  const prefix = usePrefix();

  function setTabFocus(evt) {
    if (match(evt, keys.ArrowDown)) {
      handleOverflowMenuItemFocus?.({
        currentIndex: index,
        direction: 1,
      });
    }
    if (match(evt, keys.ArrowUp)) {
      handleOverflowMenuItemFocus?.({
        currentIndex: index,
        direction: -1,
      });
    }
  }

  function handleClick(evt) {
    // The native `disabled` attribute has no effect on anchor elements, so
    // when rendered as a link the item must block activation itself to match
    // the disabled state conveyed via `aria-disabled`.
    if (disabled) {
      evt.preventDefault();
      evt.stopPropagation();
      return;
    }
    onClick(evt);
    if (closeMenu) {
      closeMenu();
    }
  }

  warning(
    !!closeMenu,
    '`<OverflowMenuItem>` detected missing `closeMenu` prop. ' +
      '`closeMenu` is required to let `<OverflowMenu>` close the menu upon actions on `<OverflowMenuItem>`. ' +
      'Please make sure `<OverflowMenuItem>` is a direct child of `<OverflowMenu>.'
  );

  const overflowMenuBtnClasses = cx(
    `${prefix}--overflow-menu-options__btn`,
    className
  );
  const overflowMenuItemClasses = cx(
    `${prefix}--overflow-menu-options__option`,
    {
      [`${prefix}--overflow-menu--divider`]: hasDivider,
      [`${prefix}--overflow-menu-options__option--danger`]: isDelete,
      [`${prefix}--overflow-menu-options__option--disabled`]: disabled,
    },
    wrapperClassName
  );

  const TagToUse = href ? 'a' : 'button';
  const hasDangerDescription = isDelete && Boolean(dangerDescription);

  const assistiveId = useId('danger-description');

  const OverflowMenuItemContent = (() => {
    if (typeof itemText !== 'string') {
      return itemText;
    }
    return (
      <>
        <div className={`${prefix}--overflow-menu-options__option-content`}>
          {itemText}
        </div>
        {hasDangerDescription && (
          <span id={assistiveId} className={`${prefix}--visually-hidden`}>
            {dangerDescription}
          </span>
        )}
      </>
    );
  })();

  return (
    <Text as="li" className={overflowMenuItemClasses} role="none">
      <TagToUse
        aria-disabled={disabled ? true : undefined}
        className={overflowMenuBtnClasses}
        disabled={disabled}
        href={href}
        onClick={handleClick}
        onKeyDown={(evt) => {
          setTabFocus(evt);
          onKeyDown(evt);
        }}
        role="menuitem"
        // ref as any: the type of `ref` is `ForwardedRef<HTMLButtonElement>` in `Button` component
        // but `OverflowMenuItem` can be rendered as `a` tag as well, which is `HTMLAnchorElement`
        // so we have to use `any` here
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- https://github.com/carbon-design-system/carbon/issues/20452
        ref={ref as any}
        tabIndex={-1}
        // itemText as any: itemText may be a ReactNode, but `title` only accepts string
        // to avoid compatibility issue, we use `any` here. Consider to enforce `itemText` to be `string?`
        // in the next major release
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- https://github.com/carbon-design-system/carbon/issues/20452
        title={requireTitle ? title || (itemText as any) : undefined}
        {...rest}>
        {OverflowMenuItemContent}
      </TagToUse>
    </Text>
  );
});

OverflowMenuItem.propTypes = {
  /**
   * The CSS class name to be placed on the button element
   */
  className: PropTypes.string,

  /**
   * A callback to tell the parent menu component that the menu should be closed.
   */
  closeMenu: PropTypes.func,

  /**
   * Specify the message read by screen readers for the danger overflow menu item variant
   */
  dangerDescription: PropTypes.string,

  /**
   * `true` to make this menu item disabled.
   */
  disabled: PropTypes.bool,

  handleOverflowMenuItemFocus: PropTypes.func,

  /**
   * `true` to make this menu item a divider.
   */
  hasDivider: PropTypes.bool,

  /**
   * If given, overflow item will render as a link with the given href
   */
  href: PropTypes.string,

  index: PropTypes.number,

  /**
   * `true` to make this menu item a "danger button".
   */
  isDelete: PropTypes.bool,

  /**
   * The text in the menu item.
   */
  itemText: PropTypes.node.isRequired,

  /**
   * event handlers
   */
  onBlur: PropTypes.func,
  onClick: PropTypes.func,
  onFocus: PropTypes.func,
  onKeyDown: PropTypes.func,
  onKeyUp: PropTypes.func,
  onMouseDown: PropTypes.func,
  onMouseEnter: PropTypes.func,
  onMouseLeave: PropTypes.func,
  onMouseUp: PropTypes.func,

  /**
   * `true` if this menu item has long text and requires a browser tooltip
   */
  requireTitle: PropTypes.bool,

  /**
   * Specify a title for the OverflowMenuItem
   */
  title: PropTypes.string,

  /**
   * The CSS class name to be placed on the wrapper list item element
   */
  wrapperClassName: PropTypes.string,
};

export default OverflowMenuItem;
