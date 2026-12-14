/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { usePrefix } from '../../internal/usePrefix';
import useIsomorphicEffect from '../../internal/useIsomorphicEffect';
import { useFeatureFlag } from '../FeatureFlags';
import { ButtonKind } from '../Button/Button';

export interface ButtonSetProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * fluid: button set resize to the size of the container up to a maximum dependent on the
   * number of buttons. Overrides `stacked` property, unless the
   * `enable-v12-release` feature flag is on. With the flag on, a fluid set
   * stacks automatically when its buttons no longer fit on one row, and an
   * explicit `stacked` value takes precedence.
   */
  fluid?: boolean;
  /**
   * Specify the button arrangement of the set (vertically stacked or
   * horizontal). With the `enable-v12-release` feature flag on, `true` is
   * always vertical, `false` is always horizontal, and leaving it unset lets a
   * `fluid` set choose from the available width.
   */
  stacked?: boolean;
}

const buttonOrder = (kind) =>
  ({
    ghost: 1,
    'danger--ghost': 2,
    tertiary: 3,
    danger: 5,
    primary: 6,
  })[kind] ?? 4;

const getButtonKind = (element: unknown): ButtonKind | 'primary' => {
  if (
    React.isValidElement(element) &&
    element.props &&
    typeof element.props === 'object'
  ) {
    const props = element.props as { kind?: ButtonKind };
    return props.kind ?? 'primary';
  }
  return 'primary';
};

const sortChildren = (children: React.ReactNode, reverse: boolean) =>
  React.Children.toArray(children).sort(
    (a: unknown, b: unknown) =>
      (buttonOrder(getButtonKind(a)) - buttonOrder(getButtonKind(b))) *
      (reverse ? -1 : 1)
  );

