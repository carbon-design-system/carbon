/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ForwardedRef,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import cx from 'classnames';
import { durationModerate02 } from '@carbon/motion';
import { tabbable } from 'tabbable';
import { AILabel } from '../../AILabel';
import { Section } from '../../Heading';
import { Resizer } from '../../Resizer/Resizer';
import { getSpecificElement, useFocus } from '../../../internal/useFocus';
import { useId } from '../../../internal/useId';
import { useMatchMedia } from '../../../internal/useMatchMedia';
import { useMergedRefs } from '../../../internal/useMergedRefs';
import { usePresence } from '../../../internal/usePresence';
import { usePrefersReducedMotion } from '../../../internal/usePrefersReducedMotion';
import { usePrefix } from '../../../internal/usePrefix';
import { warning } from '../../../internal/warning';
import { SIDE_PANEL_SIZES } from '../constants';
import { SidePanelContext } from './context';
import SidePanelHeader from './SidePanelHeader';
import SidePanelHeaderContent from './SidePanelHeaderContent';
import {
  SidePanelHeaderActionItem,
  SidePanelHeaderActions,
} from './SidePanelHeaderActions';
import SidePanelToolbar from './SidePanelToolbar';
import SidePanelNavBar from './SidePanelNavBar';
import SidePanelBody from './SidePanelBody';
import SidePanelFooter from './SidePanelFooter';
import type { SidePanelProps, SidePanelSize } from './SidePanel.types';

const getRootFontSize = () => {
  if (typeof window === 'undefined') {
    return 16;
  }
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
};

const getMinWidthPx = () => parseFloat(SIDE_PANEL_SIZES.xs) * getRootFontSize();

const getMaxWidthPx = () =>
  typeof window !== 'undefined' ? window.innerWidth * 0.75 : 0;

const getDefaultWidthPx = (size: SidePanelSize) => {
  const tokenPx = parseFloat(SIDE_PANEL_SIZES[size]) * getRootFontSize();
  return typeof window !== 'undefined'
    ? Math.min(tokenPx, window.innerWidth)
    : tokenPx;
};

const toViewportPercent = (widthPx: number) => {
  if (typeof window === 'undefined' || window.innerWidth <= 0) {
    return 0;
  }
  return Math.round((widthPx / window.innerWidth) * 100);
};

const defaultResizerAriaLabel = (widthPercent: number) =>
  `side panel is covering ${widthPercent}% of screen`;

const isRtl = (element: HTMLElement | null) =>
  !!element &&
  (getComputedStyle(element).direction === 'rtl' ||
    element.closest('[dir]')?.getAttribute('dir') === 'rtl');

export type SidePanelComponentType = React.ForwardRefExoticComponent<
  SidePanelProps & React.RefAttributes<HTMLDivElement>
> & {
  Header: typeof SidePanelHeader;
  HeaderContent: typeof SidePanelHeaderContent;
  HeaderActions: typeof SidePanelHeaderActions;
  HeaderActionItem: typeof SidePanelHeaderActionItem;
  Toolbar: typeof SidePanelToolbar;
  NavBar: typeof SidePanelNavBar;
  Body: typeof SidePanelBody;
  Footer: typeof SidePanelFooter;
};

