/**
 * Copyright IBM Corp. 2019, 2025
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import '../button/index';

import { LitElement, html } from 'lit';
import { property, query } from 'lit/decorators.js';

import CDSSelect from '../select/select';
import CaretLeft16 from '@carbon/icons/es/caret--left/16.js';
import CaretRight16 from '@carbon/icons/es/caret--right/16.js';
import FocusMixin from '../../globals/mixins/focus';
import HostListener from '../../globals/decorators/host-listener';
import HostListenerMixin from '../../globals/mixins/host-listener';
import { PAGINATION_SIZE, PAGINATION_TOOLTIP_POSITION } from './defs';
import { carbonElement as customElement } from '../../globals/decorators/carbon-element';
import { iconLoader } from '../../globals/internal/icon-loader';
import { prefix } from '../../globals/settings';
import styles from './pagination.scss?lit';

const selectorPagesSelect = `${prefix}-select#pages-select`;
const selectorPageSizesSelect = `${prefix}-select`;
const selectorPreviousButton = `${prefix}--pagination__button--backward`;
const selectorForwardButton = `${prefix}--pagination__button--forward`;

/**
 * Pagination UI.
 *
 * @element cds-pagination
 * @slot page-sizes-select - Where to put in the `<page-sizes-select>`.
 * @fires cds-pagination-changed-current - The custom event fired after the current page is changed from `<cds-pages-select>`, or moved to the last valid page because `total-items` shrank.
 * @fires cds-page-sizes-select-changed - The custom event fired after the number of rows per page is changed from `<cds-page-sizes-select>`.
 */
@customElement(`${prefix}-pagination`)
class CDSPagination extends FocusMixin(HostListenerMixin(LitElement)) {
  @query(selectorPageSizesSelect)
  private _pageSizeSelect!: CDSSelect;

  @query(selectorPagesSelect)
  private _pagesSelect!: CDSSelect | null;

  @query(`[button-class-name*=${selectorPreviousButton}]`)
  private _previousButton!: HTMLElement;

  @query(`[button-class-name*=${selectorForwardButton}]`)
  private _forwardButton!: HTMLElement;

  /**
   * The last known total, used to detect when `totalItems` shrinks.
   */
  private _lastTotalItems?: number;

  private _handleSlotChange({ target }: Event) {
    const content = (target as HTMLSlotElement).assignedNodes().filter(
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- https://github.com/carbon-design-system/carbon/issues/20452
      (node) => node.nodeType !== Node.TEXT_NODE || node!.textContent!.trim()
    );

    content.forEach((item) => {
      this._pageSizeSelect.appendChild(item);
    });
  }

  /**
   * @returns Page status text.
   */
  private _renderStatusText() {
    const {
      start,
      pageSize,
      totalItems,
      pagesUnknown,
      formatStatusWithDeterminateTotal,
      formatStatusWithIndeterminateTotal,
    } = this;

    const min = totalItems === 0 ? 0 : start + 1;

    if (pagesUnknown || totalItems == null) {
      // * Indeterminate total:
      //   - totalItems === 0 → "0–0 of 0 items"
      //   - else → closed range "1–10 items", "11–20 items", etc.
      if (totalItems === 0) {
        return formatStatusWithDeterminateTotal({ start: 0, end: 0, count: 0 });
      }
      const end = start + pageSize;
      return formatStatusWithIndeterminateTotal({
        start: min,
        end,
        // Use visible range for pluralization, so we get "items" not "item"
        count: Math.max(0, end - start),
      });
    }

    // * Determinate total:
    //   - Regular: "1–10 of 100 items"
    //   - When totalItems === 0 → "0–0 of 0 item"
    return formatStatusWithDeterminateTotal({
      start: min,
      end: Math.min(start + pageSize, totalItems),
      count: totalItems,
    });
  }

