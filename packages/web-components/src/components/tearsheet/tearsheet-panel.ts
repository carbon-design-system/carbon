/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { html, LitElement, PropertyValues } from 'lit';
import { property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import HostListener from '../../globals/decorators/host-listener';
import HostListenerMixin from '../../globals/mixins/host-listener';
import { classMap } from 'lit-html/directives/class-map.js';
import Close20 from '@carbon/icons/es/close/20.js';
import Close16 from '@carbon/icons/es/close/16.js';
import { iconLoader } from '../../globals/internal/icon-loader';
import '../icon-button/index';
import '../layer/index';
import styles from './tearsheet.scss?lit';
import { consume } from '@lit/context';
import {
  tearsheetContext,
  defaultTearsheetState,
  type TearsheetContextValue,
} from './tearsheet-context';
import { prefix } from '../../globals/settings';
import { isFeatureFlagEnabled } from '../feature-flags';

export const blockClass = `${prefix}--tearsheet`;

/**
 * Base class for Tearsheet slide-in panels (Influencer and SummaryContent).
 *
 * @csspart panel - The slide-in panel container. Only exposed on small screens
 * (or the narrow variant), where the host is removed from layout and its own
 * padding no longer applies.
 */
export abstract class CDSTearsheetPanel extends HostListenerMixin(LitElement) {
  abstract panelType: 'influencer' | 'summary-content';
  abstract placement: 'left' | 'right';
  abstract get isOpen(): boolean;
  abstract set isOpen(val: boolean);
  abstract get ariaLabelText(): string;

  @property({ type: Boolean, reflect: true, attribute: 'is-flush' })
  isFlush: boolean = false;

  @property({ attribute: 'close-icon-description' })
  closeIconDescription: string = 'Close';

  @property({ attribute: false })
  triggerElement: HTMLElement | null = null;

  @query(`.${blockClass}__panel-close-button cds-icon-button`)
  private _closeButton?: HTMLElement;

  @consume({ context: tearsheetContext, subscribe: true })
  protected _tearsheetCtx?: TearsheetContextValue;

  private _focusTimer: ReturnType<typeof setTimeout> | null = null;
  private _prevOpen: boolean = false;

  protected get _v12() {
    return isFeatureFlagEnabled('enable-v12-release', this);
  }

  protected abstract handleCloseEvent(): void;

  protected handleClose = () => {
    this.isOpen = false;
    this.handleCloseEvent();
    if (this.triggerElement) {
      setTimeout(() => this.triggerElement?.focus(), 100);
    }
  };

  @HostListener('keydown')
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore
  private _handleKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) {
      return;
    }
    const { isSm } = this._tearsheetCtx?.state ?? defaultTearsheetState;
    if (isSm && this.isOpen && event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();
      this.handleClose();
    }
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._focusTimer) {
      clearTimeout(this._focusTimer);
      this._focusTimer = null;
    }
    if (this._prevOpen) {
      this._tearsheetCtx?.setState({ hasOpenPanel: false });
      this.dispatchEvent(
        new CustomEvent(`${prefix}-tearsheet-panel-toggle`, {
          bubbles: true,
          composed: true,
          detail: { open: false, panelType: this.panelType },
        })
      );
    }
  }

  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    const { isSm } = this._tearsheetCtx?.state ?? defaultTearsheetState;
    const isPanelOpen = isSm && this.isOpen;

    if (isPanelOpen !== this._prevOpen) {
      this.dispatchEvent(
        new CustomEvent(`${prefix}-tearsheet-panel-toggle`, {
          bubbles: true,
          composed: true,
          detail: { open: isPanelOpen, panelType: this.panelType },
        })
      );
    }

    if (isPanelOpen && !this._prevOpen) {
      if (this._focusTimer) {
        clearTimeout(this._focusTimer);
      }
      this._focusTimer = setTimeout(() => {
        this._focusTimer = null;
        this._closeButton?.focus({ preventScroll: true });
      }, 240);
    }
    this._prevOpen = isPanelOpen;
  }

  render() {
    const { isSm } = this._tearsheetCtx?.state ?? defaultTearsheetState;
    const isOpen = isSm && this.isOpen;

    // On desktop the host element is the layout/padding box (via the slotted
    // `@extend` in tearsheet.scss), so the inner <aside> must not carry the
    // block class too or the padding is applied twice. In panel mode the host
    // is `display: contents`, so the <aside> takes over the padding.
    const panelClasses = classMap({
      [`${blockClass}__${this.panelType}`]: isSm,
      [`${blockClass}__flush`]: this.isFlush,
      [`${blockClass}__${this.panelType}--panel`]: isSm,
      [`${blockClass}__${this.panelType}--panel-open`]: isOpen,
    });

    return html`
      <aside
        part="${ifDefined(isSm ? 'panel' : undefined)}"
        class="${panelClasses}"
        aria-label="${this.ariaLabelText}"
        role="${isOpen ? 'dialog' : undefined}"
        aria-modal="${isOpen ? 'true' : undefined}">
        ${isSm
          ? html`
              <cds-layer>
                <div class="${blockClass}__panel-close-button">
                  <cds-icon-button
                    kind="ghost"
                    size="${this._v12 ? 'md' : 'lg'}"
                    align="${this.placement === 'left'
                      ? 'bottom-left'
                      : 'bottom-right'}"
                    aria-label="${this.closeIconDescription || 'Close'}"
                    @click="${this.handleClose}">
                    ${iconLoader(this._v12 ? Close16 : Close20, {
                      slot: 'icon',
                    })}
                    <span slot="tooltip-content"
                      >${this.closeIconDescription || 'Close'}</span
                    >
                  </cds-icon-button>
                </div>
                <slot></slot>
              </cds-layer>
            `
          : html`<slot></slot>`}
      </aside>
    `;
  }

  static styles = styles;
}
export default CDSTearsheetPanel;