export const SidePanel = forwardRef<HTMLDivElement, SidePanelProps>(
  (
    {
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      children,
      className,
      decorator,
      includeOverlay = false,
      launcherButtonRef,
      onKeyDown,
      onRequestClose,
      onResizeEnd,
      onUnmount,
      open = false,
      placement = 'right',
      preventCloseOnClickOutside = false,
      resizable = false,
      resizerAriaLabel = defaultResizerAriaLabel,
      selectorPageContent,
      selectorPrimaryFocus,
      size = 'md',
      variant = 'slideOver',
      ...rest
    },
    ref: ForwardedRef<HTMLDivElement>
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--side-panel__next`;
    const localRef = useRef<HTMLDivElement>(null);
    const mergedRefs = useMergedRefs([ref, localRef]);
    const titleId = `${blockClass}__title-${useId()}`;
    const shouldReduceMotion = usePrefersReducedMotion();
    const { keyDownListener } = useFocus(localRef);
    const slideIn = variant === 'slideIn';
    const isDesktop = useMatchMedia(
      '(min-width: 769px)',
      typeof window !== 'undefined' ? window.innerWidth > 768 : false
    );
    const isResizableActive = !slideIn && resizable && isDesktop;
    const onResizeEndRef = useRef(onResizeEnd);
    onResizeEndRef.current = onResizeEnd;
    const currentWidthRef = useRef<number | null>(null);
    const dragStartWidthRef = useRef<number | null>(null);
    const [widthPercent, setWidthPercent] = useState<number>(() =>
      toViewportPercent(getDefaultWidthPx(size))
    );
    const [minWidthPercent, setMinWidthPercent] = useState<number>(() =>
      toViewportPercent(getMinWidthPx())
    );
    const [fullyCollapsed, setFullyCollapsed] = useState(false);
    const [disableHeaderCollapse, setDisableHeaderCollapse] = useState(false);
    // Keeps the panel mounted while its exit animation runs. Animations are
    // named `${blockClass}--presence-*`.
    const { isPresent, isExiting } = usePresence(
      localRef,
      open,
      0,
      `${blockClass}--presence`
    );

    const isAILabel = isValidElement(decorator) && decorator.type === AILabel;

    // Move focus into the panel when it opens: `selectorPrimaryFocus`, then
    // the first tabbable element in the panel.
    useEffect(() => {
      const panel = localRef.current;
      if (!open || !isPresent || !panel) {
        return;
      }

      const primaryFocus = selectorPrimaryFocus
        ? getSpecificElement(panel, selectorPrimaryFocus)
        : null;
      if (primaryFocus) {
        primaryFocus.focus();
        return;
      }

      // `slideIn` does not take focus unless a primary focus is requested.
      if (slideIn) {
        return;
      }

      // Read the tabbable elements here, once the panel is in the DOM.
      tabbable(panel, { displayCheck: 'none' })[0]?.focus();
    }, [isPresent, open, selectorPrimaryFocus, slideIn]);

    // Push the page content aside for `slideIn`, and restore it on close.
    useEffect(() => {
      if (!open || !slideIn) {
        return;
      }

      const pageContent = selectorPageContent
        ? document.querySelector<HTMLElement>(selectorPageContent)
        : null;
      warning(
        !!pageContent,
        'SidePanel prop `selectorPageContent` must be a selector that matches an element on your page when `variant="slideIn"`, otherwise the page content is not pushed.'
      );
      if (!pageContent) {
        return;
      }

      const property =
        placement === 'right' ? 'margin-inline-end' : 'margin-inline-start';
      const previousTransition = pageContent.style.transition;
      const previousMargin = pageContent.style.getPropertyValue(property);
      const previousMarginPriority =
        pageContent.style.getPropertyPriority(property);
      pageContent.style.transition = shouldReduceMotion
        ? ''
        : `${property} ${durationModerate02}`;
      pageContent.style.setProperty(property, SIDE_PANEL_SIZES[size]);

      return () => {
        pageContent.style.transition = previousTransition;
        if (previousMargin) {
          pageContent.style.setProperty(
            property,
            previousMargin,
            previousMarginPriority
          );
        } else {
          pageContent.style.removeProperty(property);
        }
      };
    }, [
      open,
      placement,
      selectorPageContent,
      shouldReduceMotion,
      size,
      slideIn,
    ]);

    // The header restarts expanded when the panel reopens.
    useEffect(() => {
      if (!isPresent) {
        setFullyCollapsed(false);
      }
    }, [isPresent]);

    // Reset custom resized width when `size` changes or resizing is disabled.
    useEffect(() => {
      const panel = localRef.current;
      if (panel) {
        panel.style.removeProperty(`--${prefix}-side-panel-modified-size`);
      }
      const defaultWidth = getDefaultWidthPx(size);
      currentWidthRef.current = defaultWidth;
      setWidthPercent(toViewportPercent(defaultWidth));
    }, [isResizableActive, prefix, size]);

    // Sync initial rendered width when the panel opens with resizing enabled.
    useEffect(() => {
      if (!open || !isPresent || !isResizableActive) {
        return;
      }
      const width = localRef.current?.clientWidth || getDefaultWidthPx(size);
      currentWidthRef.current = width;
      setWidthPercent(toViewportPercent(width));
      setMinWidthPercent(toViewportPercent(getMinWidthPx()));
    }, [isPresent, isResizableActive, open, size]);

    // Keep the announced percentage in sync with the rendered width when the
    // viewport changes, including when CSS clamps the panel.
    useEffect(() => {
      if (!isPresent || !isResizableActive) {
        return;
      }
      const handleWindowResize = () => {
        // The minimum width is a fixed size, so its percentage changes with the
        // viewport even when the current percentage does not.
        setMinWidthPercent(toViewportPercent(getMinWidthPx()));
        const width = localRef.current?.clientWidth;
        if (!width) {
          return;
        }
        currentWidthRef.current = width;
        setWidthPercent(toViewportPercent(width));
      };
      window.addEventListener('resize', handleWindowResize);
      return () => {
        window.removeEventListener('resize', handleWindowResize);
      };
    }, [isPresent, isResizableActive]);

    const clampWidth = useCallback((widthPx: number) => {
      const min = getMinWidthPx();
      const max = getMaxWidthPx();
      return Math.min(Math.max(widthPx, min), Math.max(min, max));
    }, []);

    // `syncState` is `false` while dragging: the width is applied directly to
    // the DOM and `handleResizeEnd` syncs `widthPercent` once on release, so
    // `mousemove` does not re-render the panel.
    const applyModifiedWidth = useCallback(
      (width: number | string, numericWidthPx: number, syncState = true) => {
        const panel = localRef.current;
        if (!panel) {
          return;
        }
        panel.style.setProperty(
          `--${prefix}-side-panel-modified-size`,
          typeof width === 'number' ? `${width}px` : width
        );
        currentWidthRef.current = numericWidthPx;
        if (syncState) {
          setWidthPercent(toViewportPercent(numericWidthPx));
        }
      },
      [prefix]
    );

    const getSignedDelta = useCallback(
      (delta: number) =>
        (placement === 'right') !== isRtl(localRef.current) ? -delta : delta,
      [placement]
    );

    const handleResize = useCallback(
      (
        event:
          | React.MouseEvent<HTMLDivElement>
          | React.KeyboardEvent<HTMLDivElement>,
        delta: number
      ) => {
        event.preventDefault();
        event.stopPropagation();

        if (event.type === 'keydown') {
          const { key } = event as React.KeyboardEvent<HTMLDivElement>;
          if (key === 'Home') {
            applyModifiedWidth(SIDE_PANEL_SIZES.xs, getMinWidthPx());
            return;
          }
          if (key === 'End') {
            applyModifiedWidth('75vw', getMaxWidthPx());
            return;
          }
          if (key === 'ArrowLeft' || key === 'ArrowRight') {
            const baseWidth =
              currentWidthRef.current ??
              (localRef.current?.clientWidth || getDefaultWidthPx(size));
            const nextWidth = clampWidth(baseWidth + getSignedDelta(delta));
            applyModifiedWidth(nextWidth, nextWidth);
          }
          return;
        }

        const panel = localRef.current;
        if (dragStartWidthRef.current === null) {
          dragStartWidthRef.current =
            panel?.clientWidth ||
            currentWidthRef.current ||
            getDefaultWidthPx(size);
        }
        if (panel) {
          panel.style.transition = 'none';
        }
        const nextWidth = clampWidth(
          dragStartWidthRef.current + getSignedDelta(delta)
        );
        applyModifiedWidth(nextWidth, nextWidth, false);
      },
      [applyModifiedWidth, clampWidth, getSignedDelta, size]
    );

    const handleResizeEnd = useCallback(() => {
      dragStartWidthRef.current = null;
      localRef.current?.style.removeProperty('transition');
      if (currentWidthRef.current !== null) {
        const percent = toViewportPercent(currentWidthRef.current);
        setWidthPercent(percent);
        onResizeEndRef.current?.(currentWidthRef.current, percent);
      }
    }, []);

    const handleResizerDoubleClick = useCallback(() => {
      dragStartWidthRef.current = null;
      localRef.current?.style.removeProperty(
        `--${prefix}-side-panel-modified-size`
      );
      const defaultWidth = getDefaultWidthPx(size);
      const percent = toViewportPercent(defaultWidth);
      currentWidthRef.current = defaultWidth;
      setWidthPercent(percent);
      onResizeEndRef.current?.(defaultWidth, percent);
    }, [prefix, size]);

    // Once the exit animation has finished and the panel is removed, return
    // focus to the launcher and notify.
    const wasPresent = useRef(isPresent);
    useEffect(() => {
      if (wasPresent.current && !isPresent) {
        launcherButtonRef?.current?.focus();
        onUnmount?.();
      }
      wasPresent.current = isPresent;
    }, [isPresent, launcherButtonRef, onUnmount]);

    if (!isPresent) {
      return null;
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (slideIn) {
        return;
      }
      if (event.key === 'Escape') {
        onRequestClose?.(event);
      }
      if (includeOverlay) {
        keyDownListener(event);
      }
    };

    const handleOverlayClick = (event: MouseEvent) => {
      if (!preventCloseOnClickOutside) {
        onRequestClose?.(event);
      }
    };

    const panelProps = {
      ...rest,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabel ? undefined : (ariaLabelledBy ?? titleId),
      className: cx(
        blockClass,
        `${blockClass}--${size}`,
        `${blockClass}--${placement}`,
        `${blockClass}--${variant}`,
        {
          [`${blockClass}--has-ai-label`]: isAILabel,
          [`${blockClass}--has-decorator`]: !!decorator && !isAILabel,
          [`${blockClass}--resizable`]: isResizableActive,
        },
        className
      ),
      'data-side-panel-exiting': isExiting ? true : undefined,
      onKeyDown: handleKeyDown,
      ref: mergedRefs,
    };

    return (
      <SidePanelContext.Provider
        value={{
          decorator,
          fullyCollapsed,
          setFullyCollapsed,
          disableHeaderCollapse,
          setDisableHeaderCollapse,
          onRequestClose,
          titleId,
        }}>
        {/* `slideIn` is a complementary landmark; `slideOver` is a dialog. */}
        {slideIn ? (
          <Section as="aside" {...panelProps}>
            {children}
          </Section>
        ) : (
          <Section
            role="dialog"
            aria-modal={includeOverlay ? true : undefined}
            {...panelProps}>
            {children}
            {isResizableActive && (
              <Resizer
                orientation="vertical"
                aria-label={
                  typeof resizerAriaLabel === 'function'
                    ? resizerAriaLabel(widthPercent)
                    : resizerAriaLabel
                }
                aria-valuemin={minWidthPercent}
                aria-valuemax={75}
                aria-valuenow={widthPercent}
                className={`${blockClass}__resizer`}
                onDoubleClick={handleResizerDoubleClick}
                onResize={handleResize}
                onResizeEnd={handleResizeEnd}
              />
            )}
          </Section>
        )}
        {!slideIn && includeOverlay && (
          <div
            role="presentation"
            className={cx(`${blockClass}__overlay`, {
              [`${blockClass}__overlay--closing`]: isExiting,
            })}
            onClick={handleOverlayClick}
          />
        )}
      </SidePanelContext.Provider>
    );
  }
) as SidePanelComponentType;

SidePanel.displayName = 'SidePanel';
SidePanel.Header = SidePanelHeader;
SidePanel.HeaderContent = SidePanelHeaderContent;
SidePanel.HeaderActions = SidePanelHeaderActions;
SidePanel.HeaderActionItem = SidePanelHeaderActionItem;
SidePanel.Toolbar = SidePanelToolbar;
SidePanel.NavBar = SidePanelNavBar;
SidePanel.Body = SidePanelBody;
SidePanel.Footer = SidePanelFooter;
