/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { CaretLeft, CaretRight } from '@carbon/icons-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import { IconButton } from '../IconButton';
import { clamp } from '../../internal/clamp';
import PropTypes from 'prop-types';
import Select from '../Select';
import SelectItem from '../SelectItem';
import cx from 'classnames';
import isEqual from 'react-fast-compare';
import { useFallbackId } from '../../internal/useId';
import { usePreviousValue } from '../../internal/usePreviousValue';
import { usePrefix } from '../../internal/usePrefix';

type ExcludedAttributes = 'id' | 'onChange';

export interface PaginationPageSize {
  text: string;
  value: number;
}

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, ExcludedAttributes> {
  /**
   * The description for the backward icon.
   */
  backwardText?: string;

  /**
   * The tooltip position for the backward button.
   */
  backwardTextTooltipPosition?: 'top' | 'right' | 'bottom' | 'left';

  /**
   * The CSS class names.
   */
  className?: string;

  /**
   * `true` if the backward/forward buttons, as well as the page select elements,  should be disabled.
   */
  disabled?: boolean;

  /**
   * The description for the forward icon.
   */
  forwardText?: string;

  /**
   * The tooltip position for the forward button.
   */
  forwardTextTooltipPosition?: 'top' | 'right' | 'bottom' | 'left';

  /**
   * The unique ID of this component instance.
   */
  id?: string | number;

  // TODO: remove when v9 is deprecated
  /**
   * `true` if the current page should be the last page.
   */
  isLastPage?: boolean;

  /**
   * The function returning a translatable text showing where the current page is,
   * in a manner of the range of items.
   */
  itemRangeText?: (min: number, max: number, total: number) => string;

  /**
   * A variant of `itemRangeText`, used if the total number of items is unknown.
   */
  itemText?: (min: number, max: number) => string;

  /**
   * The translatable text indicating the number of items per page.
   */
  itemsPerPageText?: string;

  /**
   * The callback function called when the current page changes.
   */
  onChange?: (data: {
    page: number;
    pageSize: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- https://github.com/carbon-design-system/carbon/issues/20452
    ref?: React.RefObject<any>;
  }) => void;

  /**
   * The current page.
   */
  page?: number;

  /**
   * `true` if the select box to change the page should be disabled.
   */
  pageInputDisabled?: boolean;

  pageNumberText?: string;

  /**
   * A function returning PII showing where the current page is.
   */
  pageRangeText?: (current: number, total: number) => string;

  /**
   * A function returning the label for the page select.
   */
  pageSelectLabelText?: (total: number) => string;

  /**
   * Provide a custom render function for the page-selection control.
   * When provided, the default `<Select>` is replaced with the returned node.
   */
  renderPageSelect?: (props: {
    /** The currently active page. */
    currentPage: number;
    /** Total number of pages derived from `totalItems` and `pageSize`. */
    totalPages: number;
    /** Current page size. */
    currentPageSize: number;
    /** The computed accessible label for the page-selection control. */
    pageSelectLabelText: string;
    /** Sets the active page. */
    onSetPage: (page: number | string) => void;
  }) => React.ReactNode;

  /**
   * The number dictating how many items a page contains.
   */
  pageSize?: number;

  /**
   * `true` if the select box to change the items per page should be disabled.
   */
  pageSizeInputDisabled?: boolean;

  /**
   * The choices for `pageSize`.
   */
  pageSizes?: Array<number | PaginationPageSize>;

  /**
   * The translatable text showing the current page.
   */
  pageText?: (page: number, pagesUnknown?: boolean) => string;

  /**
   * `true` when the total number of pages is unknown. Hides the page selection
   * control.
   */
  pagesUnknown?: boolean;

  /**
   * Specify the size of the Pagination.
   */
  size?: 'xs' | 'sm' | 'md' | 'lg';

  /**
   * The total number of items.
   */
  totalItems?: number;
}

const mapPageSizesToObject = (
  sizes: PaginationProps['pageSizes']
): PaginationPageSize[] | undefined =>
  sizes && sizes.length
    ? sizes.map((size) =>
        typeof size === 'object' ? size : { text: String(size), value: size }
      )
    : undefined;

const DEFAULT_PAGE_SIZE = 10;

