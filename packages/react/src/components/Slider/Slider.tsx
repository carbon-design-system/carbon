/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  forwardRef,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import PropTypes from 'prop-types';

import classNames from 'classnames';
import { throttle } from 'es-toolkit/compat';

import * as keys from '../../internal/keyboard/keys';
import { matches } from '../../internal/keyboard';
import { usePrefix } from '../../internal/usePrefix';
import { deprecate } from '../../prop-types/deprecate';
import { WarningFilled, WarningAltFilled } from '@carbon/icons-react';
import { Text } from '../Text';
import { Tooltip } from '../Tooltip';
import {
  LowerHandle,
  LowerHandleFocus,
  UpperHandle,
  UpperHandleFocus,
} from './SliderHandles';
import type { TFunc, TranslateWithId } from '../../types/common';
import { clamp } from '../../internal/clamp';
import { useNormalizedInputProps } from '../../internal/useNormalizedInputProps';
import { useId } from '../../internal/useId';
import { useNoInteractiveChildrenForLabel } from '../FeatureFlags/useNoInteractiveChildrenForLabel';

interface ThumbWrapperProps
  extends Omit<
    ComponentProps<typeof Tooltip>,
    'children' | 'className' | 'style'
  > {
  hasTooltip: boolean;
  className: string;
  style: CSSProperties;
  children: ComponentProps<typeof Tooltip>['children'];
}

