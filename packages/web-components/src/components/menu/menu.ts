/**
 * Copyright IBM Corp. 2024, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { LitElement, html } from 'lit';
import { prefix } from '../../globals/settings';
import { property, state, query } from 'lit/decorators.js';
import styles from './menu.scss?lit';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import HostListener from '../../globals/decorators/host-listener';
import HostListenerMixin from '../../globals/mixins/host-listener';
import { classMap } from 'lit/directives/class-map.js';
import {
  MenuContext,
  menuDefaultState,
  type MenuContextUpdate,
} from './menu-context';
import CDSmenuItem, { MENU_CLOSE_ROOT_EVENT } from './menu-item';
import { isFeatureFlagEnabled } from '../feature-flags';
import { consume, provide } from '@lit/context';
import { MENU_BACKGROUND_TOKEN, MENU_SIZE } from './defs';

export { MENU_SIZE };

/**
 * Menu.
 *
 * @element cds-menu
 * @deprecated Menus now always support both icons as well as selectable items and nesting.
 */

type activeItemType = {
  item: CDSmenuItem;
  parent: HTMLElement | null;
};

@customElement(`${prefix}-menu`)
class CDSMenu extends HostListenerMixin(LitElement) {
  @provide({ context: MenuContext })
  @consume({ context: MenuContext })
  context = {
    ...menuDefaultState,
    updateFromChild: (updatedItem: MenuContextUpdate) => {
      this.context = {
        ...this.context,
        ...updatedItem,
      };
    },
  };

  readonly spacing: number = 8; // distance to keep to window edges, in px

  /**
   * The menu element in the shadow DOM.
   */
  @query(`.${prefix}--menu`)
  private _menuElement?: HTMLElement;

  /**
   * The default slot element in the shadow DOM.
   */
  @query('slot')
  private _slotElement?: HTMLSlotElement;

  /**
   * Items.
   */
  @state()
  items: Element[] | undefined = [];

  /**
   * Active list Items.
   */
  @state()
  activeitems: activeItemType[] = [];

  /**
   * Label for the menu.
   */
  @property({ type: String })
  label;
  /**
   * Parent state.
   */
  @property({ type: Boolean })
  isChild = false;
  /**
   * Action button width.
   */
  @property()
  actionButtonWidth;
  /**
   * Checks if document direction is rtl.
   */
  @property({ type: Boolean })
  isRtl = false;
  /**
   * Checks if Menu is root menu or not.
   */
  @property({ type: Boolean })
  isRoot = true;

  /**
   * Document direction.
   */
  @property({ type: String })
  direction = 'ltr';
  /**
   * Open value for the menu.
   */
  @property({ type: Boolean, reflect: true })
  open = false;
  /**
   * Active element in the DOM.
   */
  @property({ type: HTMLElement })
  focusreturn;
  /**
   * Position of the Menu.
   */
  @property()
  position = [-1, -1];
  /**
   * Size attribute.
   */
  @property({ attribute: true })
  size = MENU_SIZE.SMALL;
  /**
   * Deprecated: Menus now always support both icons as well as selectable items and nesting. The mode of this menu. Defaults to full. full supports nesting and selectable menu items, but no icons. basic supports icons but no nesting or selectable menu items.

    This prop is not intended for use and will be set by the respective implementation (like useContextMenu, MenuButton, and ComboButton).
   */
  @property()
  mode;

  /**
   * Specify the background token to use. Default is 'layer'.
   */
  @property({ type: String, attribute: 'background-token' })
  backgroundToken = MENU_BACKGROUND_TOKEN.LAYER;

  /**
   * Specify whether a border should be rendered on the menu
   */
  @property({ type: Boolean })
  border = false;

  /**
   * Specify how the menu should align with the button element
   */
  @property({ type: String })
  menuAlignment;
  /**
   * Position of the Menu in X axis.
   */
  @property()
  x: number | number[] = 0;
  /**
   * Position of the Menu in Y axis.
   */
  @property()
  y: number | number[] = 0;

