/**
 * Copyright IBM Corp. 2020, 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { classMap } from 'lit/directives/class-map.js';
import { html, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { BUTTON_KIND } from './defs';
import styles from './button.scss?lit';
import { prefix } from '../../globals/settings';
import CDSButtonSetBase from './button-set-base';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { isFeatureFlagEnabled } from '../feature-flags';

/**
 * Attribute set on the host while the v12 automatic layout is stacked. It is
 * internal, and separate from `stacked` so the public property is not changed.
 */
const AUTO_STACKED_ATTRIBUTE = 'data-auto-stacked';

/**
 * Button set.
 *
 * @element cds-button-set
 */
@customElement(`${prefix}-button-set`)
class CDSButtonSet extends CDSButtonSetBase {
  /**
   * The slot element
   */
  @query('slot')
  private _slotElement?: HTMLSlotElement;

  /**
   * `true` if the buttons should be stacked. Only applies to the button-set variant.
   *
   * With the `enable-v12-release` feature flag on, leaving this unset lets the
   * set choose a layout from its available width: a row while the buttons fit,
   * a column when they do not. Set the property to `false` for an always
   * horizontal set, or `true` (the attribute) for an always vertical one.
   */
  @property({ type: Boolean, reflect: true })
  stacked: boolean | undefined = undefined;

  /**
   * `true` while the v12 automatic layout has stacked the buttons.
   */
  @state()
  private _autoStacked = false;

  /**
   * The natural width of all buttons plus the gaps, cached so a stacked set can
   * compare it to the observed width without measuring again.
   */
  private _requiredWidth: number | null = null;

  private _resizeObserver?: ResizeObserver;

  private _mutationObserver?: MutationObserver;

  /**
   * The buttons currently observed for size changes.
   */
  private _observedButtons = new Set<Element>();

  /**
   * `true` if the layout is chosen from the available width.
   */
  private get _isAutoLayout() {
    return (
      this.stacked === undefined &&
      isFeatureFlagEnabled('enable-v12-release', this)
    );
  }

  private get _buttons() {
    return (this._slotElement?.assignedElements() ?? []).filter((elem) =>
      elem.matches((this.constructor as typeof CDSButtonSet).selectorItem)
    ) as HTMLElement[];
  }

  /**
   * Sums the buttons' natural widths and the gaps between them. Buttons keep
   * their own width in a row, so `offsetWidth` is what each one needs. While
   * stacked they fill the set, so the stacked state is removed for the
   * measurement and restored in the same task, before paint.
   */
  private _measureRequiredWidth() {
    const slot = this._slotElement;
    if (!slot) {
      return 0;
    }

    const stackedClass = `${prefix}--btn-set--stacked`;
    const wasStacked = this.hasAttribute(AUTO_STACKED_ATTRIBUTE);
    if (wasStacked) {
      this.removeAttribute(AUTO_STACKED_ATTRIBUTE);
      slot.classList.remove(stackedClass);
    }

    const buttons = this._buttons;
    const gap = parseFloat(getComputedStyle(slot).columnGap) || 0;
    const width =
      buttons.reduce((total, button) => total + button.offsetWidth, 0) +
      gap * Math.max(buttons.length - 1, 0);

    if (wasStacked) {
      this.setAttribute(AUTO_STACKED_ATTRIBUTE, '');
      slot.classList.add(stackedClass);
    }

    return width;
  }

  /**
   * Chooses the layout for the v12 automatic mode.
   *
   * @param remeasure `true` to measure the buttons again, for example after the
   *   labels or the number of buttons changed.
   */
  private _updateAutoLayout(remeasure: boolean) {
    if (!this._isAutoLayout) {
      this._autoStacked = false;
      return;
    }

    const slot = this._slotElement;
    if (!slot) {
      return;
    }

    if (remeasure || this._requiredWidth === null) {
      this._requiredWidth = this._measureRequiredWidth();
    }

    const nextStacked = this._requiredWidth > slot.clientWidth;

    // Only update when the layout changes, to avoid needless renders.
    if (nextStacked !== this._autoStacked) {
      this._autoStacked = nextStacked;
    }
  }

  /**
   * Observes the set, its buttons and its content for changes that can change
   * the layout. There is one observer of each kind per set.
   */
  private _setupObservers() {
    if (this._resizeObserver || !this._slotElement) {
      return;
    }

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver((entries) => {
        // While stacked the buttons follow the set's width, so only a change in
        // the buttons' own width in a row needs a new measurement.
        const buttonChanged =
          !this._autoStacked &&
          entries.some((entry) => entry.target !== this._slotElement);
        this._updateAutoLayout(buttonChanged);
      });
      this._resizeObserver.observe(this._slotElement);
      this._observeButtons();
    }