  /**
   * Calculates the start value based on `page`, `pageSize`, and `totalItems`
   */
  private _calculateStart(
    page: number,
    pageSize: number,
    totalItems: number | undefined,
    pagesUnknown: boolean
  ): number {
    if (!pagesUnknown && totalItems === 0) return 0;
    const safePageSize = pageSize > 0 ? pageSize : 1;
    const calculatedStart = (Math.max(1, page) - 1) * safePageSize;

    // Only clamp to the last page when the total is determinate
    if (!pagesUnknown && Number.isFinite(totalItems)) {
      const maxStart =
        (Math.ceil((totalItems as number) / safePageSize) - 1) * safePageSize;
      return Math.max(0, Math.min(calculatedStart, maxStart));
    }

    return Math.max(0, calculatedStart);
  }

  /**
   * Moves to the last valid page when `totalItems` shrinks and the current page
   * no longer exists.
   */
  private _handleTotalItemsChange() {
    const { page, pageSize, pagesUnknown, totalItems } = this;

    // Ignore a missing total, e.g. while data is loading, so that the next total
    // is compared with the last known one.
    if (totalItems == null) return;

    const lastTotalItems = this._lastTotalItems;

    this._lastTotalItems = totalItems;

    if (
      pagesUnknown ||
      lastTotalItems == null ||
      totalItems >= lastTotalItems
    ) {
      return;
    }

    const safePageSize = pageSize > 0 ? pageSize : 1;
    const lastPage = Math.max(Math.ceil(totalItems / safePageSize), 1);

    if (page <= lastPage) return;

    this.page = lastPage;
    this._handleUserInitiatedChangeStart((lastPage - 1) * safePageSize);
  }

  /**
   * Handles user-initiated change in the row number the current page starts with.
   *
   * @param start The new current row number, index that starts with zero.
   */
  private _handleUserInitiatedChangeStart(start: number) {
    this.start = start;
    this.dispatchEvent(
      new CustomEvent(
        (this.constructor as typeof CDSPagination).eventChangeCurrent,
        {
          bubbles: true,
          composed: true,
          detail: {
            page: this.page,
            pageSize: this.pageSize,
          },
        }
      )
    );
  }

  /**
   * Handles user-initiated change in the size of the page.
   */
  private _handleUserInitiatedPageSizeChange() {
    this.dispatchEvent(
      new CustomEvent(
        (this.constructor as typeof CDSPagination).eventPageSizeChanged,
        {
          bubbles: true,
          composed: true,
          detail: {
            page: this.page,
            pageSize: this.pageSize,
          },
        }
      )
    );
  }

  /**
   * Handles `click` event on the previous button.
   */
  private _handleClickPrevButton() {
    const { start: oldStart, pageSize } = this;
    this.page--;
    const newStart = Math.max(oldStart - pageSize, 0);
    if (newStart !== oldStart) {
      this._handleUserInitiatedChangeStart(newStart);
    }
    // reset focus to forward button if it reaches the beginning
    if (this.page === 1) {
      this._forwardButton.focus();
    }
  }

  /**
   * Handles `click` event on the next button.
   */
  private _handleClickNextButton() {
    const { start: oldStart, pageSize, totalItems, pagesUnknown } = this;
    this.page++;
    const newStart = oldStart + pageSize;

    if (
      newStart < (totalItems == null ? Infinity : totalItems) ||
      pagesUnknown
    ) {
      this._handleUserInitiatedChangeStart(newStart);
    }
    // reset focus to previous button if it reaches the end and `pagesUnknown` is not true
    if (!pagesUnknown && this.page === this.totalPages) {
      this._previousButton.focus();
    }
  }