const ThumbWrapper = ({
  hasTooltip,
  className,
  style,
  children,
  ...rest
}: ThumbWrapperProps) => {
  if (hasTooltip) {
    return (
      // eslint-disable-next-line react/forbid-component-props -- https://github.com/carbon-design-system/carbon/issues/20452
      <Tooltip className={className} style={style} {...rest}>
        {children}
      </Tooltip>
    );
  } else {
    return (
      // eslint-disable-next-line react/forbid-dom-props -- https://github.com/carbon-design-system/carbon/issues/20452
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
};

const translationIds = {
  'carbon.slider.auto-correct-announcement':
    'carbon.slider.auto-correct-announcement',
} as const;

type TranslationKey = keyof typeof translationIds;

const defaultTranslations: Record<TranslationKey, string> = {
  [translationIds['carbon.slider.auto-correct-announcement']]:
    'The inputted value "{correctedValue}" was corrected to the nearest allowed digit.',
};

type TranslationArgs = { correctedValue?: string };

const defaultTranslateWithId: TFunc<TranslationKey, TranslationArgs> = (
  messageId,
  args
) => {
  const template = defaultTranslations[messageId];
  const correctedValue = args?.correctedValue ?? '';

  return template.replace('{correctedValue}', correctedValue);
};

const defaultFormatLabel: NonNullable<SliderProps['formatLabel']> = (
  value,
  label
) => {
  return `${value}${label ?? ''}`;
};

const hasUpperValue = (valueUpper: State['valueUpper']): valueUpper is number =>
  typeof valueUpper !== 'undefined';

const calcRawLeftPercent = ({
  max,
  min,
  value,
}: {
  max: number;
  min: number;
  value: number;
}) => {
  const range = max - min;

  if (range === 0) return 0;

  return clamp((value - min) / range, 0, 1);
};

/**
 * Minimum time between processed "drag" events in milliseconds.
 *
 * A value of `16` limits updates to at most ~60 per second.
 */
const EVENT_THROTTLE = 16;

const DRAG_EVENT_TYPES = new Set<keyof DocumentEventMap>([
  'mousemove',
  'touchmove',
]);

const DRAG_STOP_EVENT_TYPES = new Set<keyof DocumentEventMap>([
  'mouseup',
  'touchend',
  'touchcancel',
]);

enum HandlePosition {
  LOWER = 'lower',
  UPPER = 'upper',
}

type ExcludedAttributes = 'onChange' | 'onBlur';

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, ExcludedAttributes>,
    TranslateWithId<TranslationKey, TranslationArgs> {
  /**
   * The `ariaLabel` for the `<input>`.
   */
  ariaLabelInput?: string;

  /**
   * The `ariaLabel` for the upper bound `<input>` and handle when there are two handles.
   */
  unstable_ariaLabelInputUpper?: string;

  /**
   * The child nodes.
   */
  children?: ReactNode;

  /**
   * The CSS class name for the slider, set on the wrapping div.
   */
  className?: string;

  /**
   * `true` to disable this slider.
   */
  disabled?: boolean;

  /**
   * The callback to format the label associated with the minimum/maximum value and the value tooltip when hideTextInput is true.
   */
  formatLabel?: (value: number, label: string | undefined) => string;

  /**
   * `true` to hide the number input box.
   */
  hideTextInput?: boolean;

  /**
   * The ID of the `<input>`.
   */
  id?: string;

  /**
   * The `type` attribute of the `<input>`.
   */
  inputType?: string;

  /**
   * `Specify whether the Slider is currently invalid
   */
  invalid?: boolean;

  /**
   * Provide the text that is displayed when the Slider is in an invalid state
   */
  invalidText?: ReactNode;

  /**
   * The label for the slider.
   */
  labelText?: ReactNode;

  /**
   * Specify whether you want the underlying label to be visually hidden
   */
  hideLabel?: boolean;

  /**
   * @deprecated
   * `true` to use the light version.
   */
  light?: boolean;

  /**
   * The maximum value.
   */
  max: number;

  /**
   * The label associated with the maximum value.
   */
  maxLabel?: string;

  /**
   * The minimum value.
   */
  min: number;

  /**
   * The label associated with the minimum value.
   */
  minLabel?: string;

  /**
   * The `name` attribute of the `<input>`.
   */
  name?: string;

  /**
   * The `name` attribute of the upper bound `<input>` when there are two handles.
   */
  unstable_nameUpper?: string;

  /**
   * Provide an optional function to be called when the input element
   * loses focus
   */
  onBlur?: (data: {
    value: string;
    handlePosition: HandlePosition | undefined;
  }) => void;

  /**
   * The callback to get notified of change in value.
   */
  onChange?: (data: {
    value: SliderProps['value'];
    valueUpper: SliderProps['unstable_valueUpper'];
  }) => void;

  /**
   * Provide an optional function to be called when a key is pressed in the number input.
   */
  onInputKeyUp?: KeyboardEventHandler<HTMLInputElement>;

  /**
   * The callback to get notified of value on handle release.
   */
  onRelease?: (data: {
    value: SliderProps['value'];
    valueUpper: SliderProps['unstable_valueUpper'];
  }) => void;

  /**
   * Whether the slider should be read-only
   */
  readOnly?: boolean;

  /**
   * `true` to specify if the control is required.
   */
  required?: boolean;

  /**
   * A value determining how much the value should increase/decrease by moving the thumb by mouse. If a value other than 1 is provided and the input is *not* hidden, the new step requirement should be added to a visible label. Values outside the `step` increment will be considered invalid.
   */
  step?: number;

  /**
   * A value determining how much the value should increase/decrease by Shift+arrow keys,
   * which will be `(max - min) / stepMultiplier`.
   */
  stepMultiplier?: number;

  /**
   * The value of the slider. When there are two handles, value is the lower
   * bound.
   */
  value: number;

  /**
   * The upper bound when there are two handles.
   */
  unstable_valueUpper?: number;

  /**
   * Specify whether the Slider is in a warning state.
   */
  warn?: boolean;

  /**
   * Provide the text displayed when the Slider is in a warning state.
   */
  warnText?: ReactNode;
}

type State = {
  value: number;
  valueUpper: SliderProps['unstable_valueUpper'];
  inputValue: string | null;
  inputValueUpper: string | null;
  left: number;
  leftUpper: number;
  needsOnRelease: boolean;
  isValid: boolean;
  isValidUpper: boolean;
  activeHandle: HandlePosition | undefined;
  correctedValue: string | null;
  correctedPosition: HandlePosition | null;
  isRtl: boolean;
};

/**
 * Returns the number of decimal places that values on the step grid need.
 * Values sit on `min`, `min + step`, `min + 2 * step`, ..., so this is the
 * larger of the decimal places of `step` and `min`.
 */
const getStepDecimals = (step: number, min: number) =>
  Math.max(
    (step.toString().split('.')[1] ?? '').length,
    (min.toString().split('.')[1] ?? '').length
  );

const Slider = forwardRef<HTMLDivElement, SliderProps>((props, ref) => {
  const {
    ariaLabelInput,
    unstable_ariaLabelInputUpper: ariaLabelInputUpper,
    className,
    hideTextInput = false,
    id: idProp,
    min,
    minLabel,
    max,
    maxLabel,
    formatLabel = defaultFormatLabel,
    labelText,
    hideLabel,
    step = 1,
    inputType = 'number',
    invalidText,
    required,
    disabled = false,
    name,
    unstable_nameUpper: nameUpper,
    light,
    readOnly = false,
    value: controlledValue,
    unstable_valueUpper: controlledValueUpper,
    invalid,
    onBlur,
    onChange,
    onInputKeyUp,
    onRelease,
    stepMultiplier = 4,
    warn = false,
    warnText,
    translateWithId: t = defaultTranslateWithId,
    ...other
  } = props;

  const initialState: State = {
    value: controlledValue,
    valueUpper: controlledValueUpper,
    inputValue: null,
    inputValueUpper: null,
    left: 0,
    leftUpper: 0,
    needsOnRelease: false,
    isValid: true,
    isValidUpper: true,
    activeHandle: undefined,
    correctedValue: null,
    correctedPosition: null,
    isRtl: false,
  };

  const [state, setState] = useReducer<State, [Partial<State>]>(
    (state, updates) => ({ ...state, ...updates }),
    initialState
  );

  const thumbRef = useRef<HTMLDivElement>(null);
  const thumbRefUpper = useRef<HTMLDivElement>(null);
  const filledTrackRef = useRef<HTMLDivElement>(null);
  const elementRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);
  const generatedId = useId();
  const prefix = usePrefix();

  const twoHandles = hasUpperValue(state.valueUpper);

  const getOwnerDocument = () => elementRef.current?.ownerDocument;

  /**
   * Sets up initial slider position and value in response to component mount.
   */
  useEffect(() => {
    if (elementRef.current) {
      const isRtl = document?.dir === 'rtl';
      if (twoHandles) {
        const { value, left } = calcValue({
          value: controlledValue,
          useRawValue: true,
        });
        const { value: valueUpper, left: leftUpper } = calcValue({
          value: controlledValueUpper,
          useRawValue: true,
        });
        setState({ isRtl, value, left, valueUpper, leftUpper });
      } else {
        const { value, left } = calcValue({
          value: controlledValue,
          useRawValue: true,
        });
        setState({ isRtl, value, left });
      }
    }

    return () => {
      const ownerDocument = getOwnerDocument();

      DRAG_STOP_EVENT_TYPES.forEach((type) =>
        ownerDocument?.removeEventListener(type, onDragStop)
      );

      DRAG_EVENT_TYPES.forEach((type) =>
        ownerDocument?.removeEventListener(type, handleDrag)
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = filledTrackRef.current;

    if (!el) return;

    // Update the filled track position when the handle positions change.
    if (twoHandles) {
      el.style.transform = state.isRtl
        ? `translate(${100 - state.leftUpper}%, -50%) scaleX(${
            (state.leftUpper - state.left) / 100
          })`
        : `translate(${state.left}%, -50%) scaleX(${
            (state.leftUpper - state.left) / 100
          })`;
    } else {
      el.style.transform = state.isRtl
        ? `translate(100%, -50%) scaleX(-${state.left / 100})`
        : `translate(0%, -50%) scaleX(${state.left / 100})`;
    }
  }, [state.isRtl, state.left, state.leftUpper, twoHandles]);

  // Fire onChange when value(s) change
  const prevValsRef = useRef<{
    value: State['value'];
    valueUpper: State['valueUpper'];
  }>(null);

  useEffect(() => {
    const prev = prevValsRef.current;

    if (
      prev &&
      (prev.value !== state.value || prev.valueUpper !== state.valueUpper) &&
      typeof onChange === 'function'
    ) {
      onChange({
        value: state.value,
        valueUpper: state.valueUpper,
      });
    }

    prevValsRef.current = { value: state.value, valueUpper: state.valueUpper };
  }, [state.value, state.valueUpper, onChange]);

  useEffect(() => {
    // Fire onRelease event handler if present and if needed
    if (state.needsOnRelease && typeof onRelease === 'function') {
      onRelease({
        value: state.value,
        valueUpper: state.valueUpper,
      });
      // Reset the flag
      setState({ needsOnRelease: false });
    }
  }, [onRelease, state.needsOnRelease, state.value, state.valueUpper]);

  const prevSyncKeysRef = useRef<
    [number, number | undefined, number, number] | null
  >(null);

  useEffect(() => {
    const prev = prevSyncKeysRef.current;
    const next: [number, number | undefined, number, number] = [
      controlledValue,
      controlledValueUpper,
      max,
      min,
    ];

    // If value from props does not change, do nothing here.
    // Otherwise, do prop -> state sync without "value capping".
    if (
      !prev ||
      prev[0] !== next[0] ||
      prev[1] !== next[1] ||
      prev[2] !== next[2] ||
      prev[3] !== next[3]
    ) {
      const stateUpdate: Partial<State> = {
        value: controlledValue,
        left:
          calcRawLeftPercent({
            max,
            min,
            value: controlledValue,
          }) * 100,
        inputValue: null,
        inputValueUpper: null,
      };
      const upperStateUpdate =
        typeof controlledValueUpper !== 'undefined'
          ? {
              valueUpper: controlledValueUpper,
              leftUpper:
                calcRawLeftPercent({
                  max,
                  min,
                  value: controlledValueUpper,
                }) * 100,
            }
          : {
              valueUpper: undefined,
              leftUpper: undefined,
            };

      setState({ ...stateUpdate, ...upperStateUpdate });

      prevSyncKeysRef.current = next;
    }
  }, [controlledValue, controlledValueUpper, max, min]);

  /**
   * Rounds a given value to the nearest step defined by the slider's `step`
   * prop.
   *
   * @param value - The value to adjust to the nearest step. Defaults to `0`.
   * @returns The value rounded to the precision determined by the step.
   */
  const nearestStepValue = (value = 0) => {
    return Number(value.toFixed(getStepDecimals(step, min)));
  };

  const handleDrag = (event: Event) => {
    if (
      event instanceof globalThis.MouseEvent ||
      event instanceof globalThis.TouchEvent
    ) {
      onDrag(event);
    }
  };

  /**
   * Sets up "drag" event handlers and calls `onDrag` in case dragging
   * started on somewhere other than the thumb without a corresponding "move"
   * event.
   */
  const onDragStart = (
    evt: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>
  ) => {
    // Do nothing if component is disabled or read-only.
    if (disabled || readOnly) {
      return;
    }

    // We're going to force focus on one of the handles later on here, b/c we're
    // firing on a mousedown event, we need to call event.preventDefault() to
    // keep the focus from leaving the HTMLElement.
    // @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#notes
    evt.preventDefault();

    const ownerDocument = getOwnerDocument();

    // Add drag stop handlers
    DRAG_STOP_EVENT_TYPES.forEach((type) => {
      ownerDocument?.addEventListener(type, onDragStop);
    });

    // Add drag handlers
    DRAG_EVENT_TYPES.forEach((type) => {
      ownerDocument?.addEventListener(type, handleDrag);
    });

    const clientX = getClientXFromEvent(evt.nativeEvent);

    let activeHandle: HandlePosition | undefined;
    if (twoHandles) {
      if (evt.target == thumbRef.current) {
        activeHandle = HandlePosition.LOWER;
      } else if (evt.target == thumbRefUpper.current) {
        activeHandle = HandlePosition.UPPER;
      } else if (clientX) {
        const distanceToLower = calcDistanceToHandle(
          HandlePosition.LOWER,
          clientX
        );
        const distanceToUpper = calcDistanceToHandle(
          HandlePosition.UPPER,
          clientX
        );
        if (distanceToLower <= distanceToUpper) {
          activeHandle = HandlePosition.LOWER;
        } else {
          activeHandle = HandlePosition.UPPER;
        }
      }
    }

    // Force focus to the appropriate handle.
    const focusOptions = {
      preventScroll: true,
    };
    if (twoHandles) {
      if (thumbRef.current && activeHandle === HandlePosition.LOWER) {
        thumbRef.current.focus(focusOptions);
      } else if (
        thumbRefUpper.current &&
        activeHandle === HandlePosition.UPPER
      ) {
        thumbRefUpper.current.focus(focusOptions);
      }
    } else if (thumbRef.current) {
      thumbRef.current.focus(focusOptions);
    }
    setState({ activeHandle });

    // Perform first recalculation since we probably didn't click exactly in the
    // middle of the thumb.
    onDrag(evt.nativeEvent, activeHandle);
  };

  /**
   * Removes "drag" and "drag stop" event handlers and calls sets the flag
   * indicating that the `onRelease` callback should be called.
   */
  const onDragStop = () => {
    // Do nothing if component is disabled or read-only.
    if (disabled || readOnly) {
      return;
    }

    // Remove drag stop handlers
    const ownerDocument = getOwnerDocument();

    DRAG_STOP_EVENT_TYPES.forEach((type) => {
      ownerDocument?.removeEventListener(type, onDragStop);
    });

    // Remove drag handlers
    DRAG_EVENT_TYPES.forEach((type) => {
      ownerDocument?.removeEventListener(type, handleDrag);
    });

    // Set needsOnRelease flag so event fires on next update.
    setState({
      needsOnRelease: true,
    });
  };

  const getValidityUpdateForHandle = (
    handle: HandlePosition,
    validity: boolean
  ) => {
    if (typeof invalid !== 'undefined') return {};

    return handle === HandlePosition.UPPER
      ? { isValidUpper: validity }
      : { isValid: validity };
  };

  /**
   * Handles a "drag" event by recalculating the value/thumb and setting state
   * accordingly.
   *
   * @param evt The event.
   * @param activeHandle The first drag event call, we may have an explicit
   * activeHandle value, which is to be used before state is used.
   */
  const dragHandlerRef =
    useRef<
      (
        evt: globalThis.MouseEvent | globalThis.TouchEvent,
        activeHandle?: HandlePosition
      ) => void
    >(null);

  dragHandlerRef.current = (evt, activeHandle) => {
    activeHandle = activeHandle ?? state.activeHandle;
    // Do nothing if component is disabled or read-only.
    if (disabled || readOnly) {
      return;
    }

    const clientX = getClientXFromEvent(evt);

    const { value, left } = calcValue({
      clientX,
      value: state.value,
    });
    // If we're set to two handles, negotiate which drag handle is closest to
    // the users' interaction.
    if (twoHandles && activeHandle) {
      setState({
        ...getValueLeftUpdateForHandle(activeHandle, {
          value: nearestStepValue(value),
          left,
        }),
        correctedValue: null,
        correctedPosition: null,
      });
    } else {
      setState({
        value: nearestStepValue(value),
        left,
        inputValue: null,
        correctedValue: null,
        correctedPosition: null,
        ...getValidityUpdateForHandle(HandlePosition.LOWER, true),
      });
    }
  };

  /**
   * Throttles drag event handling to at most once every `EVENT_THROTTLE`
   * milliseconds.
   */
  const onDrag = useMemo(
    () =>
      throttle(
        (
          evt: globalThis.MouseEvent | globalThis.TouchEvent,
          activeHandle?: HandlePosition
        ) => {
          dragHandlerRef.current?.(evt, activeHandle);
        },
        EVENT_THROTTLE,
        { leading: true, trailing: false }
      ),
    []
  );

  /**
   * Handles a `keydown` event by recalculating the value/thumb and setting
   * state accordingly.
   */
  const onKeyDown = (evt: KeyboardEvent<HTMLDivElement>) => {
    // Do nothing if component is disabled or read-only.
    if (disabled || readOnly) {
      return;
    }

    let delta = 0;
    if (matches(evt, [keys.ArrowDown, keys.ArrowLeft])) {
      delta = -step;
    } else if (matches(evt, [keys.ArrowUp, keys.ArrowRight])) {
      delta = step;
    } else {
      // Ignore keys we don't want to handle
      return;
    }

    // If shift was held, account for the stepMultiplier
    if (evt.shiftKey) {
      delta *= stepMultiplier;
    }

    if (twoHandles && state.activeHandle) {
      const currentValue =
        state.activeHandle === HandlePosition.LOWER
          ? state.value
          : state.valueUpper;
      // `calcValueForDelta` already returns a value on the step grid (or
      // `max`), so skip the pointer snapping. It maps the last step index to
      // `max`, which would undo a move from `max` down to the last step.
      const { value, left } = calcValue({
        value: clamp(
          calcValueForDelta(currentValue ?? min, delta, step),
          min,
          max
        ),
        useRawValue: true,
      });
      setState({
        ...getValueLeftUpdateForHandle(state.activeHandle, {
          value: nearestStepValue(value),
          left,
        }),
        correctedValue: null,
        correctedPosition: null,
      });
    } else {
      const { value, left } = calcValue({
        // Ensures custom value from `<input>` won't cause skipping next stepping
        // point with right arrow key, e.g. Typing 51 in `<input>`, moving focus
        // onto the thumb and the hitting right arrow key should yield 52 instead
        // of 54. The result is already on the step grid (or `max`), so skip
        // the pointer snapping, as above.
        value: clamp(calcValueForDelta(state.value, delta, step), min, max),
        useRawValue: true,
      });
      setState({
        value: nearestStepValue(value),
        left,
        inputValue: null,
        correctedValue: null,
        correctedPosition: null,
        ...getValidityUpdateForHandle(HandlePosition.LOWER, true),
      });
    }
  };

  /**
   * Provides the two-way binding for the input field of the Slider. It also
   * Handles a change to the input field by recalculating the value/thumb and
   * setting state accordingly.
   */
  const onChangeInput = (evt: ChangeEvent<HTMLInputElement>) => {
    // Do nothing if component is disabled or read-only.
    if (disabled || readOnly) {
      return;
    }

    // Avoid calling calcValue for invalid numbers, but still update the state.
    const activeHandle =
      (evt.target.dataset.handlePosition as HandlePosition | undefined) ??
      HandlePosition.LOWER;
    const targetValue = Number.parseFloat(evt.target.value);

    if (twoHandles) {
      if (isNaN(targetValue)) {
        setValueForHandle(activeHandle, evt.target.value);
      } else if (
        isValidValueForPosition({
          handle: activeHandle,
          value: targetValue,
          min,
          max,
        })
      ) {
        processNewInputValue(evt.target);
      } else {
        setValueForHandle(
          activeHandle,
          isValidValue({ value: targetValue, min, max })
            ? evt.target.value
            : targetValue
        );
      }
    } else {
      if (isNaN(targetValue)) {
        setValueForHandle(HandlePosition.LOWER, evt.target.value);
      } else if (
        isValidValue({
          value: targetValue,
          min,
          max,
        })
      ) {
        processNewInputValue(evt.target);
      } else {
        setState({ value: targetValue, inputValue: null });
      }
    }
  };

  /**
   * Checks for validity of input value after clicking out of the input. It also
   * Handles state change to isValid state.
   */
  const onBlurInput = (evt: FocusEvent<HTMLInputElement>) => {
    const { value: targetValue } = evt.target;

    processNewInputValue(evt.target);

    onBlur?.({
      value: targetValue,
      handlePosition: evt.target.dataset.handlePosition as
        | HandlePosition
        | undefined,
    });
  };

  const onInputKeyDown = (evt: KeyboardEvent<HTMLInputElement>) => {
    // Do nothing if component is disabled, read-only, or missing a valid input target.
    if (disabled || readOnly || !(evt.target instanceof HTMLInputElement)) {
      return;
    }

    if (matches(evt, [keys.Enter])) {
      processNewInputValue(evt.target);
    }
  };

  const processNewInputValue = (input: HTMLInputElement) => {
    const targetValue = Number.parseFloat(input.value);
    const validity = !isNaN(targetValue);

    // When there are two handles, we'll also have the data-handle-position
    // attribute to consider the other value before settling on the validity to
    // set.
    const handlePosition = input.dataset.handlePosition as
      | HandlePosition
      | undefined;

    const stateUpdate: Partial<State> = {
      correctedValue: null,
      correctedPosition: null,
      ...getValidityUpdateForHandle(
        handlePosition ?? HandlePosition.LOWER,
        validity
      ),
    };

    if (validity) {
      const adjustedValue = handlePosition
        ? getAdjustedValueForPosition({
            handle: handlePosition,
            value: targetValue,
            min,
            max,
          })
        : clamp(targetValue, min, max);

      const correctionStateUpdate =
        adjustedValue !== targetValue
          ? {
              correctedValue: targetValue.toString(),
              correctedPosition: handlePosition ?? null,
            }
          : {};

      const { value, left } = calcValue({
        value: adjustedValue,
        useRawValue: true,
      });

      const valueStateUpdate = handlePosition
        ? getValueLeftUpdateForHandle(handlePosition, {
            value: nearestStepValue(value),
            left,
          })
        : {
            value,
            left,
            inputValue: null,
          };

      setState({
        ...stateUpdate,
        ...correctionStateUpdate,
        ...valueStateUpdate,
      });

      return;
    }

    setState(stateUpdate);
  };

  const calcLeftPercent = ({
    clientX,
    value,
  }: {
    clientX?: number;
    value?: number;
  }) => {
    const boundingRect = elementRef.current?.getBoundingClientRect();
    let width = boundingRect ? boundingRect.right - boundingRect.left : 0;
    const nextValue = value ?? min;

    // Enforce a minimum width of at least 1 for calculations
    if (width <= 0) {
      width = 1;
    }

    // If a clientX is specified, use it to calculate the leftPercent. If not,
    // use the provided value to calculate it instead.
    if (clientX) {
      const leftOffset = state.isRtl
        ? (boundingRect?.right ?? 0) - clientX
        : clientX - (boundingRect?.left ?? 0);
      return leftOffset / width;
    }

    return calcRawLeftPercent({
      max,
      min,
      value: nextValue,
    });
  };

  /**
   * Calculates the discrete value (snapped to the nearest step) along
   * with the corresponding handle position percentage.
   */
  const calcDiscreteValueAndPercent = ({
    leftPercent,
  }: {
    leftPercent: number;
  }) => {
    const numSteps = Math.floor((max - min) / step) + 1;
    /** Index of the step that corresponds to `leftPercent`. */
    const stepIndex = Math.round(leftPercent * (numSteps - 1));
    const discreteValue =
      stepIndex === numSteps - 1 ? max : min + step * stepIndex;
    /** Percentage corresponding to the step index. */
    const discretePercent = stepIndex / (numSteps - 1);

    return { discreteValue, discretePercent };
  };

  /**
   * Calculates the slider's value and handle position based on either a
   * mouse/touch event or an explicit value.
   */
  const calcValue = ({
    clientX,
    value,
    useRawValue,
  }: {
    /** The x-coordinate from a mouse/touch event. */
    clientX?: number;
    /** Value to base the calculations on (if no `clientX`). */
    value?: number;
    /** Whether to bypass the stepping logic and use the raw value. */
    useRawValue?: boolean;
  }) => {
    const leftPercentRaw = calcLeftPercent({
      clientX,
      value,
    });
    /** `leftPercentRaw` clamped between 0 and 1. */
    const leftPercent = clamp(leftPercentRaw, 0, 1);

    if (useRawValue) {
      return {
        value,
        left: leftPercent * 100,
      };
    }

    // Use the discrete value and percentage for snapping.
    const { discreteValue, discretePercent } = calcDiscreteValueAndPercent({
      leftPercent,
    });

    return { value: discreteValue, left: discretePercent * 100 };
  };

  const calcDistanceToHandle = (handle: HandlePosition, clientX: number) => {
    const handleBoundingRect = getHandleBoundingRect(handle);
    /** x-coordinate of the midpoint. */
    const handleX = handleBoundingRect.left + handleBoundingRect.width / 2;
    return Math.abs(handleX - clientX);
  };

  /**
   * Calculates a new slider value based on the current value, a change delta,
   * and a step.
   *
   * @param currentValue - The starting value from which the slider is moving.
   * @param delta - The amount to adjust the current value by.
   * @param step - The step. Defaults to `1`.
   * @returns The new slider value on the step grid that starts at `min`,
   *          rounded to the decimal places of the step and `min`.
   */
  const calcValueForDelta = (currentValue: number, delta: number, step = 1) => {
    // Steps are counted from `min`. A value on a step moves by `delta`. A value
    // between two steps first moves to the neighboring step in the direction of
    // `delta`, so the first key press never skips an allowed value.
    const stepsFromMin = (currentValue - min) / step;
    const nearest = Math.round(stepsFromMin);
    const onStep =
      Math.abs(stepsFromMin - nearest) <=
      1e-9 * Math.max(1, Math.abs(stepsFromMin));
    let index = nearest;
    if (!onStep) {
      index = delta > 0 ? Math.floor(stepsFromMin) : Math.ceil(stepsFromMin);
    }
    const newValue = min + (index + delta / step) * step;

    return Number(newValue.toFixed(getStepDecimals(step, min)));
  };

  /**
   * Returns state updates for the given handle position.
   *
   * Keeps the lower and upper values from crossing each other.
   */
  const getValueLeftUpdateForHandle = (
    handle: HandlePosition,
    { value: newValue, left: newLeft }: { value: number; left: number }
  ): Partial<State> => {
    const { value, valueUpper, left, leftUpper } = state;
    if (handle === HandlePosition.LOWER) {
      // Don't allow higher than the upper handle.
      const exceedsUpper =
        typeof valueUpper === 'number' && newValue > valueUpper;
      return {
        value: exceedsUpper ? valueUpper : newValue,
        left: exceedsUpper ? leftUpper : newLeft,
        inputValue: null,
        ...getValidityUpdateForHandle(handle, true),
      };
    }

    const belowLower = typeof value === 'number' && newValue < value;
    return {
      valueUpper: belowLower ? value : newValue,
      leftUpper: belowLower ? left : newLeft,
      inputValueUpper: null,
      ...getValidityUpdateForHandle(handle, true),
    };
  };

  const setValueForHandle = (
    handle: HandlePosition,
    value: number | string
  ) => {
    if (handle === HandlePosition.LOWER) {
      setState(
        typeof value === 'string'
          ? { inputValue: value, ...getValidityUpdateForHandle(handle, true) }
          : {
              value,
              inputValue: null,
              ...getValidityUpdateForHandle(handle, true),
            }
      );
    } else {
      setState(
        typeof value === 'string'
          ? {
              inputValueUpper: value,
              ...getValidityUpdateForHandle(handle, true),
            }
          : {
              valueUpper: value,
              inputValueUpper: null,
              ...getValidityUpdateForHandle(handle, true),
            }
      );
    }
  };

  const isValidValueForPosition = ({
    handle,
    value: newValue,
    min,
    max,
  }: {
    handle: HandlePosition;
    value: number;
    min: number;
    max: number;
  }) => {
    const { value, valueUpper } = state;

    if (!isValidValue({ value: newValue, min, max })) {
      return false;
    }

    if (handle === HandlePosition.LOWER) {
      return typeof valueUpper === 'undefined' || newValue <= valueUpper;
    }

    return typeof value === 'undefined' || newValue >= value;
  };

  const isValidValue = ({
    value,
    min,
    max,
  }: {
    value: number;
    min: number;
    max: number;
  }) => {
    return !(value < min || value > max);
  };

  const getAdjustedValueForPosition = ({
    handle,
    value: newValueInput,
    min,
    max,
  }: {
    handle: HandlePosition;
    value: number;
    min: number;
    max: number;
  }) => {
    const { value, valueUpper } = state;
    const nextValue = clamp(newValueInput, min, max);

    if (handle === HandlePosition.LOWER && hasUpperValue(valueUpper)) {
      return Math.min(nextValue, valueUpper);
    }

    if (handle === HandlePosition.UPPER) {
      return Math.max(nextValue, value);
    }

    return nextValue;
  };

  /**
   * Get the bounding rect for the requested handles' DOM element.
   *
   * If the bounding rect is not available, a new, empty DOMRect is returned.
   */
  const getHandleBoundingRect = (handle: HandlePosition): DOMRect => {
    let boundingRect: DOMRect | undefined;
    if (handle === HandlePosition.LOWER) {
      boundingRect = thumbRef.current?.getBoundingClientRect();
    } else {
      boundingRect = thumbRefUpper.current?.getBoundingClientRect();
    }
    return boundingRect ?? new DOMRect();
  };

  const getClientXFromEvent = (
    event: globalThis.MouseEvent | globalThis.TouchEvent
  ) => {
    let clientX: number | undefined;
    if ('clientX' in event) {
      clientX = event.clientX;
    } else if (
      'touches' in event &&
      0 in event.touches &&
      'clientX' in event.touches[0]
    ) {
      clientX = event.touches[0].clientX;
    }
    return clientX;
  };

  useEffect(() => {
    if (typeof invalid === 'undefined') return;

    const isValid = !invalid;
    if (state.isValid !== isValid || state.isValidUpper !== isValid) {
      setState({ isValid, isValidUpper: isValid });
    }
  }, [invalid, state.isValid, state.isValidUpper]);

  const id = idProp ?? generatedId;

  const {
    value,
    valueUpper,
    inputValue,
    inputValueUpper,
    isValid,
    isValidUpper,
    correctedValue,
    correctedPosition,
    isRtl,
  } = state;

  const lowerInputValue = inputValue ?? value;
  const upperInputValue = inputValueUpper ?? valueUpper;

  const normalizedProps = useNormalizedInputProps({
    id,
    disabled,
    readOnly,
    invalid: !isValid,
    warn,
  });

  const normalizedUpperProps = useNormalizedInputProps({
    id,
    disabled,
    readOnly,
    invalid: !isValidUpper,
    warn,
  });

  // Disabled takes precedence over read-only
  const isReadOnly = readOnly && !disabled;

  const passthroughProps = {
    ...other,
    onBlur,
    onChange,
    value: controlledValue,
  };

  const showWarning =
    normalizedProps.warn ||
    (correctedPosition === HandlePosition.LOWER && isValid);
  const showWarningUpper =
    normalizedUpperProps.warn ||
    (correctedPosition ===
      (twoHandles ? HandlePosition.UPPER : HandlePosition.LOWER) &&
      (twoHandles ? isValidUpper : isValid));

  const labelId = `${id}-label`;
  const labelClasses = classNames(`${prefix}--label`, {
    [`${prefix}--visually-hidden`]: hideLabel,
    [`${prefix}--label--disabled`]: disabled,
  });
  useNoInteractiveChildrenForLabel(
    labelRef,
    'The Slider component `labelText` prop must have no interactive content'
  );

  const containerClasses = classNames(`${prefix}--slider-container`, {
    [`${prefix}--slider-container--two-handles`]: twoHandles,
    [`${prefix}--slider-container--disabled`]: disabled,
    [`${prefix}--slider-container--readonly`]: isReadOnly,
    [`${prefix}--slider-container--rtl`]: isRtl,
  });
  const sliderClasses = classNames(`${prefix}--slider`, {
    [`${prefix}--slider--disabled`]: disabled,
    [`${prefix}--slider--readonly`]: isReadOnly,
  });

  const fixedInputClasses = [
    `${prefix}--text-input`,
    `${prefix}--slider-text-input`,
  ];
  const conditionalInputClasses = {
    [`${prefix}--text-input--light`]: light,
  };
  const lowerInputClasses = classNames([
    ...fixedInputClasses,
    `${prefix}--slider-text-input--lower`,
    conditionalInputClasses,
    {
      [`${prefix}--text-input--invalid`]: normalizedProps.invalid,
      [`${prefix}--slider-text-input--warn`]: showWarning,
    },
  ]);
  const upperInputClasses = classNames([
    ...fixedInputClasses,
    `${prefix}--slider-text-input--upper`,
    conditionalInputClasses,
    {
      [`${prefix}--text-input--invalid`]: twoHandles
        ? normalizedUpperProps.invalid
        : normalizedProps.invalid,
      [`${prefix}--slider-text-input--warn`]: showWarningUpper,
    },
  ]);
  const lowerInputWrapperClasses = classNames([
    `${prefix}--text-input-wrapper`,
    `${prefix}--slider-text-input-wrapper`,
    `${prefix}--slider-text-input-wrapper--lower`,
    {
      [`${prefix}--text-input-wrapper--readonly`]: isReadOnly,
      [`${prefix}--slider-text-input-wrapper--hidden`]: hideTextInput,
    },
  ]);
  const upperInputWrapperClasses = classNames([
    `${prefix}--text-input-wrapper`,
    `${prefix}--slider-text-input-wrapper`,
    `${prefix}--slider-text-input-wrapper--upper`,
    {
      [`${prefix}--text-input-wrapper--readonly`]: isReadOnly,
      [`${prefix}--slider-text-input-wrapper--hidden`]: hideTextInput,
    },
  ]);
  const lowerThumbClasses = classNames(`${prefix}--slider__thumb`, {
    [`${prefix}--slider__thumb--lower`]: twoHandles,
  });
  const upperThumbClasses = classNames(`${prefix}--slider__thumb`, {
    [`${prefix}--slider__thumb--upper`]: twoHandles,
  });
  const lowerThumbWrapperClasses = classNames([
    `${prefix}--icon-tooltip`,
    `${prefix}--slider__thumb-wrapper`,
    {
      [`${prefix}--slider__thumb-wrapper--lower`]: twoHandles,
    },
  ]);
  const upperThumbWrapperClasses = classNames([
    `${prefix}--icon-tooltip`,
    `${prefix}--slider__thumb-wrapper`,
    {
      [`${prefix}--slider__thumb-wrapper--upper`]: twoHandles,
    },
  ]);
  const lowerThumbWrapperProps = {
    style: {
      insetInlineStart: `${state.left}%`,
    },
  };
  const upperThumbWrapperProps = {
    style: { insetInlineStart: `${state.leftUpper}%` },
  };

  return (
    <div className={classNames(`${prefix}--form-item`, className)} ref={ref}>
      <Text
        as="label"
        htmlFor={twoHandles ? undefined : id}
        className={labelClasses}
        id={labelId}
        ref={labelRef}>
        {labelText}
      </Text>
      <div className={containerClasses}>
        {twoHandles ? (
          <div className={lowerInputWrapperClasses}>
            <input
              type={hideTextInput ? 'hidden' : inputType}
              id={`${id}-lower-input-for-slider`}
              name={name}
              className={lowerInputClasses}
              value={lowerInputValue}
              aria-label={ariaLabelInput}
              disabled={disabled}
              required={required}
              min={min}
              max={max}
              step={step}
              onChange={onChangeInput}
              onBlur={onBlurInput}
              onKeyUp={onInputKeyUp}
              onKeyDown={onInputKeyDown}
              data-invalid={normalizedProps.invalid ? true : null}
              data-handle-position={HandlePosition.LOWER}
              aria-invalid={normalizedProps.invalid ? true : undefined}
              readOnly={isReadOnly}
            />
            {normalizedProps.invalid && (
              <WarningFilled className={`${prefix}--slider__invalid-icon`} />
            )}

            {showWarning && (
              <WarningAltFilled
                className={`${prefix}--slider__invalid-icon ${prefix}--slider__invalid-icon--warning`}
              />
            )}
          </div>
        ) : null}
        <Text className={`${prefix}--slider__range-label`}>
          {formatLabel(min, minLabel)}
        </Text>
        {/*eslint-disable-next-line @typescript-eslint/ban-ts-comment -- https://github.com/carbon-design-system/carbon/issues/20452 */
        /* @ts-ignore onBlur + onChange types are incompatible*/}
        <div
          className={sliderClasses}
          ref={(node) => {
            elementRef.current = node;
          }}
          onMouseDown={onDragStart}
          onTouchStart={onDragStart}
          onKeyDown={onKeyDown}
          role="presentation"
          tabIndex={-1}
          data-invalid={
            (
              twoHandles
                ? normalizedProps.invalid || normalizedUpperProps.invalid
                : normalizedProps.invalid
            )
              ? true
              : null
          }
          {...passthroughProps}>
          <ThumbWrapper
            hasTooltip={hideTextInput}
            className={lowerThumbWrapperClasses}
            label={formatLabel(value, undefined)}
            align="top"
            {...lowerThumbWrapperProps}>
            <div
              className={lowerThumbClasses}
              role="slider"
              id={twoHandles ? undefined : id}
              tabIndex={readOnly || disabled ? undefined : 0}
              aria-valuetext={formatLabel(value, undefined)}
              aria-valuemax={twoHandles ? valueUpper : max}
              aria-valuemin={min}
              aria-valuenow={value}
              aria-labelledby={twoHandles ? undefined : labelId}
              aria-label={twoHandles ? ariaLabelInput : undefined}
              ref={thumbRef}
              onFocus={() => setState({ activeHandle: HandlePosition.LOWER })}>
              {twoHandles && !isRtl ? (
                <>
                  <LowerHandle aria-label={ariaLabelInput} />
                  <LowerHandleFocus aria-label={ariaLabelInput} />
                </>
              ) : twoHandles && isRtl ? (
                <>
                  <UpperHandle aria-label={ariaLabelInputUpper} />
                  <UpperHandleFocus aria-label={ariaLabelInputUpper} />
                </>
              ) : undefined}
            </div>
          </ThumbWrapper>
          {hasUpperValue(valueUpper) ? (
            <ThumbWrapper
              hasTooltip={hideTextInput}
              className={upperThumbWrapperClasses}
              label={formatLabel(valueUpper, undefined)}
              align="top"
              {...upperThumbWrapperProps}>
              <div
                className={upperThumbClasses}
                role="slider"
                tabIndex={readOnly || disabled ? undefined : 0}
                aria-valuemax={max}
                aria-valuemin={value}
                aria-valuenow={valueUpper}
                aria-label={ariaLabelInputUpper}
                ref={thumbRefUpper}
                onFocus={() =>
                  setState({ activeHandle: HandlePosition.UPPER })
                }>
                {!isRtl ? (
                  <>
                    <UpperHandle aria-label={ariaLabelInputUpper} />
                    <UpperHandleFocus aria-label={ariaLabelInputUpper} />
                  </>
                ) : (
                  <>
                    <LowerHandle aria-label={ariaLabelInput} />
                    <LowerHandleFocus aria-label={ariaLabelInput} />
                  </>
                )}
              </div>
            </ThumbWrapper>
          ) : null}
          <div className={`${prefix}--slider__track`} />
          <div
            className={`${prefix}--slider__filled-track`}
            ref={filledTrackRef}
          />
        </div>
        <Text className={`${prefix}--slider__range-label`}>
          {formatLabel(max, maxLabel)}
        </Text>

        <div className={upperInputWrapperClasses}>
          <input
            type={hideTextInput ? 'hidden' : inputType}
            id={`${id}-${twoHandles ? 'upper-' : ''}input-for-slider`}
            name={twoHandles ? nameUpper : name}
            className={upperInputClasses}
            value={twoHandles ? upperInputValue : lowerInputValue}
            aria-labelledby={
              !ariaLabelInput && !twoHandles ? labelId : undefined
            }
            aria-label={
              twoHandles
                ? ariaLabelInputUpper
                : ariaLabelInput
                  ? ariaLabelInput
                  : undefined
            }
            disabled={disabled}
            required={required}
            min={min}
            max={max}
            step={step}
            onChange={onChangeInput}
            onBlur={onBlurInput}
            onKeyDown={onInputKeyDown}
            onKeyUp={onInputKeyUp}
            data-invalid={
              (
                twoHandles
                  ? normalizedUpperProps.invalid
                  : normalizedProps.invalid
              )
                ? true
                : null
            }
            data-handle-position={twoHandles ? HandlePosition.UPPER : null}
            aria-invalid={
              (
                twoHandles
                  ? normalizedUpperProps.invalid
                  : normalizedProps.invalid
              )
                ? true
                : undefined
            }
            readOnly={isReadOnly}
          />
          {(twoHandles
            ? normalizedUpperProps.invalid
            : normalizedProps.invalid) && (
            <WarningFilled className={`${prefix}--slider__invalid-icon`} />
          )}

          {showWarningUpper && (
            <WarningAltFilled
              className={`${prefix}--slider__invalid-icon ${prefix}--slider__invalid-icon--warning`}
            />
          )}
        </div>
      </div>
      {(normalizedProps.invalid || normalizedUpperProps.invalid) && (
        <Text
          as="div"
          className={classNames(
            `${prefix}--slider__validation-msg`,
            `${prefix}--slider__validation-msg--invalid`,
            `${prefix}--form-requirement`
          )}>
          {invalidText}
        </Text>
      )}
      {(normalizedProps.warn || normalizedUpperProps.warn) && (
        <Text
          as="div"
          className={classNames(
            `${prefix}--slider__validation-msg`,
            `${prefix}--form-requirement`
          )}>
          {warnText}
        </Text>
      )}
      {correctedValue && (
        <Text
          as="div"
          role="alert"
          className={classNames(
            `${prefix}--slider__status-msg`,
            `${prefix}--form-requirement`
          )}>
          {t(translationIds['carbon.slider.auto-correct-announcement'], {
            correctedValue,
          })}
        </Text>
      )}
    </div>
  );
});

Slider.displayName = 'Slider';

Slider.propTypes = {
  /**
   * The `ariaLabel` for the `<input>`.
   */
  ariaLabelInput: PropTypes.string,

  /**
   * The child nodes.
   */
  children: PropTypes.node,

  /**
   * The CSS class name for the slider.
   */
  className: PropTypes.string,

  /**
   * `true` to disable this slider.
   */
  disabled: PropTypes.bool,

  /**
   * The callback to format the label associated with the minimum/maximum value.
   */
  formatLabel: PropTypes.func,

  /**
   * `true` to hide the number input box.
   */
  hideTextInput: PropTypes.bool,

  /**
   * The ID of the `<input>`.
   */
  id: PropTypes.string,

  /**
   * The `type` attribute of the `<input>`.
   */
  inputType: PropTypes.string,

  /**
   * `Specify whether the Slider is currently invalid
   */
  invalid: PropTypes.bool,

  /**
   * Provide the text that is displayed when the Slider is in an invalid state
   */
  invalidText: PropTypes.node,

  /**
   * The label for the slider.
   */
  labelText: PropTypes.node,

  /**
   * Specify whether you want the underlying label to be visually hidden
   */
  hideLabel: PropTypes.bool,

  /**
   * `true` to use the light version.
   */
  light: deprecate(
    PropTypes.bool,
    'The `light` prop for `Slider` is no longer needed and has ' +
      'been deprecated in v11 in favor of the new `Layer` component. It will be moved in the next major release.'
  ),

  /**
   * The maximum value.
   */
  max: PropTypes.number.isRequired,

  /**
   * The label associated with the maximum value.
   */
  maxLabel: PropTypes.string,

  /**
   * The minimum value.
   */
  min: PropTypes.number.isRequired,

  /**
   * The label associated with the minimum value.
   */
  minLabel: PropTypes.string,

  /**
   * The `name` attribute of the `<input>`.
   */
  name: PropTypes.string,

  /**
   * Provide an optional function to be called when the input element
   * loses focus
   */
  onBlur: PropTypes.func,

  /**
   * The callback to get notified of change in value.
   */
  onChange: PropTypes.func,

  /**
   * Provide an optional function to be called when a key is pressed in the number input.
   */
  onInputKeyUp: PropTypes.func,

  /**
   * The callback to get notified of value on handle release.
   */
  onRelease: PropTypes.func,

  /**
   * Whether the slider should be read-only
   */
  readOnly: PropTypes.bool,

  /**
   * `true` to specify if the control is required.
   */
  required: PropTypes.bool,

  /**
   * A value determining how much the value should increase/decrease by moving the thumb by mouse. If a value other than 1 is provided and the input is *not* hidden, the new step requirement should be added to a visible label. Values outside the `step` increment will be considered invalid.
   */
  step: PropTypes.number,

  /**
   * A value determining how much the value should increase/decrease by Shift+arrow keys,
   * which will be `(max - min) / stepMultiplier`.
   */
  stepMultiplier: PropTypes.number,

  /**
   * Supply a method to translate internal strings with your i18n tool of
   * choice. Translation keys are available on the `translationIds` field for
   * this component.
   */
  translateWithId: PropTypes.func,

  /**
   * The `ariaLabel` for the upper bound `<input>` when there are two handles.
   */
  unstable_ariaLabelInputUpper: PropTypes.string,

  /**
   * The `name` attribute of the upper bound `<input>` when there are two handles.
   */
  unstable_nameUpper: PropTypes.string,

  /**
   * The upper bound when there are two handles.
   */
  unstable_valueUpper: PropTypes.number,

  /**
   * The value of the slider. When there are two handles, value is the lower
   * bound.
   */
  value: PropTypes.number.isRequired,

  /**
   * Specify whether the Slider is in a warning state.
   */
  warn: PropTypes.bool,

  /**
   * Provide the text displayed when the Slider is in a warning state.
   */
  warnText: PropTypes.node,
};

export default Slider;
