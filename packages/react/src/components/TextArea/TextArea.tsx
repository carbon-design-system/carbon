/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import PropTypes from 'prop-types';
import React, {
  cloneElement,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import classNames from 'classnames';
import { deprecate } from '../../prop-types/deprecate';
import { WarningFilled, WarningAltFilled } from '@carbon/icons-react';
import { usePrefix } from '../../internal/usePrefix';
import { FormContext } from '../FluidForm';
import { getAnnouncement } from '../../internal/getAnnouncement';
import useIsomorphicEffect from '../../internal/useIsomorphicEffect';
import { useMergedRefs } from '../../internal/useMergedRefs';
import { useId } from '../../internal/useId';
import { hasHelperText } from '../../internal/hasHelperText';
import { noopFn } from '../../internal/noopFn';
import { Text } from '../Text';
import { AILabel } from '../AILabel';
import { isComponentElement } from '../../internal';
import { useNoInteractiveChildrenForLabel } from '../FeatureFlags/useNoInteractiveChildrenForLabel';
import type { TFunc, TranslateWithId } from '../../types/common';

const translationIds = {
  'carbon.text-area.counter.characters.remaining':
    'carbon.text-area.counter.characters.remaining',
  'carbon.text-area.counter.words.remaining':
    'carbon.text-area.counter.words.remaining',
  'carbon.text-area.counter.characters.max-reached':
    'carbon.text-area.counter.characters.max-reached',
  'carbon.text-area.counter.words.max-reached':
    'carbon.text-area.counter.words.max-reached',
  'carbon.text-area.counter.characters.limit':
    'carbon.text-area.counter.characters.limit',
  'carbon.text-area.counter.words.limit':
    'carbon.text-area.counter.words.limit',
} as const;

type TranslationKey = keyof typeof translationIds;

type TranslationArgs = { count: number; maxCount: number };

const defaultTranslateWithId: TFunc<TranslationKey, TranslationArgs> = (
  messageId,
  args
) => {
  const count = args?.count ?? 0;
  const maxCount = args?.maxCount ?? 0;

  switch (messageId) {
    case translationIds['carbon.text-area.counter.characters.remaining']:
      return `${count} ${count === 1 ? 'character' : 'characters'} left.`;
    case translationIds['carbon.text-area.counter.words.remaining']:
      return `${count} ${count === 1 ? 'word' : 'words'} left.`;
    case translationIds['carbon.text-area.counter.characters.max-reached']:
      return 'Maximum characters reached.';
    case translationIds['carbon.text-area.counter.words.max-reached']:
      return 'Maximum words reached.';
    case translationIds['carbon.text-area.counter.characters.limit']:
      return `Character limit ${maxCount}`;
    case translationIds['carbon.text-area.counter.words.limit']:
      return `Word limit ${maxCount}`;
  }
};

export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    TranslateWithId<TranslationKey, TranslationArgs> {
  /**
   * Provide a custom className that is applied to the wrapper node
   */
  className?: string;

  /**
   * Specify the `cols` attribute for the underlying `<textarea>` node
   */
  cols?: number;

  /**
   * **Experimental**: Provide a `decorator` component to be rendered inside the `TextArea` component
   */
  decorator?: ReactNode;

  /**
   * Optionally provide the default value of the `<textarea>`
   */
  defaultValue?: string | number;

  /**
   * Specify whether the control is disabled
   */
  disabled?: boolean;

  /**
   * Specify whether to display the counter
   */
  enableCounter?: boolean;

  /**
   * Provide text that is used alongside the control label for additional help
   */
  helperText?: ReactNode;

  /**
   * Specify whether you want the underlying label to be visually hidden
   */
  hideLabel?: boolean;

  /**
   * Provide a unique identifier for the control
   */
  id?: string;

  /**
   * Specify whether the control is currently invalid
   */
  invalid?: boolean;

  /**
   * Provide the text that is displayed when the control is in an invalid state
   */
  invalidText?: ReactNode;

  /**
   * Provide the text that will be read by a screen reader when visiting this
   * control
   */
  labelText: ReactNode;

  /**
   * @deprecated
   * `true` to use the light version. For use on $ui-01 backgrounds only.
   * Don't use this to make tile background color same as container background color.
   */
  light?: boolean;

  /**
   * Max entity count allowed for the textarea. This is needed in order for enableCounter to display
   */
  maxCount?: number;

  /**
   * Optionally provide an `onChange` handler that is called whenever `<textarea>`
   * is updated
   */
  onChange?: (evt: React.ChangeEvent<HTMLTextAreaElement>) => void;

  /**
   * Optionally provide an `onClick` handler that is called whenever the
   * `<textarea>` is clicked
   */
  onClick?: (evt: React.MouseEvent<HTMLTextAreaElement>) => void;

  /**
   * Optionally provide an `onKeyDown` handler that is called whenever `<textarea>`
   * is keyed
   */
  onKeyDown?: (evt: React.KeyboardEvent<HTMLTextAreaElement>) => void;

  /**
   * Specify the placeholder attribute for the `<textarea>`
   */
  placeholder?: string;

  /**
   * Whether the textarea should be read-only
   */
  readOnly?: boolean;

  /**
   * Specify the rows attribute for the `<textarea>`
   */
  rows?: number;

  /**
   * @deprecated please use `decorator` instead.
   * **Experimental**: Provide a `Slug` component to be rendered inside the `TextArea` component
   */
  slug?: ReactNode;

  /**
   * Provide the current value of the `<textarea>`
   */
  value?: string | number;

  /**
   * Specify whether the control is currently in warning state
   */
  warn?: boolean;

  /**
   * Provide the text that is displayed when the control is in warning state
   */
  warnText?: ReactNode;

  /**
   * Specify the method used for calculating the counter number
   */
  counterMode?: 'character' | 'word';
}

const getTextCount = (
  value: NonNullable<TextAreaProps['value']>,
  counterMode: TextAreaProps['counterMode']
): number => {
  const strValue = value.toString();
  return counterMode === 'character'
    ? strValue.length
    : strValue.match(/\p{L}+/gu)?.length || 0;
};

const frFn = forwardRef<HTMLTextAreaElement, TextAreaProps>;

const TextArea = frFn((props, forwardRef) => {
  const {
    className,
    decorator,
    disabled = false,
    id,
    labelText,
    hideLabel,
    onChange = noopFn,
    onClick = noopFn,
    onKeyDown = noopFn,
    invalid = false,
    invalidText = '',
    helperText,
    light,
    placeholder = '',
    enableCounter = false,
    maxCount,
    counterMode = 'character',
    warn = false,
    warnText = '',
    rows = 4,
    slug,
    translateWithId: t = defaultTranslateWithId,
    readOnly,
    ...other
  } = props;
  const prefix = usePrefix();
  const { isFluid } = useContext(FormContext);
  const { defaultValue, value } = other;
  const showValidation = !readOnly && !disabled;
  const normalizedInvalid = showValidation && invalid;
  const normalizedWarn = showValidation && !normalizedInvalid && warn;

  const textAreaInstanceId = useId();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);
  const helperTextRef = useRef<HTMLDivElement>(null);
  const errorTextRef = useRef<HTMLDivElement>(null);
  const warnTextRef = useRef<HTMLDivElement>(null);

  const ref = useMergedRefs([forwardRef, textareaRef]);

  const isControlled = value != null;
  const [uncontrolledTextCount, setUncontrolledTextCount] = useState(() =>
    getTextCount(defaultValue ?? '', counterMode)
  );
  // Keep controlled counts derived so rapid input doesn't queue extra state updates.
  const textCount = isControlled
    ? getTextCount(value, counterMode)
    : uncontrolledTextCount;

  const setTextCount = (count: number) => {
    if (!isControlled) {
      setUncontrolledTextCount(count);
    }
  };

  useEffect(() => {
    if (!isControlled) {
      setUncontrolledTextCount(
        getTextCount(
          defaultValue || textareaRef.current?.value || '',
          counterMode
        )
      );
    }
  }, [isControlled, defaultValue, counterMode]);

  useIsomorphicEffect(() => {
    if (other.cols && textareaRef.current) {
      textareaRef.current.style.width = '';
      textareaRef.current.style.resize = 'none';
    } else if (textareaRef.current) {
      textareaRef.current.style.width = `100%`;
    }

    if (!wrapperRef.current) return;
    const applyWidth = (width: number) => {
      [helperTextRef, errorTextRef, warnTextRef].forEach((r) => {
        if (r.current) {
          r.current.style.maxWidth = `${width}px`;
          r.current.style.overflowWrap = 'break-word';
        }
      });
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      applyWidth(entry.contentRect.width);
    });
    resizeObserver.observe(wrapperRef.current);

    return () => resizeObserver && resizeObserver.disconnect();
  }, [other.cols, normalizedInvalid, normalizedWarn]);

  const textareaProps: {
    id: TextAreaProps['id'];
    onKeyDown: TextAreaProps['onKeyDown'];
    onChange: TextAreaProps['onChange'];
    onClick: TextAreaProps['onClick'];
    maxLength?: number;
    onPaste?: React.ClipboardEventHandler<HTMLTextAreaElement>;
  } = {
    id,
    onKeyDown: (evt) => {
      if (!disabled && enableCounter && counterMode === 'word') {
        const key = evt.which;

        if (
          (maxCount && textCount >= maxCount && key === 32) ||
          (maxCount && textCount >= maxCount && key === 13)
        ) {
          evt.preventDefault();
        }
      }

      if (!disabled && onKeyDown) {
        onKeyDown(evt);
      }
    },
    onPaste: (evt) => {
      if (!disabled) {
        if (
          counterMode === 'word' &&
          enableCounter &&
          typeof maxCount !== 'undefined' &&
          textareaRef.current !== null
        ) {
          const existingWords: string[] =
            textareaRef.current.value.match(/\p{L}+/gu) || [];
          const pastedWords: string[] =
            evt.clipboardData.getData('Text').match(/\p{L}+/gu) || [];

          const totalWords = existingWords.length + pastedWords.length;

          if (totalWords > maxCount) {
            evt.preventDefault();

            // The consumer owns the value of a controlled field.
            if (isControlled) {
              return;
            }

            const allowedWords = existingWords
              .concat(pastedWords)
              .slice(0, maxCount);

            setTimeout(() => {
              setTextCount(maxCount);
            }, 0);

            textareaRef.current.value = allowedWords.join(' ');
          }
        }
      }
    },
    onChange: (evt) => {
      if (!disabled) {
        if (counterMode == 'character') {
          evt?.persist?.();
          // Read the final DOM value after the change handler has run.
          setTimeout(() => {
            setTextCount(evt.target?.value?.length);
          }, 0);
        } else if (counterMode == 'word') {
          if (!evt.target.value) {
            setTimeout(() => {
              setTextCount(0);
            }, 0);
          } else if (
            enableCounter &&
            typeof maxCount !== 'undefined' &&
            textareaRef.current !== null
          ) {
            const matchedWords = evt.target?.value?.match(/\p{L}+/gu);
            if (matchedWords && matchedWords.length <= maxCount) {
              textareaRef.current.removeAttribute('maxLength');

              setTimeout(() => {
                setTextCount(matchedWords.length);
              }, 0);
            } else if (matchedWords && matchedWords.length > maxCount) {
              setTimeout(() => {
                setTextCount(matchedWords.length);
              }, 0);
            }
          }
        }
        if (onChange) {
          onChange(evt);
        }
      }
    },
    onClick: (evt) => {
      if (!disabled && onClick) {
        onClick(evt);
      }
    },
  };

  const formItemClasses = classNames(`${prefix}--form-item`, className);

  const textAreaWrapperClasses = classNames(`${prefix}--text-area__wrapper`, {
    [`${prefix}--text-area__wrapper--cols`]: other.cols,
    [`${prefix}--text-area__wrapper--readonly`]: readOnly && !disabled,
    [`${prefix}--text-area__wrapper--warn`]: normalizedWarn,
    [`${prefix}--text-area__wrapper--slug`]: slug,
    [`${prefix}--text-area__wrapper--decorator`]: decorator,
  });

  const labelClasses = classNames(`${prefix}--label`, {
    [`${prefix}--visually-hidden`]: hideLabel && !isFluid,
    [`${prefix}--label--disabled`]: disabled,
  });

  const textareaClasses = classNames(`${prefix}--text-area`, {
    [`${prefix}--text-area--light`]: light,
    [`${prefix}--text-area--invalid`]: normalizedInvalid,
    [`${prefix}--text-area--warn`]: normalizedWarn,
  });

  const counterClasses = classNames(`${prefix}--label`, {
    [`${prefix}--label--disabled`]: disabled,
    [`${prefix}--text-area__label-counter`]: true,
  });

  const helperTextClasses = classNames(`${prefix}--form__helper-text`, {
    [`${prefix}--form__helper-text--disabled`]: disabled,
  });

  const label = typeof labelText !== 'undefined' && labelText !== null && (
    <Text as="label" htmlFor={id} className={labelClasses} ref={labelRef}>
      {labelText}
    </Text>
  );

  useNoInteractiveChildrenForLabel(
    labelRef,
    'The TextArea component `labelText` prop must have no interactive content'
  );

  const counter =
    enableCounter &&
    maxCount &&
    (counterMode === 'character' || counterMode === 'word') ? (
      <Text
        as="div"
        className={counterClasses}
        aria-hidden="true">{`${textCount}/${maxCount}`}</Text>
    ) : null;

  const counterDescriptionId =
    enableCounter && maxCount ? `${id}-counter-desc` : undefined;

  const hasHelper = hasHelperText(helperText);
  const helperId = !hasHelper
    ? undefined
    : `text-area-helper-text-${textAreaInstanceId}`;

  const helper = hasHelper && (
    <Text
      as="div"
      id={helperId}
      className={helperTextClasses}
      ref={helperTextRef}>
      {helperText}
    </Text>
  );

  const errorId = id + '-error-msg';

  const error = normalizedInvalid ? (
    <Text
      as="div"
      role="alert"
      className={`${prefix}--form-requirement`}
      id={errorId}
      ref={errorTextRef}>
      {invalidText}
      {isFluid && (
        <WarningFilled className={`${prefix}--text-area__invalid-icon`} />
      )}
    </Text>
  ) : null;

  const warnId = id + '-warn-msg';

  const warning = normalizedWarn ? (
    <Text
      as="div"
      role="alert"
      className={`${prefix}--form-requirement`}
      id={warnId}
      ref={warnTextRef}>
      {warnText}
      {isFluid && (
        <WarningAltFilled
          className={`${prefix}--text-area__invalid-icon ${prefix}--text-area__invalid-icon--warning`}
        />
      )}
    </Text>
  ) : null;

  let ariaDescribedBy;
  let ariaErrorMessage;
  if (normalizedInvalid) {
    ariaErrorMessage = errorId;
  } else if (normalizedWarn && !isFluid) {
    ariaDescribedBy = warnId;
  } else {
    const ids: string[] = [];
    if (!isFluid && hasHelper && helperId) ids.push(helperId);
    if (counterDescriptionId) ids.push(counterDescriptionId);
    ariaDescribedBy = ids.length > 0 ? ids.join(' ') : undefined;
  }

  if (enableCounter) {
    // handle different counter mode
    if (counterMode == 'character') {
      textareaProps.maxLength = maxCount;
    }
  }

  const announcerRef = useRef<HTMLSpanElement>(null);
  const [prevAnnouncement, setPrevAnnouncement] = useState('');
  const ariaAnnouncement = getAnnouncement(
    textCount,
    maxCount,
    counterMode === 'word'
      ? {
          remaining: 'carbon.text-area.counter.words.remaining',
          maxReached: 'carbon.text-area.counter.words.max-reached',
        }
      : {
          remaining: 'carbon.text-area.counter.characters.remaining',
          maxReached: 'carbon.text-area.counter.characters.max-reached',
        },
    t
  );
  useEffect(() => {
    if (ariaAnnouncement && ariaAnnouncement !== prevAnnouncement) {
      const announcer = announcerRef.current as HTMLSpanElement | null;
      if (announcer) {
        // Clear the content first
        announcer.textContent = '';

        // Set the new content after a small delay
        const timeoutId = setTimeout(
          () => {
            if (announcer) {
              announcer.textContent = ariaAnnouncement;
              setPrevAnnouncement(ariaAnnouncement);
            }
          },
          counterMode === 'word' ? 2000 : 1000
        );

        //clear the timeout
        return () => {
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
        };
      }
    }
  }, [ariaAnnouncement, prevAnnouncement, counterMode]);

  const input = (
    <textarea
      {...other}
      {...textareaProps}
      placeholder={placeholder}
      aria-readonly={readOnly && !disabled ? true : undefined}
      className={textareaClasses}
      aria-invalid={normalizedInvalid}
      aria-describedby={ariaDescribedBy}
      aria-errormessage={ariaErrorMessage}
      disabled={disabled}
      rows={rows}
      readOnly={readOnly && !disabled}
      ref={ref}
    />
  );

  // AILabel is always size `mini`
  const candidate = slug ?? decorator;
  const candidateIsAILabel = isComponentElement(candidate, AILabel);
  const normalizedDecorator = candidateIsAILabel
    ? cloneElement(candidate, { size: 'mini' })
    : candidate;

  return (
    <div className={formItemClasses}>
      <div className={`${prefix}--text-area__label-wrapper`}>
        {label}
        {counter}
      </div>
      {enableCounter && maxCount && (
        <span
          id={counterDescriptionId}
          className={`${prefix}--visually-hidden`}>
          {counterMode === 'word'
            ? t('carbon.text-area.counter.words.limit', {
                count: maxCount,
                maxCount,
              })
            : t('carbon.text-area.counter.characters.limit', {
                count: maxCount,
                maxCount,
              })}
        </span>
      )}
      <div
        ref={wrapperRef}
        className={textAreaWrapperClasses}
        data-invalid={normalizedInvalid || null}>
        {normalizedInvalid && !isFluid && (
          <WarningFilled className={`${prefix}--text-area__invalid-icon`} />
        )}
        {normalizedWarn && !isFluid && (
          <WarningAltFilled
            className={`${prefix}--text-area__invalid-icon ${prefix}--text-area__invalid-icon--warning`}
          />
        )}
        {input}
        {slug ? (
          normalizedDecorator
        ) : decorator ? (
          <div className={`${prefix}--text-area__inner-wrapper--decorator`}>
            {normalizedDecorator}
          </div>
        ) : (
          ''
        )}
        <span
          className={`${prefix}--text-area__counter-alert`}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          ref={announcerRef}>
          {ariaAnnouncement}
        </span>
        {isFluid && <hr className={`${prefix}--text-area__divider`} />}
        {isFluid && normalizedInvalid ? error : null}
        {isFluid && normalizedWarn ? warning : null}
      </div>
      {!normalizedInvalid && !normalizedWarn && !isFluid ? helper : null}
      {normalizedInvalid && !isFluid ? error : null}
      {normalizedWarn && !isFluid ? warning : null}
    </div>
  );
});

