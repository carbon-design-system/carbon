/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import cx from 'classnames';
import PropTypes from 'prop-types';
import React, { type ElementType, type PropsWithChildren } from 'react';
import { usePrefix } from '../../internal/usePrefix';

const aspectRatios = [
  '16x9',
  '9x16',
  '2x1',
  '1x2',
  '4x3',
  '3x4',
  '3x2',
  '2x3',
  '1x1',
] as const;

type AspectRatioRatio = (typeof aspectRatios)[number];

export interface AspectRatioProps {
  /**
   * Provide a custom component or string to be rendered as
   * the outermost node of the component. This is useful if you want
   * to deviate from the default `div` tag, where you could specify
   * `section` or `article` instead.
   *
   * ```jsx
   * <AspectRatio as="article">My content</AspectRatio>
   * ```
   */
  as?: ElementType;

  /**
   * Specify a class name for the outermost node
   * of the component.
   */
  className?: string;

  /**
   * Specify the ratio to be used by the aspect ratio
   * container. This will  determine what aspect ratio your content
   * will be displayed in.
   */
  ratio?: AspectRatioRatio;

  /**
   * Aspect ratio applied from the small breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioSm?: AspectRatioRatio;

  /**
   * Aspect ratio applied from the medium breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioMd?: AspectRatioRatio;

  /**
   * Aspect ratio applied from the large breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioLg?: AspectRatioRatio;

  /**
   * Aspect ratio applied from the x-large breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioXlg?: AspectRatioRatio;

  /**
   * Aspect ratio applied from the max breakpoint onward.
   */
  ratioMax?: AspectRatioRatio;
}

/**
 * The AspectRatio component provides a `ratio` prop that will be used to
 * specify the aspect ratio that the children you provide will be displayed in.
 * This is often useful alongside our grid components, or for media assets like
 * images or videos.
 */
const AspectRatio = ({
  as: BaseComponent = 'div',
  className: containerClassName,
  children,
  ratio = '1x1',
  ratioSm,
  ratioMd,
  ratioLg,
  ratioXlg,
  ratioMax,
  ...rest
}: PropsWithChildren<AspectRatioProps>) => {
  const prefix = usePrefix();
  const className = cx(
    containerClassName,
    `${prefix}--aspect-ratio`,
    `${prefix}--aspect-ratio--${ratio}`,
    {
      [`${prefix}--aspect-ratio--sm--${ratioSm}`]: ratioSm,
    },
    {
      [`${prefix}--aspect-ratio--md--${ratioMd}`]: ratioMd,
      [`${prefix}--aspect-ratio--lg--${ratioLg}`]: ratioLg,
      [`${prefix}--aspect-ratio--xlg--${ratioXlg}`]: ratioXlg,
      [`${prefix}--aspect-ratio--max--${ratioMax}`]: ratioMax,
    }
  );
  return (
    <BaseComponent className={className} {...rest}>
      {children}
    </BaseComponent>
  );
};

AspectRatio.propTypes = {
  /**
   * Provide a custom component or string to be rendered as the outermost node
   * of the component. This is useful if you want to deviate from the default
   * `div` tag, where you could specify `section` or `article` instead.
   *
   * ```jsx
   * <AspectRatio as="article">My content</AspectRatio>
   * ```
   */
  as: PropTypes.elementType,

  /**
   * Specify the content that will be placed in the aspect ratio
   */
  children: PropTypes.node,

  /**
   * Specify a class name for the outermost node of the component
   */
  className: PropTypes.string,

  /**
   * Specify the ratio to be used by the aspect ratio container. This will
   * determine what aspect ratio your content will be displayed in.
   */
  ratio: PropTypes.oneOf(aspectRatios),

  /**
   * Aspect ratio applied from the small breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioSm: PropTypes.oneOf(aspectRatios),

  /**
   * Aspect ratio applied from the medium breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioMd: PropTypes.oneOf(aspectRatios),

  /**
   * Aspect ratio applied from the large breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioLg: PropTypes.oneOf(aspectRatios),

  /**
   * Aspect ratio applied from the x-large breakpoint upward until a larger
   * breakpoint ratio is defined.
   */
  ratioXlg: PropTypes.oneOf(aspectRatios),

  /**
   * Aspect ratio applied from the max breakpoint onward.
   */
  ratioMax: PropTypes.oneOf(aspectRatios),
};

export default AspectRatio;
