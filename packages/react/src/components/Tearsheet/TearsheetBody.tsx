/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React, {
  ForwardedRef,
  forwardRef,
  ReactNode,
  useContext,
  useRef,
  useState,
  useEffect,
} from 'react';
import cx from 'classnames';
import { Close } from '@carbon/icons-react';

import { TearsheetContext, type TearsheetPanelType } from './context';
import { usePrefix } from '../../internal/usePrefix';
import { keys, match } from '../../internal/keyboard';
import { useCollapsible } from '../../internal/useCollapsible';
import { IconButton } from '../IconButton';
import { Layer } from '../Layer';
import { useFeatureFlag } from '../FeatureFlags';
/**
 * ----------------
 * TearsheetBody
 * ----------------
 */

export interface TearsheetBodyProps {
  /** Optional static content for the body */
  children?: ReactNode;
  /** Optional class name applied to the body container */
  className?: string;
}

const TearsheetBody = forwardRef<HTMLDivElement, TearsheetBodyProps>(
  ({ children, className }, ref: ForwardedRef<HTMLDivElement>) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--tearsheet`;
    return (
      <div className={`${blockClass}__body ${className}`} ref={ref}>
        {children}
      </div>
    );
  }
);
TearsheetBody.displayName = 'TearsheetBody';
export interface MainContentProps {
  children: ReactNode;
  className?: string;
  /**
   * When `true`, the content takes full width with no padding.
   */
  isFlush?: boolean;
}
/**
 * ----------------
 * MainContent
 * ----------------
 */
export const MainContent = forwardRef<HTMLDivElement, MainContentProps>(
  (
    { children, className, isFlush, ...rest },
    ref: ForwardedRef<HTMLDivElement>
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--tearsheet`;
    const localRef = useRef<HTMLDivElement>(null);
    const mainContentRef = ref || localRef;
    const [container, setContainer] = useState<HTMLDivElement | null>(null);

    const { setFullyCollapsed, disableHeaderCollapse, hasOpenPanel } =
      useContext(TearsheetContext);

    // Update container state when ref is attached
    useEffect(() => {
      const element =
        typeof mainContentRef === 'function'
          ? null
          : (mainContentRef?.current ?? null);
      setContainer(element);
    }, [mainContentRef]);

    const collapseHeader = (collapse: boolean) => {
      if (container) {
        if (collapse) {
          const canScroll = container.scrollHeight > container.clientHeight; // collapse header only when there is scroll

          if (canScroll) {
            setFullyCollapsed?.(true);
          }
        } else if (container.scrollTop === 0) {
          // expand header when scroll reaches top
          setFullyCollapsed?.(false);
        }
      }
    };

    useCollapsible({
      container,
      triggerCollapse: collapseHeader,
      disableHeaderCollapse,
    });

    useEffect(() => {
      const node = container;
      if (!node) return;

      if (hasOpenPanel) {
        node.setAttribute('inert', '');
      } else {
        node.removeAttribute('inert');
      }
    }, [hasOpenPanel, container]);

    return (
      <div
        className={cx(`${blockClass}__main-content`, className, {
          [`${blockClass}__flush`]: isFlush,
        })}
        ref={mainContentRef}
        aria-hidden={hasOpenPanel || undefined}
        {...rest}>
        {children}
      </div>
    );
  }
);
MainContent.displayName = 'TearsheetMainContent';

/**
 * ----------------
 * TearsheetPanel
 * ----------------
 */
export interface TearsheetPanelProps {
  children?: ReactNode;
  className?: string;
  /** Whether the mobile slide-in panel is open */
  open?: boolean;
  /** Handler called when the close button is clicked or Escape is pressed */
  onRequestClose?(): void;
  /** Accessible description for the close icon button */
  closeIconDescription?: string;
  /** When true, the content takes full width with no padding */
  isFlush?: boolean;
  /** Ref to the trigger button that opened the panel (focus returns here on close) */
  triggerRef?: React.RefObject<HTMLElement | null>;
  /** Accessible label for the panel */
  ariaLabel?: string;
  /** Placement direction of the slide-in panel */
  placement?: 'left' | 'right';
  /** Panel type matching the Tearsheet element */
  panelType: TearsheetPanelType;
}