  /**
   * The item that last received focus, so focus can be restored if a DOM
   * change (removing or moving that item) displaces it.
   */
  private _lastFocused?: { item: HTMLElement; index: number };

  @HostListener('focusin')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore: The decorator refers to this method but TS thinks this method is not referred to
  private _handleFocusIn = () => {
    const index = this._findFocusedItemIndex();
    this._lastFocused =
      index > -1 ? { item: this.activeitems[index].item, index } : undefined;
  };

  @HostListener('focusout')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore: The decorator refers to this method but TS thinks this method is not referred to
  private _handleBlur = (e: FocusEvent) => {
    // Focus moved to another element. When a focused item is removed or moved
    // the browser fires focusout without a relatedTarget, so keep the record to
    // restore focus on slotchange.
    if (e.relatedTarget) {
      this._lastFocused = undefined;
    }
    const { isRoot } = this.context;
    // Close the menu if all of the following are met:
    // * The menu is open
    // * The focusout event is on the root menu
    // * Focus is moving outside the menu
    if (this.open && isRoot && !this.contains(e.relatedTarget as Node)) {
      this.dispatchCloseEvent(e);
    }
  };

  /**
   * The name of the custom event fired when the the Menu should be closed.
   */
  static get eventOnClose() {
    return `${prefix}-menu-closed`;
  }
  /**
   * The name of the custom event fired when the the Menu should be opened.
   */
  static get eventOnOpen() {
    return `${prefix}-menu-opened`;
  }
  updated(changedProperties) {
    if (changedProperties.has('size')) {
      // Nested submenus are sized from the root menu when their item renders,
      // so the items need to render again to pick up the new size.
      this.querySelectorAll<CDSmenuItem>(`${prefix}-menu-item`).forEach(
        (item) => item.requestUpdate()
      );
    }
    if (changedProperties.has('open')) {
      if (this.open) {
        this._handleOpen();
      } else {
        this._handleClose();
      }
    }
  }
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('icon-detect', () => {
      this._menuElement?.classList.add(`${prefix}--menu--with-icons`);
    });
    this.addEventListener(
      MENU_CLOSE_ROOT_EVENT,
      this._handleRootCloseRequest as EventListener
    );
  }

  disconnectedCallback() {
    this.removeEventListener(
      MENU_CLOSE_ROOT_EVENT,
      this._handleRootCloseRequest as EventListener
    );
    super.disconnectedCallback();
  }
  async firstUpdated() {
    this.isRtl = this._isRtlDirection();
    this.isRoot = this.context.isRoot;

    if (this.isChild) {
      this._newContextCreate();
    }
    await this.updateComplete;
    this._registerMenuItems();
    this._setActiveItems();

    this._slotElement?.addEventListener('slotchange', () => {
      this._registerMenuItems();
      this._setActiveItems();
      this._restoreFocusIfDisplaced();
    });
  }
  render() {
    const {
      open,
      menuAlignment,
      label,
      position,
      _handleKeyDown: handleKeyDown,
    } = this;
    const menuClasses = classMap({
      [`${prefix}--menu`]: true,
      [`${prefix}--menu--${this.size}`]: this.size,
      [`${prefix}--menu--box-shadow-top`]:
        menuAlignment && menuAlignment.slice(0, 3) === 'top',
      [`${prefix}--menu--open`]: open,
      [`${prefix}--menu--shown`]: position[0] >= 0 && position[1] >= 0,
      [`${prefix}--menu--with-selectable-items`]:
        this.context.hasSelectableItems,
      // In v12 the menu always renders a border
      [`${prefix}--menu--border`]:
        this.border || isFeatureFlagEnabled('enable-v12-release', this),
      [`${prefix}--menu--background-token__background`]:
        this.backgroundToken === MENU_BACKGROUND_TOKEN.BACKGROUND,
    });
    return html`
      <ul
        class="${menuClasses}"
        aria-label="${label}"
        tabindex="-1"
        @keydown="${handleKeyDown}"
        role="menu">
        <slot></slot>
      </ul>
    `;
  }

  _handleKeyDown = (e: KeyboardEvent) => {
    const { isRoot } = this.context;
    e.stopPropagation();
    // if the user presses escape or this is a submenu
    // and the user presses ArrowLeft, close it

    if (e.key === 'Escape' || (!isRoot && e.key === 'ArrowLeft')) {
      this.dispatchCloseEvent(e);
    } else {
      // Prevent scrolling when navigating menu items
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
      }
      this._focusItem(e);
    }
  };

  /**
   * Index in `activeitems` of the item that currently has focus, or -1.
   */
  private _findFocusedItemIndex = () => {
    const shadowRootActiveEl = this._findActiveElementInShadowRoot(document);
    return this.activeitems.findIndex((activeItem) => {
      return (
        shadowRootActiveEl == activeItem.item ||
        activeItem.item.shadowRoot?.activeElement === shadowRootActiveEl
      );
    });
  };

  /**
   * Restores focus after a slot change removed or moved the focused item.
   * Only acts when focus was last inside this open menu and has been dropped
   * to the body, so focus is never taken from an outside control.
   */
  private _restoreFocusIfDisplaced = () => {
    const last = this._lastFocused;
    const active = document.activeElement;
    if (!this.open || !last || (active && active !== document.body)) {
      return;
    }
    const sameItemIndex = this.activeitems.findIndex(
      (activeItem) => activeItem.item === last.item
    );
    const index =
      sameItemIndex > -1
        ? sameItemIndex
        : Math.min(last.index, this.activeitems.length - 1);
    this.activeitems[index]?.item?.focus();
  };

  _focusItem = (e: KeyboardEvent | undefined) => {
    let currentItem: number;

    if (document.activeElement?.tagName !== 'CDS-MENU') {
      currentItem = this._findFocusedItemIndex();
    } else {
      currentItem = 0;
    }

    let indexToFocus = currentItem;
    // if currentItem is -1, no menu item is focused yet.
    // in this case, the first item should receive focus.
    if (currentItem === -1) {
      indexToFocus = 0;
    } else if (e) {
      if (e.key === 'ArrowUp') {
        indexToFocus = indexToFocus - 1;
      }
      if (e.key === 'ArrowDown') {
        indexToFocus = indexToFocus + 1;
      }
    }
    if (indexToFocus < 0) {
      indexToFocus = this.activeitems.length - 1;
    }
    if (indexToFocus >= this.activeitems.length) {
      indexToFocus = 0;
    }

    if (indexToFocus !== currentItem) {
      this.activeitems[indexToFocus]?.item?.focus();
    }
  };
  _findActiveElementInShadowRoot = (shadowRoot) => {
    if (shadowRoot === null) return null;

    let activeElement = shadowRoot.activeElement;
    while (
      activeElement &&
      activeElement.shadowRoot &&
      activeElement.shadowRoot.activeElement
    ) {
      activeElement = activeElement.shadowRoot.activeElement;
    }
    return activeElement;
  };

  _notEmpty = (value: number | null | undefined) => {
    return value !== null && value !== undefined;
  };
  _fitValue = (range: number[], axis: 'x' | 'y') => {
    const { isRoot } = this.context;

    // const isRoot =  false
    const { width, height } = (
      this._menuElement ?? this
    ).getBoundingClientRect();
    const alignment = isRoot ? 'vertical' : 'horizontal';

    // The submenu is positioned against the menu item, which in v12 is inset
    // from the menu's edge by the menu's inline padding ($spacing-02 = 4px).
    // Adjust the offset accordingly (by 4px).
    const submenuOffset = isRoot
      ? 0
      : isFeatureFlagEnabled('enable-v12-release', this)
        ? -6
        : -2;

    const axes = {
      x: {
        max: window.innerWidth,
        size: width,
        anchor: alignment === 'horizontal' ? range[1] : range[0],
        reversedAnchor: alignment === 'horizontal' ? range[0] : range[1],
        offset: submenuOffset,
      },
      y: {
        max: window.innerHeight,
        size: height,
        anchor: alignment === 'horizontal' ? range[0] : range[1],
        reversedAnchor: alignment === 'horizontal' ? range[1] : range[0],
        offset: isRoot ? 0 : 4, // top padding in menu, used to align the menu items
      },
    };

    // Avoid that the Menu render incorrectly when the position is set in the right side of the screen
    if (
      this.actionButtonWidth &&
      this.actionButtonWidth < axes.x.size &&
      (this.menuAlignment === 'bottom' || this.menuAlignment === 'top')
    ) {
      axes.x.size = this.actionButtonWidth;
    }

    // if 'axes.x.anchor' is lower than 87px dynamically switch render side
    if (
      this.actionButtonWidth &&
      (this.menuAlignment === 'bottom-end' ||
        this.menuAlignment === 'top-end') &&
      axes.x.anchor >= 87 &&
      this.actionButtonWidth < axes.x.size
    ) {
      const diff = axes.x.anchor + axes.x.reversedAnchor;
      axes.x.anchor = axes.x.anchor + diff;
    }

    const { max, size, anchor, reversedAnchor, offset } = axes[axis];

    // get values for different scenarios, set to false if they don't work
    const options = [
      // towards max (preferred)
      max - this.spacing - size - anchor >= 0 ? anchor - offset : false,

      // towards min / reversed (first fallback)
      reversedAnchor - size >= 0 ? reversedAnchor - size + offset : false,

      // align at max (second fallback)
      max - this.spacing - size,
    ];
    const topAlignment =
      this.menuAlignment === 'top' ||
      this.menuAlignment === 'top-end' ||
      this.menuAlignment === 'top-start';
    // If the tooltip is not visible in the top, switch to the bototm
    if (
      typeof options[0] === 'number' &&
      topAlignment &&
      options[0] >= 0 &&
      !options[1] &&
      axis === 'y'
    ) {
      this.style.transform = 'translate(0)';
    } else if (topAlignment && !options[0] && axis === 'y') {
      options[0] = anchor - offset;
    }

    // Previous array `options`, has at least one item that is a number (the last one - second fallback).
    // That guarantees that the return of `find()` will always be a number
    // and we can safely add the numeric casting `as number`.
    const bestOption = options.find((option) => option !== false) as number;

    return bestOption >= this.spacing ? bestOption : this.spacing;
  };
  _getPosition = (x: number | (number | null | undefined)[]) => {
    if (Array.isArray(x)) {
      // has to be of length 2
      const filtered = x.filter(this._notEmpty);
      if (filtered.length === 2) {
        return filtered;
      } else {
        return;
      }
    } else {
      return [x, x];
    }
  };

  _isRtlDirection = () => {
    return (
      this.direction === 'rtl' || getComputedStyle(this).direction === 'rtl'
    );
  };

  /**
   * Converts a measured viewport range into distances from the viewport's
   * inline start.
   *
   * Endpoints swap in rtl because mirroring reverses their order: a box's left
   * edge is the nearer edge measured from the left, but the farther edge
   * measured from the right.
   */
  _toInlineRange = (range: number[]) => {
    if (!this._isRtlDirection()) {
      return range;
    }

    const max = window.innerWidth;
    return [max - range[1], max - range[0]];
  };

  _calculatePosition = () => {
    const ranges = {
      x: this._getPosition(this.x),
      y: this._getPosition(this.y),
    };

    if (!ranges.x || !ranges.y) {
      return [-1, -1];
    }

    const x = this.context.isRoot
      ? (ranges.x as number[])
      : this._toInlineRange(ranges.x as number[]);

    return [
      this._fitValue(x, 'x') ?? -1,
      this._fitValue(ranges.y as number[], 'y') ?? -1,
    ];
  };
  _handleOpen = async () => {
    const pos = this._calculatePosition();
    this.style.insetInlineStart = `${pos[0]}px`;
    this.style.insetInlineEnd = `initial`;
    this.style.insetBlockStart = `${pos[1]}px`;
    this.position = pos;

    await this.updateComplete;
    this._registerMenuItems();
    this._setActiveItems();
    this.activeitems[0]?.item?.focus();

    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
    };
    if (
      this.dispatchEvent(
        new CustomEvent((this.constructor as typeof CDSMenu).eventOnOpen, init)
      )
    ) {
      this.dispatchEvent(
        new CustomEvent((this.constructor as typeof CDSMenu).eventOnOpen, init)
      );
    }
  };
  dispatchCloseEvent = (e?: Event) => {
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: {
        triggeredBy: e?.target,
        triggerEventType: e?.type,
      },
    };
    if (
      this.dispatchEvent(
        new CustomEvent((this.constructor as typeof CDSMenu).eventOnClose, init)
      )
    ) {
      this.dispatchEvent(
        new CustomEvent((this.constructor as typeof CDSMenu).eventOnClose, init)
      );
    }
  };
  private _handleClose = () => {
    this._lastFocused = undefined;
    this.position = [-1, -1];
    this.style.removeProperty('inset-inline-start');
    this.style.removeProperty('inset-inline-end');
    this.style.removeProperty('inset-block-start');
  };
  private _handleRootCloseRequest = (
    event: CustomEvent<{ triggerEvent?: Event }>
  ) => {
    if (!this.context?.isRoot) {
      return;
    }

    this.dispatchCloseEvent(event.detail?.triggerEvent ?? event);
  };
  _newContextCreate = () => {
    this.context = {
      ...this.context,
      isRoot: false,
      size: this.size,
    };
  };
  _registerMenuItems = () => {
    let items;
    if (this.isChild) {
      const submenuSlot = this.querySelector(
        'slot[name="submenu"]'
      ) as HTMLSlotElement | null;
      items = submenuSlot?.assignedElements() ?? [];
    } else {
      items = this._slotElement?.assignedElements() ?? [];
    }
    this.items = items?.filter((item) => {
      if (item.tagName === 'CDS-MENU-ITEM') {
        return !(item as CDSmenuItem).disabled;
      }
      return item.tagName !== 'CDS-MENU-ITEM-DIVIDER';
    });
  };
  _setActiveItems = () => {
    this.activeitems = [];

    this.items?.map((item) => {
      let activeItem: activeItemType;
      switch (item.tagName) {
        case 'CDS-MENU-ITEM-RADIO-GROUP': {
          const slotElements = item.querySelectorAll(`${prefix}-menu-item`);
          if (slotElements?.length) {
            for (const entry of slotElements.entries()) {
              activeItem = {
                item: entry[1] as CDSmenuItem,
                parent: item as HTMLElement,
              };
              this.activeitems = [...this.activeitems, activeItem];
            }
          }
          break;
        }
        case 'CDS-MENU-ITEM-GROUP': {
          const slotElements = item.shadowRoot
            ?.querySelector('slot')
            ?.assignedElements();
          slotElements?.map((el) => {
            activeItem = {
              item: el as CDSmenuItem,
              parent: el as HTMLElement,
            };
            this.activeitems = [...this.activeitems, activeItem];
          });
          break;
        }
        case 'CDS-MENU-ITEM-SELECTABLE': {
          activeItem = {
            item: item.shadowRoot?.querySelector(
              `${prefix}-menu-item`
            ) as CDSmenuItem,
            parent: item as HTMLElement,
          };
          this.activeitems = [...this.activeitems, activeItem];
          break;
        }
        default: {
          activeItem = {
            item: item as CDSmenuItem,
            parent: null,
          };
          this.activeitems = [...this.activeitems, activeItem];
        }
      }
    });
  };
  static styles = styles;
}
export default CDSMenu;
