/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { html, LitElement } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { prefix } from '../../globals/settings';
import AutoAlignMixin from '../../globals/mixins/auto-align';
import '../tooltip/index';

import styles from './truncated-text.scss?lit';

const componentName = 'truncated-text';
export const blockClass = `${prefix}--${componentName}`;
const elementName = `${prefix}-${componentName}`; // cds-truncated-text

/**
 * TruncatedText.
 *
 * @element cds-truncated-text
 */
@customElement(elementName)
export class CDSTruncatedText extends AutoAlignMixin(LitElement) {
  /**
   * Specify how the tooltip should align with the content.
   */
  @property({ reflect: true, type: String })
  align = 'top';

  /**
   * Specify whether auto-align is enabled. Defaults to `true` when
   * `enable-v12-autoalign` is enabled, and to `false` otherwise.
   */
  @property({ type: Boolean, reflect: true })
  autoalign?: boolean;

  /**
   * The label on the collapse button.
   */
  @property({ attribute: 'collapse-label', type: String, reflect: true })
  collapseLabel = '';

  /**
   * The label on expand button.
   */
  @property({ attribute: 'expand-label', type: String, reflect: true })
  expandLabel = '';

  /**
   * Unique identifier for the element.
   */
  @property({ type: String, reflect: true })
  id = '';

  /**
   * The maximum number of lines to display before truncation.
   * Defaults to `0` (no truncation applied). Note: the React counterpart
   * defaults to `2` — consumers migrating from React should set this explicitly.
   */
  @property({ type: Number, reflect: true })
  lines = 0;

  /**
   * The method to display the full text when truncated. Options are "tooltip" or "expand". if not passed, the text would just be truncated with ellipsis.
   */
  @property({ type: String, reflect: true })
  type: 'tooltip' | 'expand' = 'tooltip';

  /**
   * The string value to be truncated.
   */
  @property({ type: String, attribute: 'value', reflect: true })
  value = '';

  @state() private _isOverflowing: boolean = false;
  @state() private _isExpanded: boolean = false;
  @state() private _maxHeight: string = 'none';

  @query(`.${blockClass}_content`) private _textElement!: HTMLElement;
  private _lineHeight: number = 0;
  private _isLayered: boolean = false;
  private _resizeObserver?: ResizeObserver;

  static styles = styles;

  connectedCallback() {
    super.connectedCallback();
    this._isLayered = !!this.closest(`${prefix}-layer`);
    this.type = this.type || 'tooltip';
  }

  disconnectedCallback() {
    this._resizeObserver?.disconnect();
    super.disconnectedCallback();
  }

  protected firstUpdated() {
    requestAnimationFrame(() => {
      const computedStyle = getComputedStyle(this._textElement);
      this._lineHeight = parseFloat(computedStyle.lineHeight);
      this._setupResizeObserver();
    });
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has('lines') || changed.has('value')) {
      this._updateOverflowStatus();
      this._updateMaxHeight();
    }
  }

  private _updateMaxHeight() {
    if (this.type !== 'expand') {
      return;
    }
    requestAnimationFrame(() => {
      if (!this._textElement) {
        return;
      }
      this._maxHeight =
        this.lines > 0 && !this._isExpanded
          ? `${this.lines * this._lineHeight}px`
          : `${this._textElement.scrollHeight}px`;
    });
  }

  private _setupResizeObserver() {
    if (!this._textElement) {
      return;
    }

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }

    this._resizeObserver = new ResizeObserver(() => {
      this._updateOverflowStatus();
    });

    this._resizeObserver.observe(this);
  }

  private _updateOverflowStatus() {
    if (!this._textElement || this.lines <= 0) {
      return;
    }
    this._updateMaxHeight();

    // Open text never overflows, and closing text hardly does at first. Counting
    // either would hide the toggle as it collapses, and lose its focus.
    const isClosing = this._textElement.classList.contains(
      `${blockClass}_content--closing`
    );
    if ((this.type === 'expand' && this._isExpanded) || isClosing) {
      return;
    }

    const { scrollHeight, clientHeight } = this._textElement;
    const buffer = this._lineHeight / 2; // buffer of at least half of line height for a stable outcome

    const isOverflowing = scrollHeight > clientHeight + buffer;

    if (isOverflowing !== this._isOverflowing) {
      this._isOverflowing = isOverflowing;
    }
  }

  private _handleKeydown(evt: KeyboardEvent) {
    const { key } = evt;
    if (key === 'Enter' || key === ' ') {
      this._toggleExpansion();
    }
  }

  private _toggleExpansion() {
    this._isExpanded = !this._isExpanded;
    this._updateMaxHeight();
    this._textElement?.classList.add(`${blockClass}_transition`);

    /**
     * currently you cannot animate line-clamping
     * you can however animate max-height
     * this removes the clamping and then quickly adds it so you can see the ellipsis
     */
    if (this._isExpanded === false) {
      this._textElement?.classList.add(`${blockClass}_content--closing`);
      setTimeout(() => {
        this._textElement?.classList.remove(`${blockClass}_content--closing`);
        this._updateOverflowStatus();
      }, 100);
    }
  }

  private _renderToggleButton() {
    const className = classMap({
      [`${blockClass}_button-collapse`]: this._isExpanded,
      [`${blockClass}_button-expand`]: !this._isExpanded,
      [`${blockClass}_button-layered`]: this._isLayered,
      [`${blockClass}_button-hide`]: !this._isOverflowing && !this._isExpanded,
    });
    const label = this._isExpanded ? this.collapseLabel : this.expandLabel;
    return html`
      <span
        aria-controls=${this.id}
        aria-expanded=${this._isExpanded}
        class=${className}
        @click=${this._toggleExpansion}
        @keydown=${this._handleKeydown}
        role="button"
        tabindex="0">
        ${label}
      </span>
    `;
  }

  render() {
    const contentClasses = classMap({
      [`${blockClass}_content`]: true,
      [`${blockClass}_content--expanded`]: this._isExpanded,
    });

    const contentStyle = {
      ['--line-clamp']: this._isExpanded ? 'none' : this.lines,
      ['max-block-size']: this.type === 'expand' ? this._maxHeight : 'none',
    };

    const valueBody = html`
      <div
        id=${this.id}
        class=${contentClasses}
        style=${styleMap(contentStyle)}>
        ${this.value}
      </div>
    `;

    if (this.type === 'expand') {
      return html`${valueBody} ${this._renderToggleButton()}`;
    }

    // type === 'tooltip'
    return this._isOverflowing
      ? html`
          <cds-tooltip
            align=${this.align}
            .autoalign=${this.autoalign}
            enter-delay-ms="0"
            leave-delay-ms="0">
            <button
              type="button"
              class="${blockClass}_tooltip-trigger"
              aria-label=${this.value}>
              ${valueBody}
            </button>
            <cds-tooltip-content>${this.value}</cds-tooltip-content>
          </cds-tooltip>
        `
      : valueBody;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    [elementName]: CDSTruncatedText;
  }
}

export default CDSTruncatedText;