function renderSelectItems(total) {
  let counter = 1;
  const itemArr: React.ReactNode[] = [];
  while (counter <= total) {
    itemArr.push(
      <SelectItem key={counter} value={counter} text={String(counter)} />
    );
    counter++;
  }
  return itemArr;
}

const getPageSize = (
  pageSizes: PaginationPageSize[] | undefined,
  pageSize?: number
): number => {
  if (!pageSizes) {
    const resolved = pageSize ?? DEFAULT_PAGE_SIZE;
    return resolved > 0 ? resolved : DEFAULT_PAGE_SIZE;
  }
  const hasSize =
    typeof pageSize !== 'undefined' &&
    pageSizes.some((size) => pageSize === size.value);
  return hasSize ? pageSize : pageSizes[0].value;
};

const Pagination = React.forwardRef(
  (
    {
      backwardText = 'Previous page',
      backwardTextTooltipPosition = 'top',
      className: customClassName = '',
      disabled = false,
      forwardText = 'Next page',
      forwardTextTooltipPosition = 'top',
      id,
      isLastPage = false,
      itemText = (min, max) => `${min}–${max} items`,
      itemRangeText = (min, max, total) => `${min}–${max} of ${total} items`,
      itemsPerPageText = 'Items per page:',
      onChange,
      pageNumberText: _pageNumberText,
      pageRangeText = (_current, total) =>
        `of ${total} ${total === 1 ? 'page' : 'pages'}`,
      pageSelectLabelText = (total) =>
        `Page of ${total} ${total === 1 ? 'page' : 'pages'}`,
      page: controlledPage = 1,
      pageInputDisabled,
      renderPageSelect,
      pageSize: controlledPageSize,
      pageSizeInputDisabled,
      pageSizes: controlledPageSizes,
      pageText = (page) => `page ${page}`,
      pagesUnknown = false,
      size = 'md',
      totalItems,
      ...rest
    }: PaginationProps,
    ref: React.Ref<HTMLDivElement>
  ) => {
    const prefix = usePrefix();
    const inputId = useFallbackId(id?.toString());
    const backBtnRef = useRef<HTMLButtonElement>(null);
    const forwardBtnRef = useRef<HTMLButtonElement>(null);
    const pendingChangeRef = useRef<null | { page: number; pageSize: number }>(
      null
    );
    const normalizedControlledPageSizes = useMemo(
      () => mapPageSizesToObject(controlledPageSizes),
      [controlledPageSizes]
    );
    const lastTotalItemsRef = useRef(totalItems);
    const prevControlledPage = usePreviousValue(controlledPage);
    const prevControlledPageSize = usePreviousValue(controlledPageSize);
    const prevControlledPageSizes = usePreviousValue(
      normalizedControlledPageSizes
    );

    const [pageSizes, setPageSizes] = useState(normalizedControlledPageSizes);
    const [page, setPage] = useState(controlledPage);
    const [focusTarget, setFocusTarget] = useState<
      'backward' | 'forward' | null
    >(null);
    const [pageSize, setPageSize] = useState(() => {
      return getPageSize(normalizedControlledPageSizes, controlledPageSize);
    });

    const className = cx({
      [`${prefix}--pagination`]: true,
      [`${prefix}--pagination--${size}`]: size, // TODO: V12 - Remove this class
      [`${prefix}--layout--size-${size}`]: size,
      [customClassName]: !!customClassName,
    });
    const totalPages = totalItems
      ? Math.max(Math.ceil(totalItems / pageSize), 1)
      : 1;
    const backButtonDisabled = disabled || page === 1;
    const backButtonClasses = cx({
      [`${prefix}--pagination__button`]: true,
      [`${prefix}--pagination__button--backward`]: true,
      [`${prefix}--pagination__button--no-index`]: backButtonDisabled,
    });
    const forwardButtonDisabled =
      disabled || (page === totalPages && !pagesUnknown);
    const forwardButtonClasses = cx({
      [`${prefix}--pagination__button`]: true,
      [`${prefix}--pagination__button--forward`]: true,
      [`${prefix}--pagination__button--no-index`]: forwardButtonDisabled,
    });
    const selectItems = renderPageSelect ? [] : renderSelectItems(totalPages);
    const pageSelectNode = pagesUnknown
      ? null
      : (renderPageSelect?.({
          currentPage: page,
          totalPages,
          currentPageSize: pageSize,
          pageSelectLabelText: pageSelectLabelText(totalPages),
          onSetPage: handleSetPage,
        }) ?? null);

    const focusMap = {
      backward: backBtnRef,
      forward: forwardBtnRef,
    };

    const handleFocus = (target: 'backward' | 'forward') => {
      const targetRef = focusMap[target];

      if (targetRef?.current && !targetRef.current.disabled) {
        targetRef.current.focus();
      }
    };

    useEffect(() => {
      if (focusTarget) {
        handleFocus(focusTarget);
        setFocusTarget(null);
      }
      // eslint-disable-next-line  react-hooks/exhaustive-deps -- https://github.com/carbon-design-system/carbon/issues/20452
    }, [focusTarget]);

    useEffect(() => {
      if (pendingChangeRef.current && onChange) {
        onChange(pendingChangeRef.current);

        pendingChangeRef.current = null;
      }
    }, [onChange, page, pageSize]);

    useEffect(() => {
      setPage(controlledPage);
    }, [controlledPage]);

    // Move to the last valid page when `totalItems` shrinks and the current page
    // no longer exists. This has to run after the effect that syncs
    // `controlledPage`, and before the one that resets the page when `pageSizes`
    // changes, so that the last update to `page` is the correct one.
    useEffect(() => {
      // Ignore an undefined total, e.g. while data is loading, so that the next
      // total is compared with the last known one.
      if (typeof totalItems === 'undefined') return;

      const lastTotalItems = lastTotalItemsRef.current;

      lastTotalItemsRef.current = totalItems;

      if (
        pagesUnknown ||
        typeof lastTotalItems === 'undefined' ||
        totalItems >= lastTotalItems
      ) {
        return;
      }

      // `page` and `pageSize` do not reflect props that changed in this same
      // render yet.
      const currentPage =
        controlledPage === prevControlledPage ? page : controlledPage;
      const currentPageSize =
        controlledPageSize === prevControlledPageSize
          ? pageSize
          : getPageSize(normalizedControlledPageSizes, controlledPageSize);
      const lastPage = Math.max(Math.ceil(totalItems / currentPageSize), 1);

      if (currentPage <= lastPage) return;

      setPage(lastPage);

      if (onChange) {
        onChange({ page: lastPage, pageSize: currentPageSize });
      }
    }, [
      controlledPage,
      controlledPageSize,
      normalizedControlledPageSizes,
      onChange,
      page,
      pageSize,
      pagesUnknown,
      prevControlledPage,
      prevControlledPageSize,
      totalItems,
    ]);

    useEffect(() => {
      if (isEqual(prevControlledPageSizes, normalizedControlledPageSizes)) {
        return;
      }

      if (!normalizedControlledPageSizes) {
        const nextPageSize = getPageSize(undefined, controlledPageSize);

        setPageSizes(undefined);
        setPageSize(nextPageSize);
        return;
      }

      setPageSizes((prev) =>
        isEqual(normalizedControlledPageSizes, prev)
          ? prev
          : normalizedControlledPageSizes
      );

      const nextPageSize = getPageSize(
        normalizedControlledPageSizes,
        controlledPageSize ?? pageSize
      );
      const hasPageSize = normalizedControlledPageSizes.some((size) => {
        return size.value === pageSize;
      });
      const nextPage = hasPageSize ? page : 1;

      const hasControlledPageSize = typeof controlledPageSize !== 'undefined';
      const hasValidControlledPageSize = hasControlledPageSize
        ? normalizedControlledPageSizes.some(
            (size) => size.value === controlledPageSize
          )
        : false;

      // Reset page to 1 if the current pageSize is not included in the new
      // pageSizes.
      if (!hasPageSize) {
        setPage(nextPage);
      }

      if (nextPageSize !== pageSize) {
        setPageSize(nextPageSize);
      }

      if (
        onChange &&
        (!hasControlledPageSize || !hasValidControlledPageSize) &&
        (nextPage !== page || nextPageSize !== pageSize)
      ) {
        pendingChangeRef.current = {
          page: nextPage,
          pageSize: nextPageSize,
        };
      }
    }, [
      controlledPageSize,
      normalizedControlledPageSizes,
      onChange,
      page,
      pageSize,
      prevControlledPageSizes,
    ]);

    useEffect(() => {
      if (controlledPageSize === prevControlledPageSize) return;

      const nextPageSize = getPageSize(
        normalizedControlledPageSizes,
        controlledPageSize
      );

      setPageSize(nextPageSize);
    }, [
      controlledPageSize,
      normalizedControlledPageSizes,
      prevControlledPageSize,
    ]);

    function handleSizeChange(event) {
      const pageSize = Number(event.target.value);
      const changes = {
        pageSize,
        page: 1,
      };

      setPage(changes.page);
      setPageSize(changes.pageSize);

      if (onChange) {
        onChange(changes);
      }
    }

    function handlePageInputChange(event) {
      const page = Number(event.target.value);
      if (
        page > 0 &&
        totalItems &&
        page <= Math.max(Math.ceil(totalItems / pageSize), 1)
      ) {
        setPage(page);

        if (onChange) {
          onChange({
            page,
            pageSize,
          });
        }
      }
    }

    function handleSetPage(nextPage: number | string) {
      if (disabled || pageInputDisabled) return;
      const numericPage = Number(nextPage);
      if (!Number.isInteger(numericPage)) return;
      const clamped = clamp(numericPage, 1, totalPages);
      if (clamped === page) return;
      setPage(clamped);
      if (onChange) {
        onChange({ page: clamped, pageSize });
      }
    }

    function incrementPage() {
      const nextPage = page + 1;
      setPage(nextPage);

      // when the increment button reaches the last page,
      // the icon button becomes disabled and the focus shifts to `main`
      // this presents an a11y problem for keyboard & screen reader users
      // instead, we want the focus to shift to the other pagination btn
      if (nextPage === totalPages) {
        setFocusTarget('backward');
      }

      if (onChange) {
        onChange({
          page: nextPage,
          pageSize,
          ref: backBtnRef,
        });
      }
    }

    function decrementPage() {
      const nextPage = page - 1;
      setPage(nextPage);

      // when the decrement button reaches the first page,
      // the icon button becomes disabled and the focus shifts to `main`
      // this presents an a11y problem for keyboard & screen reader users
      // instead, we want the focus to shift to the other pagination btn
      if (nextPage === 1) {
        setFocusTarget('forward');
      }

      if (onChange) {
        onChange({
          page: nextPage,
          pageSize,
          ref: forwardBtnRef,
        });
      }
    }

    return (
      <div className={className} ref={ref} {...rest}>
        <div
          className={cx(`${prefix}--pagination__left`, {
            [`${prefix}--pagination__left--no-sizer`]: !pageSizes,
          })}>
          {pageSizes && (
            <>
              <label
                id={`${prefix}-pagination-select-${inputId}-count-label`}
                className={`${prefix}--pagination__text`}
                htmlFor={`${prefix}-pagination-select-${inputId}`}>
                {itemsPerPageText}
              </label>
              <Select
                id={`${prefix}-pagination-select-${inputId}`}
                className={`${prefix}--select__item-count`}
                labelText=""
                hideLabel
                noLabel
                inline
                onChange={handleSizeChange}
                disabled={pageSizeInputDisabled || disabled}
                value={pageSize}>
                {pageSizes.map((sizeObj) => (
                  <SelectItem
                    key={sizeObj.value}
                    value={sizeObj.value}
                    text={String(sizeObj.text)}
                  />
                ))}
              </Select>
            </>
          )}
          <span
            className={`${prefix}--pagination__text ${prefix}--pagination__items-count`}>
            {pagesUnknown || !totalItems
              ? totalItems === 0
                ? itemRangeText(0, 0, 0)
                : itemText(pageSize * (page - 1) + 1, page * pageSize)
              : itemRangeText(
                  Math.min(pageSize * (page - 1) + 1, totalItems),
                  Math.min(page * pageSize, totalItems),
                  totalItems
                )}
          </span>
        </div>
        <div
          className={cx(`${prefix}--pagination__right`, {
            [`${prefix}--pagination__right--no-content`]:
              !pagesUnknown && !!renderPageSelect,
          })}>
          {pagesUnknown ? (
            <span
              className={`${prefix}--pagination__text ${prefix}--pagination__page-text ${prefix}--pagination__unknown-pages-text`}>
              {pageText(page)}
            </span>
          ) : (
            <>
              {renderPageSelect ? (
                pageSelectNode
              ) : (
                <Select
                  id={`${prefix}-pagination-select-${inputId}-right`}
                  className={`${prefix}--select__page-number`}
                  labelText={pageSelectLabelText(totalPages)}
                  inline
                  hideLabel
                  onChange={handlePageInputChange}
                  value={page}
                  key={page}
                  disabled={pageInputDisabled || disabled}>
                  {selectItems}
                </Select>
              )}
              <span className={`${prefix}--pagination__text`}>
                {pageSelectNode == null && renderPageSelect
                  ? `${page} ${pageRangeText(page, totalPages)}`
                  : pageRangeText(page, totalPages)}
              </span>
            </>
          )}
          <div className={`${prefix}--pagination__control-buttons`}>
            <IconButton
              align={backwardTextTooltipPosition}
              disabled={backButtonDisabled}
              kind="ghost"
              className={backButtonClasses}
              label={backwardText}
              aria-label={backwardText}
              onClick={decrementPage}
              ref={backBtnRef}>
              <CaretLeft />
            </IconButton>
            <IconButton
              align={forwardTextTooltipPosition}
              disabled={forwardButtonDisabled || isLastPage}
              kind="ghost"
              className={forwardButtonClasses}
              label={forwardText}
              aria-label={forwardText}
              onClick={incrementPage}
              ref={forwardBtnRef}>
              <CaretRight />
            </IconButton>
          </div>
        </div>
      </div>
    );
  }
);

