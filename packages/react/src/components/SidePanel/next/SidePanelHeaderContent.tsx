/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  forwardRef,
  useContext,
  useState,
  cloneElement,
  type ReactNode,
} from 'react';
import cx from 'classnames';
import { Close } from '@carbon/icons-react';
import { AILabel } from '../../AILabel';
import { IconButton } from '../../IconButton';
import { Heading } from '../../Heading';
import { TruncatedText } from '../../TruncatedText';
import { usePrefix } from '../../../internal/usePrefix';
import { isComponentElement } from '../../../internal/utils';
import { SidePanelContext } from './context';
import type { SidePanelHeaderContentProps } from './SidePanel.types';

// Only plain text can be read out. A node, such as a title with an icon,
// needs an explicit `announcement`.
const getText = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : undefined;

const SidePanelHeaderContent = forwardRef<
  HTMLDivElement,
  SidePanelHeaderContentProps
>(
  (
    {
      announcement,
      children,
      className,
      description,
      headerActions,
      label,
      title,
      titleEnd,
      titleMedia,
      titleStart,
    },
    ref
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--side-panel__next`;
    const {
      titleId,
      decorator,
      hideCloseButton,
      closeIconDescription,
      onRequestClose,
    } = useContext(SidePanelContext);

    // An `AILabel` decorator is always size `xs`.
    const normalizedDecorator = isComponentElement(decorator, AILabel)
      ? cloneElement(decorator, { size: 'xs' })
      : decorator;

    // The text to announce is `announcement`, or else `label: title`. It is
    // only announced when it changes, not when the panel opens: the dialog
    // name already covers that. The change is detected while rendering, so the
    // live region, which is always in the DOM, is updated in the same commit.
    const text =
      announcement ??
      [getText(label), getText(title)].filter(Boolean).join(': ');
    const [announced, setAnnounced] = useState({ source: text, message: '' });
    if (announced.source !== text) {
      setAnnounced({ source: text, message: text });
    }

    return (
      <div
        ref={ref}
        className={cx(`${blockClass}__header-content`, className, {
          [`${blockClass}__header-content--with-actions`]: !!headerActions,
          [`${blockClass}__header-content--with-media`]: !!titleMedia,
        })}>
        <span
          className={cx(
            `${blockClass}__live-region`,
            `${prefix}--visually-hidden`
          )}
          aria-live="polite"
          aria-atomic="true">
          {announced.message}
        </span>
        <div className={`${blockClass}__header-content-top`}>
          <div className={`${blockClass}__header-text-container`}>
            {titleMedia && (
              <div className={`${blockClass}__title-media`}>{titleMedia}</div>
            )}
            {label && (
              <div className={`${blockClass}__header-label`}>{label}</div>
            )}
            <div className={`${blockClass}__title-row`}>
              {title && (
                <Heading className={`${blockClass}__header-title`} id={titleId}>
                  {titleStart && (
                    <span className={`${blockClass}__title-start`}>
                      {titleStart}
                    </span>
                  )}
                  {typeof title === 'string' ? (
                    <TruncatedText
                      id={`${titleId}-truncated`}
                      className={`${blockClass}__title`}
                      align="bottom"
                      autoAlign
                      value={title}
                      lines={2}
                    />
                  ) : (
                    <span className={`${blockClass}__title`}>{title}</span>
                  )}
                  {titleEnd && (
                    <span className={`${blockClass}__title-end`}>
                      {titleEnd}
                    </span>
                  )}
                </Heading>
              )}
            </div>
          </div>
          {(headerActions || normalizedDecorator || !hideCloseButton) && (
            <div className={`${blockClass}__header-actions-container`}>
              {headerActions}
              {normalizedDecorator}
              {!hideCloseButton && (
                <IconButton
                  className={`${blockClass}__close-button`}
                  kind="ghost"
                  label={closeIconDescription || 'Close'}
                  align="left"
                  size="md"
                  onClick={onRequestClose}>
                  <Close aria-hidden="true" />
                </IconButton>
              )}
            </div>
          )}
        </div>
        {description && (
          <div className={`${blockClass}__header-description`}>
            {description}
          </div>
        )}
        {children}
      </div>
    );
  }
);
SidePanelHeaderContent.displayName = 'SidePanelHeaderContent';

export default SidePanelHeaderContent;
