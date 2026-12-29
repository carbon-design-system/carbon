/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { forwardRef, ReactNode, useRef } from 'react';
import cx from 'classnames';
import { usePrefix } from '../../internal/usePrefix';
import useIsomorphicEffect from '../../internal/useIsomorphicEffect';

const componentName = 'CardTitle';

export interface CardTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Specify the heading element used to render the title text so that
   * assistive technology users can navigate cards by heading. Choose the level
   * that fits the heading hierarchy of the surrounding page.
   * @default 'h2'
   */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  /**
   * Provide the contents of the CardTitle.
   */
  children?: ReactNode;

  /**
   * Provide an optional class to be applied to the containing node.
   */
  className?: string;

  /**
   * Enable text truncation with ellipsis on the title text row.
   * - `true`: Single line truncation
   * - `number`: Multi-line truncation (line clamp)
   * @default false
   */
  titleTruncate?: boolean | number;

  /**
   * Maximum width applied to the title text row when truncation is active.
   * @default '100%'
   */
  maxWidth?: string;

  /**
   * Icon, avatar, or image rendered to the left of the title text block.
   */
  titleMedia?: ReactNode;

  /**
   * Optional leading icon or content to display before the title text.
   * - Productive density: 16px icon recommended
   * - Expressive density: 24px icon recommended
   */
  titleStart?: ReactNode;

  /**
   * Optional trailing icon or content to display after the title text.
   * - Productive density: 16px icon recommended
   * - Expressive density: 24px icon recommended
   */
  titleEnd?: ReactNode;

  /**
   * Optional label rendered above the title text.
   * Uses $label-01 typography and $text-secondary color.
   */
  label?: ReactNode;

  /**
   * Enable truncation on the label text.
   * - `true`: Single line truncation
   * - `number`: Multi-line truncation (line clamp)
   * @default false
   */
  labelTruncate?: boolean | number;

  /**
   * Optional description rendered below the title text.
   * Uses $label-01 typography and $text-secondary color.
   */
  description?: ReactNode;

  /**
   * Enable truncation on the description text.
   * - `true`: Single line truncation
   * - `number`: Multi-line truncation (line clamp)
   * @default false
   */
  descriptionTruncate?: boolean | number;
}

/**
 * CardTitle displays the main title text in the card header.
 * Typography is driven by density on the parent Card:
 * - Productive: $heading-compact-02 (16px/22px)
 * - Expressive: $heading-03 (20px/28px)
 */
export const CardTitle = forwardRef<HTMLDivElement, CardTitleProps>(
  (
    {
      as: HeadingComponent = 'h2',
      children,
      className,
      titleTruncate = false,
      maxWidth = '100%',
      titleMedia,
      titleStart,
      titleEnd,
      label,
      labelTruncate = false,
      description,
      descriptionTruncate = false,
      ...rest
    },
    ref
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--card`;

    const isTitleMulti = typeof titleTruncate === 'number';
    const isLabelMulti = typeof labelTruncate === 'number';
    const isDescMulti = typeof descriptionTruncate === 'number';

    const containerClasses = cx(`${blockClass}__title`, className, {
      [`${blockClass}__title--has-media`]: titleMedia,
    });

    // Truncation and icon classes live on the inner text-row so they never
    // override the outer container's display:flex flex-direction:column,
    // which keeps the label and description visible.
    const textRowClasses = cx(`${blockClass}__title-text-row`, {
      [`${blockClass}__title-text-row--truncate`]: titleTruncate === true,
      [`${blockClass}__title-text-row--truncate-multi`]: isTitleMulti,
      [`${blockClass}__title-text-row--with-start-icon`]: titleStart,
    });

    const labelRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const descriptionRef = useRef<HTMLDivElement>(null);

    // Dynamic values are set as CSS custom properties through the CSSOM so SCSS
    // rules can read them via var() without using inline `style` props, which
    // are blocked by a strict Content Security Policy.
    useIsomorphicEffect(() => {
      const el = titleRef.current;
      if (!el) {
        return;
      }
      const maxWidthVar = `--${prefix}--card--title-max-width`;
      const lineClampVar = `--${prefix}--card--title-line-clamp`;

      if (titleTruncate !== false) {
        el.style.setProperty(maxWidthVar, maxWidth);
      } else {
        el.style.removeProperty(maxWidthVar);
      }

      if (typeof titleTruncate === 'number') {
        el.style.setProperty(lineClampVar, String(titleTruncate));
      } else {
        el.style.removeProperty(lineClampVar);
      }
    }, [prefix, titleTruncate, maxWidth]);

    useIsomorphicEffect(() => {
      const el = labelRef.current;
      if (!el) {
        return;
      }
      const lineClampVar = `--${prefix}--card--label-line-clamp`;

      if (typeof labelTruncate === 'number') {
        el.style.setProperty(lineClampVar, String(labelTruncate));
      } else {
        el.style.removeProperty(lineClampVar);
      }
    }, [prefix, labelTruncate, label]);

    useIsomorphicEffect(() => {
      const el = descriptionRef.current;
      if (!el) {
        return;
      }
      const lineClampVar = `--${prefix}--card--description-line-clamp`;

      if (typeof descriptionTruncate === 'number') {
        el.style.setProperty(lineClampVar, String(descriptionTruncate));
      } else {
        el.style.removeProperty(lineClampVar);
      }
    }, [prefix, descriptionTruncate, description]);

    return (
      <div {...rest} ref={ref} className={containerClasses}>
        {titleMedia && (
          <div className={`${blockClass}__title-media`}>{titleMedia}</div>
        )}
        <div className={`${blockClass}__title-text`}>
          {label && (
            <div
              ref={labelRef}
              className={cx(`${blockClass}__label`, {
                [`${blockClass}__label--truncate`]: labelTruncate === true,
                [`${blockClass}__label--truncate-multi`]: isLabelMulti,
              })}>
              {label}
            </div>
          )}
          <HeadingComponent ref={titleRef} className={textRowClasses}>
            {titleStart && (
              <span className={`${blockClass}__title-start-icon`}>
                {titleStart}
              </span>
            )}
            {children}
            {titleEnd && (
              <span className={`${blockClass}__title-end-icon`}>
                {titleEnd}
              </span>
            )}
          </HeadingComponent>
          {description && (
            <div
              ref={descriptionRef}
              className={cx(`${blockClass}__description`, {
                [`${blockClass}__description--truncate`]:
                  descriptionTruncate === true,
                [`${blockClass}__description--truncate-multi`]: isDescMulti,
              })}>
              {description}
            </div>
          )}
        </div>
      </div>
    );
  }
);

CardTitle.displayName = componentName;