TextArea.displayName = 'TextArea';
TextArea.propTypes = {
  /**
   * Provide a custom className that is applied to the wrapper node
   */
  className: PropTypes.string,

  /**
   * Specify the `cols` attribute for the underlying `<textarea>` node
   */
  cols: PropTypes.number,

  /**
   * Specify the method used for calculating the counter number
   */
  counterMode: PropTypes.oneOf(['character', 'word']),

  /**
   * **Experimental**: Provide a `decorator` component to be rendered inside the `TextArea` component
   */
  decorator: PropTypes.node,

  /**
   * Optionally provide the default value of the `<textarea>`
   */
  defaultValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  /**
   * Specify whether the control is disabled
   */
  disabled: PropTypes.bool,

  /**
   * Specify whether to display the counter
   */
  enableCounter: PropTypes.bool,

  /**
   * Provide text that is used alongside the control label for additional help
   */
  helperText: PropTypes.node,

  /**
   * Specify whether you want the underlying label to be visually hidden
   */
  hideLabel: PropTypes.bool,

  /**
   * Provide a unique identifier for the control
   */
  id: PropTypes.string,

  /**
   * Specify whether the control is currently invalid
   */
  invalid: PropTypes.bool,

  /**
   * Provide the text that is displayed when the control is in an invalid state
   */
  invalidText: PropTypes.node,

  /**
   * Provide the text that will be read by a screen reader when visiting this
   * control
   */
  labelText: PropTypes.node.isRequired,

  /**
   * `true` to use the light version. For use on $ui-01 backgrounds only.
   * Don't use this to make tile background color same as container background color.
   */
  light: deprecate(
    PropTypes.bool,
    'The `light` prop for `TextArea` has ' +
      'been deprecated in favor of the new `Layer` component. It will be removed in the next major release.'
  ),

  /**
   * Max entity count allowed for the textarea. This is needed in order for enableCounter to display
   */
  maxCount: PropTypes.number,

  /**
   * Optionally provide an `onChange` handler that is called whenever `<textarea>`
   * is updated
   */
  onChange: PropTypes.func,

  /**
   * Optionally provide an `onClick` handler that is called whenever the
   * `<textarea>` is clicked
   */
  onClick: PropTypes.func,

  /**
   * Optionally provide an `onKeyDown` handler that is called whenever `<textarea>`
   * is keyed
   */
  onKeyDown: PropTypes.func,

  /**
   * Specify the placeholder attribute for the `<textarea>`
   */
  placeholder: PropTypes.string,

  /**
   * Whether the textarea should be read-only
   */
  readOnly: PropTypes.bool,

  /**
   * Specify the rows attribute for the `<textarea>`
   */
  rows: PropTypes.number,

  /**
   * **Experimental**: Provide a `Slug` component to be rendered inside the `TextArea` component
   */
  slug: deprecate(
    PropTypes.node,
    'The `slug` prop for `TextArea` has ' +
      'been deprecated in favor of the new `decorator` prop. It will be removed in the next major release.'
  ),

  /**
   * Translates component strings using your i18n tool.
   */
  translateWithId: PropTypes.func,

  /**
   * Provide the current value of the `<textarea>`
   */
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  /**
   * Specify whether the control is currently in warning state
   */
  warn: PropTypes.bool,

  /**
   * Provide the text that is displayed when the control is in warning state
   */
  warnText: PropTypes.node,
};

export default TextArea;