  /**
   * Handles user-initiated change in number of rows per page.
   *
   * @param event The event.
   */
  @HostListener(`${prefix}-select-selected`)
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452
  // @ts-ignore: The decorator refers to this method but TS thinks this method is not referred to
  private _handleChangeSelector(event) {
    const { value } = event.detail;
    const { totalItems, pageSize, pagesUnknown } = this;

    if (event.composedPath()[0] === this._pageSizeSelect) {
      this.pageSize = parseInt(value);
      // Default pageSize to effectively be 1 when we have a value of 0 to avoid
      // division by 0.
      this.totalPages =
        pageSize > 0 ? Math.ceil(totalItems / pageSize) : totalItems;
      this.page = 1;
      this.start = 0;
      this._handleUserInitiatedPageSizeChange();
    } else {
      this.page = Number(value);
      const newStart = this._calculateStart(
        value,
        pageSize,
        totalItems,
        pagesUnknown
      );
      this._handleUserInitiatedChangeStart(newStart);
    }
  }

  /**
   * The assistive text for the button to go to previous page.
   */
  @property({ attribute: 'backward-text' })
  backwardText = 'Previous page';

  /**
   * Specify the position of the tooltip for the backward button. Can be one of: top, right, bottom, or left.
   */
  @property({ attribute: 'backward-text-tooltip-position' })
  backwardTextTooltipPosition = PAGINATION_TOOLTIP_POSITION.TOP;

  /**
   * The current page
   */
  @property({ type: Number, reflect: true })
  page = 1;

  /**
   * The formatter for the assistive text for screen readers to announce.
   * Should be changed upon the locale the UI is rendered with.
   */
  @property({ attribute: false })
  formatLabelText = ({ count }) =>
    `Page of ${count} page${count <= 1 ? '' : 's'}`;

  /**
   * The formatter, used with determinate the total pages. Should be changed upon the locale the UI is rendered with.
   */
  @property({ attribute: false })
  formatStatusWithDeterminateTotal = ({ start, end, count }) =>
    `${start}–${end} of ${count} item${count <= 1 ? '' : 's'}`;

  /**
   * The formatter, used with indeterminate the total pages. Should be changed upon the locale the UI is rendered with.
   */
  @property({ attribute: false })
  formatStatusWithIndeterminateTotal = ({ start, end, count }) =>
    end == null
      ? `Item ${start}–`
      : `${start}–${end} item${count <= 1 ? '' : 's'}`;

  /**
   * The formatter for the text next to the select box. Should be changed upon the locale the UI is rendered with.
   */
  @property({ attribute: false })
  formatSupplementalText = ({ count }) =>
    this.pagesUnknown || !this.totalItems
      ? `page`
      : `of ${count} page${count <= 1 ? '' : 's'}`;
  /**
   * `true` to explicitly state that user is at the last page.
   */
  @property({ type: Boolean, attribute: 'is-last-page' })
  isLastPage!: boolean;

  /**
   * The translatable text indicating the number of items per page.
   */
  @property({ attribute: 'items-per-page-text' })
  itemsPerPageText = '';

  /**
   * `true` if the pagination UI should be disabled.
   */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /**
   * The assistive text for the button to go to next page.
   */
  @property({ attribute: 'forward-text' })
  forwardText = 'Next page';

  /**
   * Specify the position of the tooltip for the forward button. Can be one of: top, right, bottom, or left.
   */
  @property({ attribute: 'forward-text-tooltip-position' })
  forwardTextTooltipPosition = PAGINATION_TOOLTIP_POSITION.TOP;

  /**
   * true if the select box to change the page should be disabled.
   */
  @property({ type: Boolean, attribute: 'page-input-disabled' })
  pageInputDisabled = false;

  /**
   * Number of items per page.
   */
  @property({ type: Number, attribute: 'page-size', reflect: true })
  pageSize = 10;

  /**
   * true if the select box to change the items per page should be disabled.
   */
  @property({ type: Boolean, attribute: 'page-size-input-disabled' })
  pageSizeInputDisabled;

  /**
   * The label text for the UI to select page size.
   */
  @property({ attribute: 'page-size-label-text' })
  pageSizeLabelText!: string;

  /**
   * true if the total number of items is unknown.
   */
  @property({ type: Boolean, reflect: true, attribute: 'pages-unknown' })
  pagesUnknown = false;

