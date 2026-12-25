/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import CDSFloatingMenu, {
  FLOATING_MENU_DIRECTION,
  getMenuOffset,
  type MenuOffset,
} from '../floating-menu/floating-menu';
import { NAVIGATION_DIRECTION, OVERFLOW_MENU_SIZE } from './defs';

import CDSOverflowMenuItem from './overflow-menu-item';
import HostListener from '../../globals/decorators/host-listener';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { html } from 'lit';
import { indexOf } from '../../globals/internal/collection-helpers';
import { prefix } from '../../globals/settings';
import { property } from 'lit/decorators.js';
import styles from './overflow-menu.scss?lit';

/**
 * @param index The index
 * @param length The length of the array.
 * @returns The new index, adjusting overflow/underflow.
 */
const capIndex = (index: number, length: number) => {
  if (index < 0) {
    return length - 1;
  }
  if (index >= length) {
    return 0;
  }
  return index;
};

const ignoredMenuItemKeys = new Set(['Home', 'End', 'ArrowLeft', 'ArrowRight']);

/**
 * Overflow menu body.
 *
 * @element cds-overflow-menu-body
 */
@customElement(`${prefix}-overflow-menu-body`)
class CDSOverflowMenuBody extends CDSFloatingMenu {
  /**
   * The menu direction.
   */
  @property()
  direction = FLOATING_MENU_DIRECTION.BOTTOM;

  /**
   * How the menu is aligned to the trigger button.
   */
  @property({ type: Boolean, reflect: true })
  flipped = false;

  /**
   * `true` if the menu should be open.
   *
   * @private
   */
  @property({ type: Boolean, reflect: true })
  open = false;

  selected: CDSOverflowMenuItem | null = null;

  /**
   * The direction to go back to when the menu closes, if `autoalign` changed it.
   */
  private _originalDirection: {
    property: FLOATING_MENU_DIRECTION;
    attribute: string | null;
  } | null = null;

  /**
   * The overflow menu size.
   */
  @property({ reflect: true })
  size?: OVERFLOW_MENU_SIZE;

  /**
   * The adjustment in position applied to the floating menu.
   */
  @property({ attribute: false })
  menuOffset?: MenuOffset;

  /**
   * The adjustment in position applied to the floating menu when flipped.
   */
  @property({ attribute: false })
  menuOffsetFlip?: MenuOffset;

  /**
   * Gets the appropriate offset (menuOffset or menuOffsetFlip) based on the flipped state.
   * If no offset is provided, falls back to the default centering behavior.
   * Overrides `getOffsetConfig` in `CDSFloatingMenu`.
   *
   * @returns The menu offset configuration (object, function, or undefined).
   */
  protected getOffsetConfig(): MenuOffset | undefined {
    const offset = this.flipped ? this.menuOffsetFlip : this.menuOffset;

    if (!offset) {
      const trigger = this.parent as HTMLElement;
      return getMenuOffset(this, this.direction, trigger, this.flipped);
    }

    return offset;
  }

  /**
   * @param currentItem The currently selected item.
   * @param direction The navigation direction.
   * @returns The item to be selected.
   */
  protected _getNextItem(currentItem: CDSOverflowMenuItem, direction: number) {
    const { selectorItemEnabled } = this
      .constructor as typeof CDSOverflowMenuBody;
    const menuItems = this.querySelectorAll(selectorItemEnabled);
    const currentIndex = indexOf(menuItems, currentItem);
    const nextIndex = capIndex(currentIndex + direction, menuItems.length);
    return nextIndex === currentIndex ? null : menuItems[nextIndex];
  }

  /**
   * Navigates through overflow menu items.
   *
   * @param direction `-1` to navigate backward, `1` to navigate forward.
   */
  protected _navigate(direction: number) {
    if (this.selected) {
      const nextItem = this._getNextItem(this.selected, direction);
      (nextItem as HTMLElement)?.focus();
    }
  }

