/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { classMap } from 'lit/directives/class-map.js';
import { LitElement, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { prefix } from '../../globals/settings';
import styles from './popover.scss?lit';
import CDSPopoverContent from './popover-content';
import HostListener from '../../globals/decorators/host-listener';
import AutoAlignMixin from '../../globals/mixins/auto-align';
import HostListenerMixin from '../../globals/mixins/host-listener';
import FloatingUIController from '../../globals/controllers/floating-controller';
import { POPOVER_BACKGROUND_TOKEN } from './defs';
import type { Boundary, Rect } from '@floating-ui/dom';
import { deepShadowContains } from '../../globals/internal/deep-shadow-contains';
import { isFeatureFlagEnabled } from '../feature-flags';

/**
 * Popover.
 *
 * @element cds-popover
 * @fires cds-popover-beingclosed before the popover closes via focusout/outsideclick.
 * @fires cds-popover-closed when the popover closes via focusout/outsideclick
 */
@customElement(`${prefix}-popover`)
class CDSPopover extends AutoAlignMixin(HostListenerMixin(LitElement)) {
  /**
   * Create popover controller instance
   */
  private popoverController = new FloatingUIController(this);

  /**
   * The `<slot>` element in the shadow DOM.
   */
  @query('slot')
  private _triggerSlotNode!: HTMLSlotElement;

  /**
   * The `<slot>` element in the shadow DOM.
   */
  @query('slot[name="content"]')
  private _contentSlotNode!: HTMLSlotElement;

  /**
   * Tracks Tab key press to check relatedTarget on focusout event
   */
  private _tabKeyPressed = false;

  /**
   * Specify direction of alignment
   */
  @property({ reflect: true, type: String })
  align = '';

  /**
   * An element, rendered anywhere in the document, that the popover is
   * positioned against instead of the element in the default slot. Setting it
   * turns on auto-align positioning, which is needed to place the popover
   * relative to an element outside of it.
   *
   * Clicks on the anchor and focus moving to it do not close the popover, so
   * the owner of the anchor is responsible for toggling `open`.
   */
  @property({ attribute: false })
  anchor: HTMLElement | null = null;

  /**
   * Whether the popover is positioned with Floating UI: either `autoalign` is
   * on, or an `anchor` outside of the popover requires it.
   */
  private get _autoalign() {
    return !!this.autoalign || !!this.anchor;
  }

  /**
   * **Experimental:** Provide an offset value for alignment axis. Only takes effect when `autoalign` is enabled.
   */
  @property({ type: Number, reflect: true, attribute: 'alignment-axis-offset' })
  alignmentAxisOffset?: number;

  /**
   * Specify whether auto-align is enabled. Defaults to `true` when
   * `enable-v12-autoalign` is enabled, and to `false` otherwise.
   */
  @property({ type: Boolean, reflect: true })
  autoalign?: boolean;

  /**
   * @deprecated This prop has been deprecated and will be
   * removed in the next major release of Carbon.
   *
   * Specify whether a caret should be rendered
   */
  @property({ type: Boolean, reflect: true })
  caret = true;

  /**
   * v12 removes the caret from the popover and everything built on top of it,
   * so the `caret` property no longer has an effect once the
   * `enable-v12-release` feature flag is enabled.
   */
  protected get _caret() {
    return isFeatureFlagEnabled('enable-v12-release', this)
      ? false
      : this.caret;
  }

  /**
   * Specify whether a dropShadow should be rendered
   */
  @property({ type: Boolean, reflect: true })
  dropShadow = true;

  /**
   * Specify whether a border should be rendered on the popover
   */
  @property({ type: Boolean, reflect: true })
  border = false;

  /**
   * Render the component using the high-contrast variant
   */
  @property({ type: Boolean, reflect: true })
  highContrast = false;

  /**
   * Specify whether the component is currently open or closed
   */
  @property({ type: Boolean, reflect: true })
  open = false;

  /**
   * Render the component using the tab tip variant
   */
  @property({ type: Boolean, reflect: true })
  tabTip = false;

  /**
   * Specify the background token to use. Default is 'layer'.
   */
  @property({ reflect: true, type: String })
  backgroundToken = POPOVER_BACKGROUND_TOKEN.LAYER;

  /**
   * Specify a bounding element to be used for autoAlign calculations. The viewport is used by default.
   * Takes one of the following: 'clippingAncestors', '#elementid', '#elementid_1, #elementid_2', 'rect(x, y, width, height)'
   * This prop is currently experimental and is subject to future changes.
   */
  @property({ type: String, reflect: true, attribute: 'autoalign-boundary' })
  autoAlignBoundary?: string;

  /**
   * Handles `slotchange` event.
   */
  protected _handleSlotChange({ target }: Event) {
    if (this.tabTip) {
      const component = (target as HTMLSlotElement)
        .assignedNodes()
        .filter(
          (node) =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node as Element).tagName === 'BUTTON'
        );

      (component[0] as HTMLElement)?.classList.add(
        `${prefix}--popover--tab-tip__button`
      );
    }
    this.requestUpdate();
  }

  @HostListener('keydown')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore
  private _handleKeyDown(event: KeyboardEvent) {
    if (!this.open) {
      return;
    }
    if (event.key === 'Tab') {
      this._tabKeyPressed = true;
    } else {
      this._tabKeyPressed = false;
    }

    if (event.key === 'Escape') {
      if (event.defaultPrevented) {
        return;
      }

      // Esc should only close the popover if focus is inside the popover content
      const selectorPopoverContent = (this.constructor as typeof CDSPopover)
        .selectorPopoverContent;

      const parentPopoverContent = event
        .composedPath()
        .find(
          (node) =>
            node instanceof Element && node.matches(selectorPopoverContent)
        );

      if (parentPopoverContent !== this.querySelector(selectorPopoverContent)) {
        return;
      }

      if (
        this.dispatchEvent(
          new CustomEvent(
            (this.constructor as typeof CDSPopover).eventBeforeClose,
            {
              bubbles: true,
              cancelable: true,
              composed: true,
              detail: {
                triggeredBy: event.target,
              },
            }
          )
        )
      ) {
        this.open = false;
        this.dispatchEvent(
          new CustomEvent(
            (this.constructor as typeof CDSPopover).eventOnClose,
            {
              bubbles: true,
              composed: true,
            }
          )
        );

        // return focus to the trigger
        const trigger =
          this.anchor ??
          this._triggerSlotNode.assignedElements({
            flatten: true,
          })[0];
        if (trigger instanceof HTMLElement) {
          trigger.focus();
        }
      }
    }
  }

  @HostListener('focusout')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore
  private _handleFocusOut(event: FocusEvent) {
    // Only handle focusout if Tab key was pressed
    if (!this._tabKeyPressed || !this.open) {
      return;
    }

    if (
      this.contains(event.relatedTarget as Node) ||
      deepShadowContains(this, event.relatedTarget) ||
      (this.anchor && deepShadowContains(this.anchor, event.relatedTarget))
    ) {
      this._tabKeyPressed = false;
      return;
    }

    // focus moved outside the popover, close it
    this._tabKeyPressed = false;
    if (
      this.dispatchEvent(
        new CustomEvent(
          (this.constructor as typeof CDSPopover).eventBeforeClose,
          {
            bubbles: true,
            cancelable: true,
            composed: true,
            detail: {
              triggeredBy: event.target,
            },
          }
        )
      )
    ) {
      this.open = false;
      this.dispatchEvent(
        new CustomEvent((this.constructor as typeof CDSPopover).eventOnClose, {
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  private _handleOutsideClick(event: Event) {
    const path = event.composedPath();

    if (path.includes(this._triggerSlotNode.assignedElements()[0])) return;

    // A click on the anchor is not an outside click. Its owner toggles `open`,
    // so closing here would make the toggle close and then reopen.
    if (this.anchor && path.includes(this.anchor)) return;

    const popoverContent = this.querySelector(
      (this.constructor as typeof CDSPopover).selectorPopoverContent
    )?.shadowRoot?.querySelector(
      (this.constructor as typeof CDSPopover).selectorPopoverContentClass
    ) as HTMLElement;

    if (path.includes(popoverContent)) return;

    const target = event.target as Node | null;
    const composedTarget = event.composedPath?.()[0] as Node | null;

    if (
      this.open &&
      target &&
      !this.contains(target) &&
      !this.contains(composedTarget)
    ) {
      if (
        this.dispatchEvent(
          new CustomEvent(
            (this.constructor as typeof CDSPopover).eventBeforeClose,
            {
              bubbles: true,
              cancelable: true,
              composed: true,
              detail: {
                triggeredBy: event.target,
              },
            }
          )
        )
      ) {
        this.open = false;
        this.dispatchEvent(
          new CustomEvent(
            (this.constructor as typeof CDSPopover).eventOnClose,
            {
              bubbles: true,
              composed: true,
            }
          )
        );
      }
    }
  }

  constructor() {
    super();
    this._handleOutsideClick = this._handleOutsideClick.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('click', this._handleOutsideClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._handleOutsideClick);
    super.disconnectedCallback();
  }

  /**
   * This function resolves the string passed in for `autoAlignBoundary` to either:
   * The viewport (default)
   * "clippingAncestors"
   * An element (found via #id)
   * An array of elements (found via #id1, #id2, #id3, separated by ",")
   * A rect, input format should be 'rect(x,y,width,height)'
   */
  private _resolveAutoAlignBoundary(): Boundary {
    const raw = (this.autoAlignBoundary ?? '').trim();

    if (!raw) {
      // Default to viewport
      return this._getViewportRect();
    }
    if (raw === 'clippingAncestors') return 'clippingAncestors';

    // regex match for: rect(x,y,width,height)
    const rectMatch =
      /^rect\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/i.exec(
        raw
      );
    if (rectMatch) {
      const [, x, y, w, h] = rectMatch;
      const rect: Rect = { x: +x, y: +y, width: +w, height: +h };
      return rect;
    }

    // Get element(s)
    const ids = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 1 && s.startsWith('#'))
      .map((s) => s.slice(1).trim())
      .filter(Boolean);

    if (ids.length > 0) {
      const elements: Element[] = [];
      const inputted_ids = new Set<string>();

      for (const id of ids) {
        if (inputted_ids.has(id)) continue;
        inputted_ids.add(id);

        const el = document.getElementById(id);

        if (el) elements.push(el);
      }
      return elements.length === 1 ? elements[0] : elements;
    }

    // default fallback
    return 'clippingAncestors';
  }

  /**
   * Gets the viewport rectangle for use as the default autoalign boundary.
   */
  private _getViewportRect(): Rect {
    // Use the Visual Viewport API when available for accurate viewport dimensions
    if (window.visualViewport) {
      const viewport = window.visualViewport;
      return {
        x: viewport.offsetLeft,
        y: viewport.offsetTop,
        width: viewport.width,
        height: viewport.height,
      };
    }

    // Fallback for browsers not supporting Visual Viewport API
    return {
      x: 0,
      y: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  updated(changedProperties) {
    const { selectorPopoverContent } = this.constructor as typeof CDSPopover;
    [
      'open',
      'align',
      'autoalign',
      'caret',
      'dropShadow',
      'border',
      'tabTip',
      'highContrast',
      'backgroundToken',
    ].forEach((name) => {
      if (
        changedProperties.has(name) ||
        // `anchor` turns on auto-align, so the content has to follow
        (name === 'autoalign' && changedProperties.has('anchor'))
      ) {
        const value =
          name === 'caret'
            ? this._caret
            : name === 'autoalign'
              ? this._autoalign
              : this[name as keyof CDSPopover];
        if (this.querySelector(selectorPopoverContent) as CDSPopoverContent) {
          (this.querySelector(selectorPopoverContent) as CDSPopoverContent)[
            name
          ] = value;
        }
      }
    });

    if (this._autoalign && this.open) {
      // auto align functionality with @floating-ui/dom library
      // `flatten` resolves a forwarded `<slot>` (e.g. `cds-coachmark` re-slots
      // its trigger) to the real element.
      const button =
        this.anchor ??
        this._triggerSlotNode.assignedElements({
          flatten: true,
        })[0];

      const content = this._contentSlotNode.assignedElements()[0];

      const tooltip = content?.shadowRoot?.querySelector(
        CDSPopover.selectorPopoverContentClass
      );
      const arrowElement = content?.shadowRoot?.querySelector(
        CDSPopover.selectorPopoverCaret
      );

      if (button && tooltip) {
        this.popoverController?.setPlacement({
          trigger: button as HTMLElement,
          target: tooltip as HTMLElement,
          arrowElement:
            this._caret && arrowElement
              ? (arrowElement as HTMLElement)
              : undefined,
          caret: this._caret,
          flipArguments: { fallbackAxisSideDirection: 'start' },
          alignment: this.align,
          open: this.open,
          alignmentAxisOffset: this.alignmentAxisOffset,
          mainAxisOffset:
            this.tabTip && isFeatureFlagEnabled('enable-v12-release', this)
              ? 4
              : undefined,
          autoAlignBoundary: this._resolveAutoAlignBoundary(),
          isTabTip: this.tabTip,
        });
      }
    }
  }

  render() {
    const {
      dropShadow,
      border,
      highContrast,
      open,
      tabTip,
      _handleSlotChange: handleSlotChange,
    } = this;
    if (tabTip) {
      this.caret = !tabTip;
    }

    if (!this.autoalign || this.anchor) {
      this.align = this.align ? this.align : tabTip ? 'bottom-start' : 'bottom';
    }

    if (tabTip) {
      const tabTipAlignments = [
        'bottom-start',
        'bottom-end',
        'bottom-left', // remove in v12
        'bottom-right', // remove in v12
      ];

      if (!tabTipAlignments.includes(this.align)) {
        this.align = 'bottom-start';
      }
    }

    const classes = classMap({
      [`${prefix}--popover-container`]: true,
      [`${prefix}--popover--caret`]: this._caret,
      [`${prefix}--popover--drop-shadow`]: dropShadow,
      [`${prefix}--popover--border`]: border,
      [`${prefix}--popover--high-contrast`]: highContrast,
      [`${prefix}--popover--open`]: open,
      [`${prefix}--popover--${this.align}`]: true,
      [`${prefix}--popover--tab-tip`]: tabTip,
      [`${prefix}--popover--background-token__background`]:
        this.backgroundToken === POPOVER_BACKGROUND_TOKEN.BACKGROUND &&
        !highContrast,
    });
    return html`
      <span class="${classes}" part="popover-container">
        <slot @slotchange="${handleSlotChange}"></slot>
        <slot name="content"></slot>
      </span>
    `;
  }

  /**
   * A selector that will return popover content element within
   * CDSPopoverContent's shadowRoot.
   */
  static get selectorPopoverContentClass() {
    return `.${prefix}--popover-content`;
  }

  /**
   * A selector that will return popover caret element within
   * CDSPopoverContent's shadowRoot.
   */
  static get selectorPopoverCaret() {
    return `.${prefix}--popover-caret`;
  }

  /**
   * A selector that will return the CDSPopoverContent.
   */
  static get selectorPopoverContent() {
    return `${prefix}-popover-content`;
  }

  /**
   * The name of the custom event fired before the popover closes via focusout/outsideclick.
   * This event is cancellable.
   */
  static get eventBeforeClose() {
    return `${prefix}-popover-beingclosed`;
  }

  /**
   * The name of the custom event fired when the popover closes via focusout/outsideclick
   */
  static get eventOnClose() {
    return `${prefix}-popover-closed`;
  }

  static styles = styles;
}

export default CDSPopover;