  /**
   * Specify the size of the Pagination.
   */
  @property({ reflect: true })
  size = PAGINATION_SIZE.MEDIUM;

  /**
   * The row number where current page start with, index that starts with zero.
   */
  @property({ type: Number })
  start = 0;

  /**
   * The number of total items.
   */
  @property({
    type: Number,
    attribute: 'total-items',
    converter: {
      fromAttribute: (value) =>
        value === null || value === '' ? undefined : Number(value),
    },
  })
  totalItems!: number;

  /**
   * The number of total pages.
   */
  @property({ type: Number })
  totalPages = 1;

  updated(changedProperties) {
    const { pageSize, totalItems } = this;

    if (changedProperties.has('pageSize')) {
      this._pageSizeSelect.value = String(pageSize ?? '');
    }

    if (changedProperties.has('totalItems')) {
      this._handleTotalItemsChange();
    }

    // Recompute total pages and clamp the visible page whenever any relevant input changes
    if (
      changedProperties.has('pageSize') ||
      changedProperties.has('start') ||
      changedProperties.has('totalItems') ||
      changedProperties.has('page')
    ) {
      const computedTotalPages =
        pageSize > 0
          ? Math.ceil((totalItems ?? 0) / pageSize)
          : (totalItems ?? 0);

      // Only assign if it actually changed to avoid unnecessary updates
      if (this.totalPages !== computedTotalPages) {
        this.updateComplete.then(() => {
          this.totalPages = computedTotalPages;
        });
      }

      const totalPagesSafe = Math.max(1, computedTotalPages || 1);
      const requestedPage = Math.max(1, Math.floor(this.page || 1));
      const displayPage = Math.min(requestedPage, totalPagesSafe);

      if (this._pagesSelect) {
        this._pagesSelect.value = displayPage.toString();
      }
    }

    if (changedProperties.has('page')) {
      this.start = this._calculateStart(
        this.page,
        this.pageSize,
        this.totalItems,
        this.pagesUnknown
      );
      if (this._pagesSelect) {
        this._pagesSelect.value = String(this.page);
      }
    }
  }