  /**
   * Handles `keydown` event on the menu body.
   */
  @HostListener('keydown')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore: The decorator refers to this method but TS thinks this method is not referred to
  protected _handleKeydown = async (event: KeyboardEvent) => {
    const { key } = event;
    if (this.open) {
      /**
       * sets this.selected to focused menu item. the menu item is focused
       * automatically due to FocusMixin
       */
      if (this.contains(document.activeElement)) {
        this.selected = document.activeElement as CDSOverflowMenuItem;
      }

      if (key in NAVIGATION_DIRECTION) {
        event.preventDefault();
        this._navigate(NAVIGATION_DIRECTION[key]);
        return;
      }

      if (key === 'Escape') {
        event.preventDefault();

        const menuTrigger = this.parent as HTMLElement | null;
        this.open = false;

        if (menuTrigger && 'open' in menuTrigger) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (menuTrigger as any).open = false;
        }

        requestAnimationFrame(() => {
          const triggerButton =
            menuTrigger?.shadowRoot?.querySelector(
              `button.${prefix}--overflow-menu`
            ) || menuTrigger?.querySelector(`button.${prefix}--overflow-menu`);

          if (triggerButton) {
            (triggerButton as HTMLElement).focus();
          }
        });
        return;
      }

      const items = this.querySelectorAll(
        CDSOverflowMenuBody.selectorItemEnabled
      );
      const activeElement =
        document.activeElement?.shadowRoot?.activeElement ??
        document.activeElement;
      const eventPath = event.composedPath();
      const isInsideMenu = Array.from(items).some(
        (item) =>
          eventPath.includes(item) ||
          item === document.activeElement ||
          item.contains(activeElement)
      );

      if (isInsideMenu && ignoredMenuItemKeys.has(key)) {
        event.preventDefault();
        return;
      }

      if (isInsideMenu) {
        event.preventDefault();

        const menuTrigger = this.parent as HTMLElement | null;
        this.open = false;

        if (menuTrigger && 'open' in menuTrigger) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (menuTrigger as any).open = false;
        }

        requestAnimationFrame(() => {
          const triggerButton =
            menuTrigger?.shadowRoot?.querySelector(
              `button.${prefix}--overflow-menu`
            ) || menuTrigger?.querySelector(`button.${prefix}--overflow-menu`);

          if (triggerButton) {
            (triggerButton as HTMLElement).focus();
          }
        });
      }
    }
  };

  connectedCallback() {
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'menu');
    }
    if (!this.hasAttribute('tabindex')) {
      // TODO: Should we use a property?
      this.setAttribute('tabindex', '-1');
    }
    super.connectedCallback();
  }

  updated(changedProperties) {
    if (changedProperties.has('size')) {
      const { selectorMenuItem } = this
        .constructor as typeof CDSOverflowMenuBody;
      const menuItems = this.querySelectorAll(selectorMenuItem);
      menuItems.forEach((item) => {
        if (this.size) {
          item.setAttribute('size', this.size);
        } else {
          item.removeAttribute('size');
        }
      });
    }

    super.updated(changedProperties);

    if (changedProperties.has('open')) {
      if (this.open) {
        this._autoAlign();
      } else {
        this._restoreDirection();
      }
    }
  }

  /**
   * Opens the menu on the other side of the trigger button when `autoalign` is
   * set, the menu does not fit in the viewport and the other side has more room.
   */
  private _autoAlign() {
    const { direction, parent } = this;
    if (!parent?.autoalign) {
      return;
    }

    const { top, bottom } = this.getBoundingClientRect();
    const spaceAbove = parent.triggerPosition.top;
    const spaceBelow = window.innerHeight - parent.triggerPosition.bottom;

    if (
      direction === FLOATING_MENU_DIRECTION.BOTTOM &&
      bottom > window.innerHeight &&
      spaceAbove > spaceBelow
    ) {
      this._changeDirection(FLOATING_MENU_DIRECTION.TOP);
    } else if (
      direction === FLOATING_MENU_DIRECTION.TOP &&
      top < 0 &&
      spaceBelow > spaceAbove
    ) {
      this._changeDirection(FLOATING_MENU_DIRECTION.BOTTOM);
    }
  }

  /**
   * @param direction The direction to use until the menu closes.
   */
  private _changeDirection(direction: FLOATING_MENU_DIRECTION) {
    this._originalDirection = {
      property: this.direction,
      attribute: this.getAttribute('direction'),
    };
    // The styles depend on the attribute
    this.setAttribute('direction', direction);
  }

  private _restoreDirection() {
    if (!this._originalDirection) {
      return;
    }
    const { property: direction, attribute } = this._originalDirection;
    this._originalDirection = null;
    if (attribute === null) {
      this.removeAttribute('direction');
    } else {
      this.setAttribute('direction', attribute);
    }
    this.direction = direction;
  }

  render() {
    return html` <slot></slot> `;
  }

  /**
   * A selector that will return menu items.
   */
  static get selectorMenuItem() {
    return `${prefix}-overflow-menu-item`;
  }

  /**
   * A selector that will return enabled menu items.
   */
  static get selectorItemEnabled() {
    return `${prefix}-overflow-menu-item:not([disabled])`;
  }

  static styles = styles;
}

export default CDSOverflowMenuBody;
