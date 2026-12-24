/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { classMap } from 'lit/directives/class-map.js';
import { LitElement, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { prefix } from '../../globals/settings';
import ChevronRight16 from '@carbon/icons/es/chevron--right/16.js';
import { iconLoader } from '../../globals/internal/icon-loader';
import FocusMixin from '../../globals/mixins/focus';
import Handle from '../../globals/internal/handle';
import { ACCORDION_ITEM_BREAKPOINT } from './defs';
import styles from './accordion.scss?lit';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';

export { ACCORDION_ITEM_BREAKPOINT };

/**
 * Observes resize of the given element with the given resize observer.
 *
 * @param observer The resize observer.
 * @param elem The element to observe the resize.
 */
const observeResize = (observer: ResizeObserver, elem: Element) => {
  if (!elem) {
    return null;
  }
  observer.observe(elem);
  return {
    release() {
      observer.unobserve(elem);
      return null;
    },
  } as Handle;
};

/**
 * Accordion item.
 *
 * @element cds-accordion-item
 * @fires cds-accordion-item-beingtoggled
 *   The custom event fired before this accordion item is being toggled upon a user gesture.
 *   Cancellation of this event stops the user-initiated action of toggling this accordion item.
 * @fires cds-accordion-item-toggled - The custom event fired after this accordion item is toggled upon a user gesture.
 * @csspart title The title.
 * @csspart content The content.
 */
@customElement(`${prefix}-accordion-item`)
class CDSAccordionItem extends FocusMixin(LitElement) {
  /**
   * The accordion content wrapper, which is the element that runs the
   * expand/collapse transition.
   */
  @query(`.${prefix}--accordion__wrapper`)
  private _accordionWrapper!: HTMLDivElement;

  private _transitionToken = 0;

  private _rafId1?: number;

  private _rafId2?: number;

  /**
   * The current breakpoint.
   */
  private _currentBreakpoint?: ACCORDION_ITEM_BREAKPOINT;

  /**
   * The handle for observing resize of the parent element of this element.
   */
  private _hObserveResize: Handle | null = null;

  private _cancelPendingTransitionCheck() {
    if (this._rafId1 !== undefined) {
      cancelAnimationFrame(this._rafId1);
      this._rafId1 = undefined;
    }
    if (this._rafId2 !== undefined) {
      cancelAnimationFrame(this._rafId2);
      this._rafId2 = undefined;
    }
  }

  private _clearTransitionState() {
    this._transitionToken++;
    this._cancelPendingTransitionCheck();
    this.removeAttribute('expanding');
    this.removeAttribute('collapsing');
    this._accordionWrapper?.removeEventListener(
      'transitionend',
      this._handleTransitionEnd
    );
    this._accordionWrapper?.removeEventListener(
      'transitioncancel',
      this._handleTransitionEnd
    );
  }

  private _hasRunningTransition() {
    const wrapper = this._accordionWrapper;
    return Boolean(
      wrapper &&
        typeof wrapper.getAnimations === 'function' &&
        wrapper
          .getAnimations()
          .some((animation) => animation.playState === 'running')
    );
  }

  private _scheduleTransitionCleanupCheck() {
    const token = ++this._transitionToken;
    this._cancelPendingTransitionCheck();
    this.updateComplete.then(() => {
      if (token !== this._transitionToken || !this.isConnected) {
        return;
      }
      this._rafId1 = requestAnimationFrame(() => {
        this._rafId1 = undefined;
        this._rafId2 = requestAnimationFrame(() => {
          this._rafId2 = undefined;
          if (token !== this._transitionToken || !this.isConnected) {
            return;
          }
          if (!this._hasRunningTransition()) {
            this._clearTransitionState();
          }
        });
      });
    });
  }

  /**
   * Clears the transition state attributes once the expand/collapse
   * transition has finished.
   */
  private _handleTransitionEnd = (event: Event) => {
    if (event.target !== this._accordionWrapper) {
      return;
    }
    if (event.type === 'transitioncancel' && this._hasRunningTransition()) {
      return;
    }
    this._clearTransitionState();
  };

  /**
   * Handles user-initiated toggle request of this accordion item.
   *
   * @param open The new open state.
   */
  private _handleUserInitiatedToggle(open = !this.open) {
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: {
        open,
      },
    };
    if (
      this.dispatchEvent(
        new CustomEvent(
          (this.constructor as typeof CDSAccordionItem).eventBeforeToggle,
          init
        )
      )
    ) {
      if (open) {
        this.removeAttribute('collapsing');
        this.setAttribute('expanding', '');
      } else {
        this.removeAttribute('expanding');
        this.setAttribute('collapsing', '');
      }
      // The expand/collapse animation is a CSS transition on the wrapper
      // element, so `transitionend` and `transitioncancel` end it here.
      // Remove any previous listener before attaching a fresh pair, and check
      // after layout if no transition started (for example on rapid retoggles).
      this._accordionWrapper?.removeEventListener(
        'transitionend',
        this._handleTransitionEnd
      );
      this._accordionWrapper?.removeEventListener(
        'transitioncancel',
        this._handleTransitionEnd
      );
      this._accordionWrapper?.addEventListener(
        'transitionend',
        this._handleTransitionEnd
      );
      this._accordionWrapper?.addEventListener(
        'transitioncancel',
        this._handleTransitionEnd
      );

      this.open = open;
      this._scheduleTransitionCleanupCheck();
      this.dispatchEvent(
        new CustomEvent(
          (this.constructor as typeof CDSAccordionItem).eventToggle,
          init
        )
      );
    }
  }

  /**
   * Handler for the `click` event on the expando button.
   */
  private _handleClickExpando() {
    this._handleUserInitiatedToggle();
  }

  /**
   * The `ResizeObserver` instance for observing element resizes for re-positioning floating menu position.
   */
  // TODO: Wait for `.d.ts` update to support `ResizeObserver`
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore
  private _resizeObserver = new ResizeObserver(
    (records: ResizeObserverEntry[]) => {
      const { width } = records[records.length - 1].contentRect;
      const { _sizesBreakpoints: sizesBreakpoints } = this
        .constructor as typeof CDSAccordionItem;
      this._currentBreakpoint = Object.keys(sizesBreakpoints)
        .sort((lhs, rhs) => sizesBreakpoints[rhs] - sizesBreakpoints[lhs])
        .find(
          (size) => width >= sizesBreakpoints[size]
        ) as ACCORDION_ITEM_BREAKPOINT;
      this.requestUpdate();
    }
  );

  /**
   * `true` if the accordion item should be disabled.
   */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /**
   * `true` if the accordion item should be open.
   */
  @property({ type: Boolean, reflect: true })
  open = false;

  /**
   * The title text.
   */
  @property({ attribute: 'title' })
  title = '';

  connectedCallback() {
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'listitem');
    }
    super.connectedCallback();
    if (this._hObserveResize) {
      this._hObserveResize = this._hObserveResize.release();
    }
    this._hObserveResize = observeResize(this._resizeObserver, this);
  }

  disconnectedCallback() {
    this._clearTransitionState();
    if (this._hObserveResize) {
      this._hObserveResize = this._hObserveResize.release();
    }
  }

  render() {
    const {
      disabled,
      title,
      open,
      _currentBreakpoint: currentBreakpoint,
      _handleClickExpando: handleClickExpando,
    } = this;
    const { _classesBreakpoints: classesBreakpoints } = this
      .constructor as typeof CDSAccordionItem;
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- https://github.com/carbon-design-system/carbon/issues/20452
    const { [currentBreakpoint!]: classBreakpoint } = classesBreakpoints;
    const contentClasses = classMap({
      [classBreakpoint]: classBreakpoint,
      [`${prefix}--accordion__content`]: true,
    });
    return html`
      <button
        ?disabled="${disabled}"
        type="button"
        part="expando"
        class="${prefix}--accordion__heading"
        aria-controls="content"
        aria-expanded="${open}"
        @click="${handleClickExpando}">
        ${iconLoader(ChevronRight16, {
          part: 'expando-icon',
          class: `${prefix}--accordion__arrow`,
        })}
        <div part="title" class="${prefix}--accordion__title">
          <slot name="title">${title}</slot>
        </div>
      </button>
      <div class="${prefix}--accordion__wrapper" part="wrapper">
        <div id="content" part="content" class="${contentClasses}">
          <slot></slot>
        </div>
      </div>
    `;
  }

  /**
   * The CSS classes for breakpoints.
   *
   * @private
   */
  static get _classesBreakpoints() {
    return {
      [ACCORDION_ITEM_BREAKPOINT.SMALL]: `${prefix}-ce--accordion__content--${ACCORDION_ITEM_BREAKPOINT.SMALL}`,
      [ACCORDION_ITEM_BREAKPOINT.MEDIUM]: `${prefix}-ce--accordion__content--${ACCORDION_ITEM_BREAKPOINT.MEDIUM}`,
    };
  }

  /**
   * The breakpoints.
   *
   * @private
   */
  static get _sizesBreakpoints() {
    return {
      [ACCORDION_ITEM_BREAKPOINT.SMALL]: 480,
      [ACCORDION_ITEM_BREAKPOINT.MEDIUM]: 640,
    };
  }

  /**
   * The name of the custom event fired before this accordion item is being toggled upon a user gesture.
   * Cancellation of this event stops the user-initiated action of toggling this accordion item.
   */
  static get eventBeforeToggle() {
    return `${prefix}-accordion-item-beingtoggled`;
  }

  /**
   * The name of the custom event fired after this accordion item is toggled upon a user gesture.
   */
  static get eventToggle() {
    return `${prefix}-accordion-item-toggled`;
  }

  static styles = styles;
}

export default CDSAccordionItem;
