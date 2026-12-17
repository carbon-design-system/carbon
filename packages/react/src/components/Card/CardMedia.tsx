/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { useRef } from 'react';
import cx from 'classnames';
import { AspectRatio } from '../AspectRatio';
import { type AspectRatioProps } from '../AspectRatio/AspectRatio';
import { usePrefix } from '../../internal/usePrefix';
import useIsomorphicEffect from '../../internal/useIsomorphicEffect';
import { useCardContext } from './CardContext';

const componentName = 'CardMedia';

export interface CardMediaProps extends Omit<AspectRatioProps, 'className'> {
  /**
   * Provide the contents of the CardMedia.
   */
  children?: React.ReactNode;

  /**
   * Provide an optional class to be applied to the containing node.
   */
  className?: string;

  /**
   * Width of the media column when the card is in horizontal layout.
   * Accepts any valid CSS width value (e.g. '200px', '40%').
   * Defaults to '33.33%' via CSS, which can be customized with the
   * `--cds--card--media-width` custom property. Has no effect in vertical
   * (default) layout. This prop is applied after mount, so in server-rendered
   * apps set `--cds--card--media-width` in CSS (e.g. via `className`) to avoid
   * a layout shift on hydration.
   */
  mediaWidth?: string;
}

/**
 * CardMedia is a media slot component that maintains aspect ratio.
 *
 * In vertical (default) mode it delegates to Carbon's AspectRatio.
 * In horizontal mode it renders a plain div sized to `mediaWidth` (default
 * 33.33% via CSS) that stretches to the full card height — no aspect-ratio
 * math needed.
 */
export const CardMedia = ({
  children,
  className,
  ratio,
  mediaWidth,
  ...rest
}: CardMediaProps) => {
  const prefix = usePrefix();
  const blockClass = `${prefix}--card`;
  const { horizontal } = useCardContext();
  const classes = cx(`${blockClass}__media`, className);
  const mediaRef = useRef<HTMLDivElement>(null);

  // The width is set as a CSS custom property through the CSSOM so SCSS can
  // read it via var() without using an inline `style` prop, which is blocked
  // by a strict Content Security Policy.
  useIsomorphicEffect(() => {
    const el = mediaRef.current;
    if (!el) {
      return;
    }
    const mediaWidthVar = `--${prefix}--card--media-width`;

    if (mediaWidth) {
      el.style.setProperty(mediaWidthVar, mediaWidth);
    } else {
      el.style.removeProperty(mediaWidthVar);
    }
  }, [prefix, horizontal, mediaWidth]);

  if (horizontal) {
    return (
      <div
        ref={mediaRef}
        className={cx(
          `${blockClass}__media`,
          `${blockClass}__media--horizontal`,
          className
        )}>
        {children}
      </div>
    );
  }

  return (
    <AspectRatio ratio={ratio} {...rest} className={classes}>
      {children}
    </AspectRatio>
  );
};

CardMedia.displayName = componentName;