const ButtonSet = forwardRef<HTMLDivElement, ButtonSetProps>((props, ref) => {
  const { children, className, fluid, stacked, ...rest } = props;
  const prefix = usePrefix();
  const enableV12Release = useFeatureFlag('enable-v12-release');
  const fluidInnerRef = useRef<HTMLDivElement>(null);
  const [isStacked, setIsStacked] = useState(false);
  const [sortedChildren, setSortedChildren] = useState(
    React.Children.toArray(children)
  );

  // v12 auto layout: `requiredWidth` is the natural width of all buttons plus
  // the gaps. It is cached so a stacked set can compare against the observed
  // container width without re-measuring.
  const [isAutoStacked, setIsAutoStacked] = useState(false);
  const isAutoStackedRef = useRef(false);
  const requiredWidthRef = useRef<number | null>(null);
  const isAutoLayout = enableV12Release && !!fluid && stacked === undefined;

  /**
   * Sum the buttons' natural widths and the gaps between them. Buttons are
   * `flex: none` in a row, so `offsetWidth` is their natural width. While
   * stacked they are full width, so the stacked class is removed for the
   * measurement and restored in the same tick, before paint.
   */
  const measureRequiredWidth = useCallback(
    (inner: HTMLElement) => {
      const outer = inner.parentElement;
      const stackedClass = `${prefix}--btn-set--stacked`;
      const wasStacked = !!outer?.classList.contains(stackedClass);

      if (wasStacked) {
        outer?.classList.remove(stackedClass);
      }

      const buttons = Array.from(inner.children) as HTMLElement[];
      const gap = parseFloat(window.getComputedStyle(inner).columnGap) || 0;
      const width =
        buttons.reduce((total, button) => total + button.offsetWidth, 0) +
        gap * Math.max(buttons.length - 1, 0);

      if (wasStacked) {
        outer?.classList.add(stackedClass);
      }

      return width;
    },
    [prefix]
  );

  const updateAutoLayout = useCallback(
    (remeasure: boolean) => {
      const inner = fluidInnerRef.current;

      if (!inner) {
        return;
      }

      if (remeasure || requiredWidthRef.current === null) {
        requiredWidthRef.current = measureRequiredWidth(inner);
      }

      const nextStacked = requiredWidthRef.current > inner.clientWidth;

      // Only update state when the layout changes.
      if (nextStacked !== isAutoStackedRef.current) {
        isAutoStackedRef.current = nextStacked;
        setIsAutoStacked(nextStacked);
      }
    },
    [measureRequiredWidth]
  );

  // Measure before paint so the first frame already has the right layout, and
  // again whenever the buttons (labels, variants, count) change.
  useIsomorphicEffect(() => {
    if (isAutoLayout) {
      updateAutoLayout(true);
    }
  }, [isAutoLayout, children, updateAutoLayout]);

  /**
   * Used to determine if the buttons are currently stacked.
   * useEffect (not useLayoutEffect) is intentional: calling setState inside
   * useLayoutEffect triggers a "setState during commit" warning in React 19,
   * and queueMicrotask workarounds break act() in tests. useEffect fires after
   * paint so there is a brief flash-of-unsorted-order risk, but it is
   * act()-compatible and avoids the React 19 commit-phase constraint.
   */
  useEffect(() => {
    const checkStacking = () => {
      let newIsStacked = stacked || false;

      if (fluidInnerRef && fluidInnerRef.current) {
        const computedStyle = window.getComputedStyle(fluidInnerRef.current);

        newIsStacked =
          computedStyle?.getPropertyValue?.('--flex-direction') === 'column';
      }
      return newIsStacked;
    };

    if (!enableV12Release) {
      setIsStacked(checkStacking());
    }

    if (!fluidInnerRef.current) {
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!enableV12Release) {
        setIsStacked(checkStacking());
      } else if (isAutoLayout) {
        updateAutoLayout(false);
      }
    });
    resizeObserver.observe(fluidInnerRef.current);

    return () => resizeObserver.disconnect();
  }, [fluid, stacked, enableV12Release, isAutoLayout, updateAutoLayout]);

  useEffect(() => {
    if (enableV12Release) {
      return;
    }

    // useEffect already runs after the commit phase, so setState here is safe
    // in React 19 and is fully compatible with act() in tests.
    setSortedChildren(sortChildren(children, isStacked));

    // adding sortedChildren to deps causes an infinite loop
  }, [children, isStacked, enableV12Release]);

  // v12: an explicit `stacked` wins, otherwise a fluid set decides from width.
  const stackedV12 = stacked ?? (fluid ? isAutoStacked : false);
  const currentlyStacked = enableV12Release ? stackedV12 : isStacked;

  const v12SortedChildren = useMemo(
    () => (enableV12Release && fluid ? sortChildren(children, stackedV12) : []),
    [children, enableV12Release, fluid, stackedV12]
  );

  const buttonSetClasses = classNames(className, `${prefix}--btn-set`, {
    [`${prefix}--btn-set--stacked`]: currentlyStacked,
    [`${prefix}--btn-set--fluid`]: fluid,
  });

  return (
    <div {...rest} className={buttonSetClasses} ref={ref}>
      {fluid ? (
        <div
          ref={fluidInnerRef}
          className={classNames(`${prefix}--btn-set__fluid-inner`, {
            [`${prefix}--btn-set__fluid-inner--auto-stack`]: true,
          })}>
          {enableV12Release ? v12SortedChildren : sortedChildren}
        </div>
      ) : (
        children
      )}
    </div>
  );
});

ButtonSet.displayName = 'ButtonSet';
ButtonSet.propTypes = {
  /**
   * Specify the content of your ButtonSet
   */
  children: PropTypes.node,

  /**
   * Specify an optional className to be added to your ButtonSet
   */
  className: PropTypes.string,

  /**
   * fluid: button set resize to the size of the container up to a maximum dependent on the
   * number of buttons. With the `enable-v12-release` feature flag on, a fluid
   * set stacks automatically when its buttons do not fit on one row.
   */
  fluid: PropTypes.bool,

  /**
   * Specify the button arrangement of the set (vertically stacked or
   * horizontal) - ignored when fluid is true, unless the `enable-v12-release`
   * feature flag is on. With the flag on it always takes precedence, and
   * leaving it unset lets a fluid set choose from the available width.
   */
  stacked: PropTypes.bool,
};

export default ButtonSet;