export const TearsheetPanel = forwardRef<HTMLElement, TearsheetPanelProps>(
  (
    {
      children,
      className,
      open = false,
      onRequestClose,
      closeIconDescription = 'Close',
      isFlush,
      triggerRef,
      ariaLabel,
      placement = 'right',
      panelType,
      ...rest
    },
    ref
  ) => {
    const prefix = usePrefix();
    const blockClass = `${prefix}--tearsheet`;
    const { isSm, setHasOpenPanel } = useContext(TearsheetContext);
    const enableV12Release = useFeatureFlag('enable-v12-release');
    const prevOpenRef = useRef(open);
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
      setHasOpenPanel?.(isSm && open, panelType);
      return () => {
        setHasOpenPanel?.(false, panelType);
      };
    }, [isSm, open, panelType, setHasOpenPanel]);

    // Focus close button after entrance animation completes without interrupting transition
    useEffect(() => {
      if (isSm && open) {
        const timer = setTimeout(() => {
          closeButtonRef.current?.focus({ preventScroll: true });
        }, 240);
        return () => clearTimeout(timer);
      }
    }, [isSm, open]);

    // Return focus to trigger button when panel closes
    useEffect(() => {
      if (prevOpenRef.current && !open && triggerRef?.current) {
        setTimeout(() => {
          triggerRef.current?.focus();
        }, 100);
      }
      prevOpenRef.current = open;
    }, [open, triggerRef]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.defaultPrevented) {
        return;
      }
      if (match(event, keys.Escape)) {
        event.stopPropagation();
        event.preventDefault();
        onRequestClose?.();
      }
    };

    const isOpen = isSm && open;

    return (
      // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
      <aside
        aria-label={ariaLabel}
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? true : undefined}
        onKeyDown={isOpen ? handleKeyDown : undefined}
        className={cx(
          `${blockClass}__${panelType}`,
          {
            [`${blockClass}__flush`]: isFlush,
            [`${blockClass}__${panelType}--panel`]: isSm,
            [`${blockClass}__${panelType}--panel-open`]: isOpen,
          },
          className
        )}
        ref={ref}
        {...rest}>
        {isSm ? (
          <Layer>
            <div className={`${blockClass}__panel-close-button`}>
              <IconButton
                ref={closeButtonRef}
                label={closeIconDescription}
                onClick={onRequestClose}
                align={placement === 'left' ? 'bottom-left' : 'bottom-right'}
                size={enableV12Release ? 'md' : 'lg'}
                kind="ghost">
                <Close size={enableV12Release ? 16 : 20} />
              </IconButton>
            </div>
            {children}
          </Layer>
        ) : (
          children
        )}
      </aside>
    );
  }
);
TearsheetPanel.displayName = 'TearsheetPanel';

/**
 * ----------------
 * SummaryContent
 * ----------------
 */
export interface SummaryContentProps {
  children?: ReactNode;
  className?: string;
  /**
   * On mobile screens the summary panel is hidden by default. Toggle this prop
   * to open/close it.
   */
  summaryPanelOpen?: boolean;
  /**
   * Handler called when the summary panel close button is activated.
   */
  onSummaryPanelClose?(): void;
  /**
   * Accessible description for the close icon button in mobile panel mode.
   * Defaults to "Close".
   */
  closeIconDescription?: string;
  /**
   * When `true`, the content takes full width with no padding.
   */
  isFlush?: boolean;
  /**
   * Optional ref to the trigger button that opened the panel. Focus returns
   * here when the panel closes.
   */
  summaryPanelTriggerRef?: React.RefObject<HTMLElement | null>;
  /**
   * Accessible label for the summary panel. Defaults to "Summary panel".
   */
  summaryPanelAriaLabel?: string;
}

export const SummaryContent = forwardRef<HTMLElement, SummaryContentProps>(
  (
    {
      summaryPanelOpen = false,
      onSummaryPanelClose,
      summaryPanelTriggerRef,
      summaryPanelAriaLabel = 'Summary panel',
      ...rest
    },
    ref
  ) => {
    return (
      <TearsheetPanel
        ref={ref}
        panelType="summary-content"
        placement="right"
        open={summaryPanelOpen}
        onRequestClose={onSummaryPanelClose}
        triggerRef={summaryPanelTriggerRef}
        ariaLabel={summaryPanelAriaLabel}
        {...rest}
      />
    );
  }
);
SummaryContent.displayName = 'TearsheetSummaryContent';

/**
 * ----------------
 * Influencer
 * ----------------
 */
export interface InfluencerProps {
  children?: ReactNode;
  className?: string;
  /**
   * In mobile screens right side details section wont be visible by default. This prop can be toggled to open/close right panel in this case.
   */
  influencerPanelOpen?: boolean;
  /**
   * Specify a handler for closing the side panel.
   * This handler closes the modal, e.g. changing `open` prop.
   */
  onInfluencerPanelClose?(): void;
  /**
   * Accessible description for the close icon button in mobile panel mode.
   * Defaults to "Close".
   */
  closeIconDescription?: string;
  /** this can be set take full width without any padding */
  isFlush?: boolean;
  /**
   * Optional ref to the trigger button that opened the panel. Focus will return here when panel closes.
   */
  influencerPanelTriggerRef?: React.RefObject<HTMLElement | null>;
  /**
   * Optional aria-label for the influencer panel. Defaults to "Influencer panel".
   */
  influencerPanelAriaLabel?: string;
}

export const Influencer = forwardRef<HTMLElement, InfluencerProps>(
  (
    {
      influencerPanelOpen = false,
      onInfluencerPanelClose,
      influencerPanelTriggerRef,
      influencerPanelAriaLabel = 'Influencer panel',
      ...rest
    },
    ref
  ) => {
    return (
      <TearsheetPanel
        ref={ref}
        panelType="influencer"
        placement="left"
        open={influencerPanelOpen}
        onRequestClose={onInfluencerPanelClose}
        triggerRef={influencerPanelTriggerRef}
        ariaLabel={influencerPanelAriaLabel}
        {...rest}
      />
    );
  }
);
Influencer.displayName = 'TearsheetInfluencer';

export default TearsheetBody;
