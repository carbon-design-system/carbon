/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { describeSurface, type MotionSurfaceInput } from '@carbon/motion';
import { PresenceHoldContext } from '../usePresenceContext';
import { useMergedRefs } from '../useMergedRefs';
import { warning } from '../warning';
import { useMotionSurface } from './useMotionSurface';

// Motion owns these handler types (not React)
type SafeDivProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
>;

export interface MotionSurfaceProps extends SafeDivProps {
  /**
   * A named surface from `@carbon/motion`, or an inline definition of the same
   * shape for a custom surface
   */
  surface: MotionSurfaceInput;
  surfaceId?: string;
  open?: boolean;
  onExitComplete?: () => void;
  children?: ReactNode;
}

/**
 * Animates its children according to a named @carbon/motion surface
 *
 * Reveal surfaces enter/exit between surface keyframes. Shared-element
 * surfaces morph from the `MotionSurfaceOrigin` with the same `surfaceId`.
 * When a shared-element surface also defines enter/exit keyframes, those
 * are applied as `animate`/`exit` on top of the layout morph.
 *
 * Keep the same DOM when the motion level changes. At reduced and none,
 * skip animation props and unmount immediately on close.
 */
export const MotionSurface = forwardRef<HTMLDivElement, MotionSurfaceProps>(
  function MotionSurface(
    { surface, surfaceId, open = true, onExitComplete, children, ...rest },
    ref
  ) {
    const [element, setElement] = useState<HTMLDivElement | null>(null);
    const mergedRef = useMergedRefs([ref, setElement]);
    const resolved = useMotionSurface(surface, element);
    const { enabled } = resolved;
    // enclosing Carbon presence (ModalPresence etc.), if any
    const presence = useContext(PresenceHoldContext);
    const releaseHoldRef = useRef<(() => void) | null>(null);

    warning(
      !(resolved.kind === 'shared-element' && !surfaceId),
      `MotionSurface: the ${describeSurface(surface)} is a shared-element ` +
        'morph and needs a `surfaceId` that matches a `MotionSurfaceOrigin`.'
    );

    // Carbon presence only watches CSS animations, so it can't see Motion's
    // rAF-driven exit - hold it open until the exit finishes. With motion
    // disabled we unmount AnimatePresence on close, so report completion here.
    const wasOpen = useRef(open);
    useEffect(() => {
      const wasOpenBefore = wasOpen.current;
      wasOpen.current = open;

      if (!enabled) {
        releaseHoldRef.current?.();
        releaseHoldRef.current = null;
        if (wasOpenBefore && !open) {
          onExitComplete?.();
        }
        return;
      }

      if (!open && wasOpenBefore && presence) {
        releaseHoldRef.current ??= presence.holdExit();
      } else if (open) {
        // reopened before the exit finished
        releaseHoldRef.current?.();
        releaseHoldRef.current = null;
      }
    }, [enabled, onExitComplete, open, presence]);

    // release an outstanding hold if this surface unmounts mid-exit
    useEffect(
      () => () => {
        releaseHoldRef.current?.();
      },
      []
    );

    const handleExitComplete = useCallback(() => {
      releaseHoldRef.current?.();
      releaseHoldRef.current = null;
      onExitComplete?.();
    }, [onExitComplete]);

    if (!enabled) {
      // Preserve focus and child state when the preference changes while open.
      return open ? (
        <AnimatePresence initial={false}>
          <motion.div ref={mergedRef} {...rest}>
            {children}
          </motion.div>
        </AnimatePresence>
      ) : null;
    }

    if (resolved.kind === 'shared-element') {
      return (
        <AnimatePresence initial={false} onExitComplete={handleExitComplete}>
          {open && (
            <motion.div
              ref={mergedRef}
              layoutId={surfaceId}
              transition={resolved.enterTransition}
              animate={resolved.animate}
              exit={resolved.exit}
              {...rest}>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      );
    }

    return (
      <AnimatePresence initial={false} onExitComplete={handleExitComplete}>
        {open && (
          <motion.div
            ref={mergedRef}
            initial={resolved.initial}
            animate={resolved.animate}
            exit={resolved.exit}
            {...rest}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);

export interface MotionSurfaceOriginProps extends SafeDivProps {
  surface: MotionSurfaceInput;
  surfaceId: string;
  children?: ReactNode;
}

// mark element as shared-element surface morph (from/to)
// stays mounted then hides when its paird target is the lead
export const MotionSurfaceOrigin = forwardRef<
  HTMLDivElement,
  MotionSurfaceOriginProps
>(function MotionSurfaceOrigin({ surface, surfaceId, children, ...rest }, ref) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs([ref, setElement]);
  const resolved = useMotionSurface(surface, element);

  warning(
    resolved.kind === 'shared-element',
    `MotionSurfaceOrigin: the ${describeSurface(surface)} is a reveal and ` +
      'has no origin. Use MotionSurface directly instead.'
  );

  const enabled = resolved.enabled && resolved.kind === 'shared-element';
  // reverse morph when target exits - use surface exit transition
  // wrap the children in a motion.div with layout to ensure the children are animated without distortion
  return (
    <motion.div
      ref={mergedRef}
      layoutId={enabled ? surfaceId : undefined}
      transition={enabled ? resolved.exitTransition : undefined}
      {...rest}>
      <motion.div layout={enabled}>{children}</motion.div>
    </motion.div>
  );
});