Pagination.displayName = 'Pagination';

Pagination.propTypes = {
  /**
   * The description for the backward icon.
   */
  backwardText: PropTypes.string,

  /**
   * The tooltip position for the backward button.
   */
  backwardTextTooltipPosition: PropTypes.oneOf([
    'top',
    'right',
    'bottom',
    'left',
  ]),

  /**
   * The CSS class names.
   */
  className: PropTypes.string,

  /**
   * `true` if the backward/forward buttons, as well as the page select elements,  should be disabled.
   */
  disabled: PropTypes.bool,

  /**
   * The description for the forward icon.
   */
  forwardText: PropTypes.string,

  /**
   * The tooltip position for the forward button.
   */
  forwardTextTooltipPosition: PropTypes.oneOf([
    'top',
    'right',
    'bottom',
    'left',
  ]),

  /**
   * The unique ID of this component instance.
   */
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  // TODO: remove when v9 is deprecated
  /**
   * `true` if the current page should be the last page.
   */
  isLastPage: PropTypes.bool,

  /**
   * The function returning a translatable text showing where the current page is,
   * in a manner of the range of items.
   */
  itemRangeText: PropTypes.func,

  /**
   * A variant of `itemRangeText`, used if the total number of items is unknown.
   */
  itemText: PropTypes.func,

  /**
   * The translatable text indicating the number of items per page.
   */
  itemsPerPageText: PropTypes.string,

  /**
   * The callback function called when the current page changes.
   */
  onChange: PropTypes.func,

  /**
   * The current page.
   */
  page: PropTypes.number,

  /**
   * `true` if the select box to change the page should be disabled.
   */
  pageInputDisabled: PropTypes.bool,

  pageNumberText: PropTypes.string,

  /**
   * A function returning PII showing where the current page is.
   */
  pageRangeText: PropTypes.func,

  /**
   * A function returning the label for the page select.
   */
  pageSelectLabelText: PropTypes.func,

  /**
   * Provide a custom render function for the page-selection control.
   * When provided, the default `<Select>` is replaced with the returned node.
   */
  renderPageSelect: PropTypes.func,

  /**
   * The number dictating how many items a page contains.
   */
  pageSize: PropTypes.number,

  /**
   * `true` if the select box to change the items per page should be disabled.
   */
  pageSizeInputDisabled: PropTypes.bool,

  /**
   * The choices for `pageSize`.
   */
  pageSizes: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.number,
      PropTypes.shape({
        text: PropTypes.string.isRequired,
        value: PropTypes.number.isRequired,
      }),
    ])
  ),

  /**
   * The translatable text showing the current page.
   */
  pageText: PropTypes.func,

  /**
   * `true` if the total number of items is unknown.
   */
  pagesUnknown: PropTypes.bool,

  /**
   * Specify the size of the Pagination.
   */
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg']),

  /**
   * The total number of items.
   */
  totalItems: PropTypes.number,
};

export default Pagination;