  render() {
    const {
      page,
      disabled,
      forwardText,
      forwardTextTooltipPosition,
      backwardText,
      backwardTextTooltipPosition,
      itemsPerPageText,
      pageInputDisabled,
      pageSize,
      pageSizeInputDisabled,
      pagesUnknown,
      size,
      start,
      totalItems,
      totalPages,
      _handleClickPrevButton: handleClickPrevButton,
      _handleClickNextButton: handleClickNextButton,
      _handleSlotChange: handleSlotChange,
      formatLabelText,
      formatSupplementalText,
    } = this;

    const { isLastPage = start + pageSize >= totalItems } = this;
    const prevButtonDisabled = disabled || start === 0;
    const nextButtonDisabled = disabled || (!pagesUnknown && isLastPage);

    const prevButtonClassMap = {
      [`${prefix}--btn`]: true,
      [`${prefix}--btn--icon-only`]: true,
      [`${prefix}--pagination__button`]: true,
      [`${prefix}--pagination__button--backward`]: true,
      [`${prefix}--pagination__button--no-index`]: prevButtonDisabled,
      [`${prefix}--btn--${size}`]: true,
      [`${prefix}--btn--ghost`]: true,
    };
    const nextButtonClassMap = {
      [`${prefix}--btn`]: true,
      [`${prefix}--btn--icon-only`]: true,
      [`${prefix}--pagination__button`]: true,
      [`${prefix}--pagination__button--forward`]: true,
      [`${prefix}--pagination__button--no-index`]: nextButtonDisabled,
      [`${prefix}--btn--${size}`]: true,
      [`${prefix}--btn--ghost`]: true,
    };

    const prevButtonClasses = Object.entries(prevButtonClassMap)
      .filter(([, value]) => value === true)
      .map(([key]) => key)
      .join(' ');
    const nextButtonClasses = Object.entries(nextButtonClassMap)
      .filter(([, value]) => value === true)
      .map(([key]) => key)
      .join(' ');

    const totalPagesSafe =
      Number.isFinite(totalPages) && totalPages > 0
        ? totalPages
        : Math.max(1, page || 1);

    return html`
      <div class="${prefix}--pagination__left">
        <cds-select
          ?disabled=${disabled || pageSizeInputDisabled}
          id="page-size-select"
          left-select
          pagination
          size="${size}"
          inline
          value="${pageSize}"
          label-styles-disable>
          <div slot="label-text">
            ${itemsPerPageText &&
            html`<span class="${prefix}--pagination__text"
              >${itemsPerPageText}</span
            >`}
            <slot name="label-text"></slot>
          </div>
          <slot @slotchange=${handleSlotChange}></slot>
        </cds-select>
        <span
          class="${prefix}--pagination__text ${prefix}--pagination__items-count"
          >${this._renderStatusText()}</span
        >
      </div>
      <div class="${prefix}--pagination__right">
        ${pagesUnknown || !totalItems
          ? html`
              <span
                class="${prefix}--pagination__text ${prefix}--pagination__page-text ${prefix}--pagination__unknown-pages-text"
                >${formatSupplementalText({ count: totalPages })} ${page}</span
              >
            `
          : html`
              <cds-select
                ?disabled=${disabled || pageInputDisabled}
                id="pages-select"
                pagination
                size="${size}"
                inline
                value="${page}"
                hide-label>
                <span slot="label-text">
                  ${formatLabelText({ count: totalPages })}
                </span>
                ${Array.from(new Array(totalPagesSafe)).map(
                  (_item, index) => html`
                    <cds-select-item
                      value="${index + 1}"
                      ?selected=${page === index + 1}>
                      ${index + 1}
                    </cds-select-item>
                  `
                )}
              </cds-select>
              <span class="${prefix}--pagination__text"
                >${formatSupplementalText({ count: totalPages })}</span
              >
            `}

        <div class="${prefix}--pagination__control-buttons">
          <cds-button
            tooltip-position=${backwardTextTooltipPosition}
            pagination
            size="${size}"
            ?disabled="${prevButtonDisabled}"
            button-class-name="${prevButtonClasses}"
            tooltip-text="${backwardText}"
            @click="${handleClickPrevButton}">
            ${iconLoader(CaretLeft16, { slot: 'icon' })}
          </cds-button>
          <cds-button
            tooltip-position=${forwardTextTooltipPosition}
            pagination
            size="${size}"
            ?disabled="${nextButtonDisabled}"
            button-class-name="${nextButtonClasses}"
            tooltip-text="${forwardText}"
            @click="${handleClickNextButton}">
            ${iconLoader(CaretRight16, { slot: 'icon' })}
          </cds-button>
        </div>
      </div>
    `;
  }

  /**
   * A selector that will return the select box for the current page.
   */
  static get selectorPagesSelect() {
    return selectorPagesSelect;
  }

  /**
   * A selector that will return the select box for page sizes.
   */
  static get selectorPageSizesSelect() {
    return selectorPageSizesSelect;
  }

  /**
   * A selector that will return the previous button.
   */
  static get selectorPreviousButton() {
    return selectorPreviousButton;
  }

  /**
   * A selector that will return the forward button.
   */
  static get selectorForwardButton() {
    return selectorForwardButton;
  }

  /**
   * The name of the custom event fired after the current row number is changed.
   */
  static get eventChangeCurrent() {
    return `${prefix}-pagination-changed-current`;
  }

  /**
   * The name of the custom event fired after the number of rows per page is changed from `<cds-page-sizes-select>`.
   */
  static get eventPageSizeChanged() {
    return `${prefix}-page-sizes-select-changed`;
  }

  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static styles = styles;
}

export default CDSPagination;