    if (typeof MutationObserver !== 'undefined') {
      // A label can change without the set or the button changing width, for
      // example while stacked, so watch the content as well.
      this._mutationObserver = new MutationObserver(() =>
        this._updateAutoLayout(true)
      );
      this._mutationObserver.observe(this, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  }

  private _teardownObservers() {
    this._resizeObserver?.disconnect();
    this._mutationObserver?.disconnect();
    this._resizeObserver = undefined;
    this._mutationObserver = undefined;
    this._observedButtons.clear();
  }

  private _observeButtons() {
    if (!this._resizeObserver) {
      return;
    }

    const buttons = new Set<Element>(this._buttons);
    this._observedButtons.forEach((button) => {
      if (!buttons.has(button)) {
        this._resizeObserver?.unobserve(button);
      }
    });
    buttons.forEach((button) => {
      if (!this._observedButtons.has(button)) {
        this._resizeObserver?.observe(button);
      }
    });
    this._observedButtons = buttons;
  }

  /**
   * Handler for @slotchange, set the first cds-button to kind secondary and primary for the remaining ones
   *
   * @private
   */
  protected _handleSlotChange(event: Event) {
    const childItems = (event.target as HTMLSlotElement)
      .assignedNodes()
      .filter((elem) =>
        (elem as HTMLElement).matches !== undefined
          ? (elem as HTMLElement).matches(
              (this.constructor as typeof CDSButtonSet).selectorItem
            )
          : false
      );

    childItems.forEach((elem, index) => {
      (elem as HTMLElement).setAttribute(
        'kind',
        index === 0 ? BUTTON_KIND.SECONDARY : BUTTON_KIND.PRIMARY
      );
    });

    const update = new CustomEvent(`${prefix}-btn-set-update`, {
      bubbles: true,
      cancelable: true,
      composed: true,
    });

    this.dispatchEvent(update);

    // The buttons changed, so observe the new ones and measure again.
    this._observeButtons();
    this._updateAutoLayout(true);
  }

  /**
   * When a button within a button-set is focused, hide the margin on both sides
   * of the focused button, by applying the appropriate styles to its sibling
   *
   * @private
   */
  private _hideSiblingMargin = () => {
    if (!this._slotElement) return;
    const items = this._slotElement
      .assignedElements()
      .filter(
        (el) => el.tagName.toLowerCase() === `${prefix}-button`
      ) as HTMLElement[];

    const focusedIndex = items.findIndex((el) => el.matches(':focus-within'));

    items.forEach((el, idx) => {
      const shouldHide =
        focusedIndex >= 0 && (idx === focusedIndex || idx === focusedIndex + 1);
      el.toggleAttribute('hide-margin', shouldHide);
    });
  };

  connectedCallback() {
    super.connectedCallback?.();
    this.addEventListener('focusin', this._hideSiblingMargin);
    this.addEventListener('focusout', this._hideSiblingMargin);

    // Observers are removed on disconnect, so set them up again if the set is
    // moved. The first connection waits for the first render.
    if (this.hasUpdated) {
      this._setupObservers();
      this._updateAutoLayout(true);
    }
  }

  disconnectedCallback() {
    this.removeEventListener('focusin', this._hideSiblingMargin);
    this.removeEventListener('focusout', this._hideSiblingMargin);
    this._teardownObservers();
    super.disconnectedCallback?.();
  }

  protected firstUpdated() {
    this._setupObservers();
    this._updateAutoLayout(true);
  }

  protected willUpdate(changedProperties: PropertyValues) {
    // An explicit `stacked` value takes precedence over the automatic layout.
    if (changedProperties.has('stacked') && this.stacked !== undefined) {
      this._autoStacked = false;
    }
  }

  protected updated(changedProperties: PropertyValues) {
    this.toggleAttribute(AUTO_STACKED_ATTRIBUTE, this._autoStacked);

    // Back to automatic: choose a layout from the current width.
    if (changedProperties.has('stacked') && this.stacked === undefined) {
      queueMicrotask(() => this._updateAutoLayout(true));
    }
  }

  render() {
    const stacked = this.stacked || this._autoStacked;
    const defaultClasses = {
      [`${prefix}--btn-set--stacked`]: stacked,
      [`${prefix}--btn-set`]: true,
    };
    const classes = classMap(defaultClasses);

    return html`<slot
      class="${classes}"
      part="button-set"
      @slotchange="${this._handleSlotChange}"></slot>`;
  }
  /**
   * A selector that will return the child items.
   */
  static get selectorItem() {
    return `${prefix}-button`;
  }

  static styles = styles;
}

export default CDSButtonSet;
