/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { durationFast01, easings } from '../tokens';
import { localPoint, type LocalRect } from './local-point';

/**
 * Hover & Press: pointer-aware feedback for an interactive surface.
 *
 * This is the JavaScript half. It follows the pointer, knows where a press
 * started and ended, and runs the release. Colors, gradients and the hover's
 * timing live in Sass (`motion.hover-press`), so the component supplies those
 * and this function stays free of component logic.
 *
 * It is framework-free: React and Web Components only call it on mount and
 * call the function it returns on unmount.
 *
 * The feedback has three parts:
 *
 *   hover    a glow under the cursor, sized from the element, that grows in
 *            as the pointer arrives and eases out when it leaves
 *   press    the pressed color, flat across the surface for as long as the
 *            pointer, finger or Enter/Space key is down. The hover steps back
 *   release  a soft circle opens from the point of release, over the pressed
 *            color, and returns the hover. It is sized to the element's shape
 *            and takes longer on a larger one
 *
 * Written on the element:
 *
 *   --cds-motion-hover-x / -y   the cursor, as a percentage of the element
 *   --cds-motion-press-x / -y   where the last press started, then where it
 *                               ended, same units
 *   --cds-motion-glow           the hover glow's radius at full size, in px
 *   --cds-motion-soft           the soft edge of the release circle, in px
 *   data-carbon-hover           present while the cursor is over the element
 *   data-carbon-press           present while the element is held down
 *
 * The release is run with the Web Animations API on registered custom
 * properties, so Sass paints it without knowing its geometry.
 *
 * Cost of tracking: pointer movement only schedules one write per frame. The
 * element is measured on enter, on press, and after a scroll or resize, never
 * on a move, and the component is never re-rendered.
 */

export interface HoverPressOptions {
  /**
   * When `true` nothing is attached. Pass the component's own disabled state.
   * An element that is disabled when an event arrives (`:disabled`,
   * `aria-disabled="true"`) is skipped as well, so a state change needs no
   * re-attach.
   */
  disabled?: boolean;
  /**
   * Selector for descendants that own their own hover and press. An event
   * that comes from inside one of them is left to it, so a container shows
   * neither effect while the pointer is over a control inside it.
   */
  nested?: string;
  /**
   * `false` for hover only: a press is not tracked and the hover stays when
   * the surface is pressed. For a surface that grows or shrinks when it is
   * pressed, such as an expandable tile. Pair it with `$press: false` in
   * `motion.hover-press`. Default `true`.
   */
  press?: boolean;
}

/** The CSS custom properties written on the element. */
export const HOVER_PRESS_VARS = {
  hoverX: '--cds-motion-hover-x',
  hoverY: '--cds-motion-hover-y',
  pressX: '--cds-motion-press-x',
  pressY: '--cds-motion-press-y',
  glow: '--cds-motion-glow',
  soft: '--cds-motion-soft',
} as const;

/** The state attributes written on the element. */
export const HOVER_PRESS_ATTRS = {
  hover: 'data-carbon-hover',
  press: 'data-carbon-press',
} as const;

/** Controls inside a surface that handle their own pointer feedback. */
export const HOVER_PRESS_NESTED =
  'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"]';

/** What a press that slips off the surface onto counts as another control. */
const PRESSABLE = `${HOVER_PRESS_NESTED}, label, [tabindex]:not([tabindex="-1"])`;

/** The registered properties the release animates, and Sass reads. */
const ANIMATED = {
  hoverAlpha: '--cds-motion-hover-alpha',
  hoverGrow: '--cds-motion-hover-grow',
  press: '--cds-motion-press',
  rehover: '--cds-motion-rehover',
  releaseR: '--cds-motion-release-r',
} as const;

/**
 * Properties Sass transitions or the release animates. They are registered
 * here, not with `@property` in a stylesheet, because a registration made in
 * JS is document-wide and so also applies inside a shadow root, which a
 * stylesheet's `@property` does not.
 *
 * The hover pair is set on the painted part itself and does not inherit. The
 * press, the hover's return and the release radius are animated on the element
 * and inherit, so a pseudo-element part can read them. Sass resets them on
 * every surface, so a control inside another surface does not take its press.
 */
const ANIMATED_PROPERTIES: Array<{
  name: string;
  syntax: string;
  initialValue: string;
  inherits: boolean;
}> = [
  {
    name: ANIMATED.hoverAlpha,
    syntax: '<number>',
    initialValue: '0',
    inherits: false,
  },
  {
    name: ANIMATED.hoverGrow,
    syntax: '<number>',
    initialValue: '0.8',
    inherits: false,
  },
  {
    name: ANIMATED.press,
    syntax: '<number>',
    initialValue: '0',
    inherits: true,
  },
  {
    name: ANIMATED.rehover,
    syntax: '<number>',
    initialValue: '1',
    inherits: true,
  },
  {
    name: ANIMATED.releaseR,
    syntax: '<length>',
    initialValue: '0px',
    inherits: true,
  },
];

/**
 * The glow, the release circle's softness and its duration, as functions of
 * the element's size: a larger surface gets a larger glow and a slower release.
 */
const SHAPE = {
  softReach: 1.7,
  softRound: 4.8,
  softAt0: 1.4,
  softAt560: 1.4,
  glowAt0: 1.8,
  glowAt560: 1.6,
  releaseAt20: 200,
  releaseAt560: 400,
  releaseAt1200: 700,
} as const;

/** How far a press may slip off the surface and still count, in px. */
const SLOP = 4;
const FLOOR_MS = 1;
const TRACKED_POINTERS = 8;

let registered = false;

function registerAnimatedProperties() {
  if (registered) {
    return;
  }
  registered = true;
  if (
    typeof CSS === 'undefined' ||
    typeof CSS.registerProperty !== 'function'
  ) {
    return;
  }
  for (const property of ANIMATED_PROPERTIES) {
    try {
      CSS.registerProperty(property);
    } catch {
      // Already registered, for example by another copy of this module.
    }
  }
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const percent = (n: number) => `${Math.round(n * 1000) / 10}%`;
const noop = () => {};

/** The glow radius and the base soft edge, in px, for a surface this size. */
function glowOf(w: number, h: number) {
  const size = Math.max(0, w, h);
  const t = size / 560;
  return {
    glow: lerp(SHAPE.glowAt0, SHAPE.glowAt560, t) * size,
    soft: lerp(SHAPE.softAt0, SHAPE.softAt560, t) * size,
  };
}

/** How long the release circle takes to cover a surface this size, in ms. */
function releaseMs(size: number) {
  if (size <= 560) {
    return lerp(
      SHAPE.releaseAt20,
      SHAPE.releaseAt560,
      clamp((size - 20) / 540, 0, 1)
    );
  }
  return lerp(
    SHAPE.releaseAt560,
    SHAPE.releaseAt1200,
    clamp((size - 560) / 640, 0, 1)
  );
}

/**
 * The release circle's reach from a point, and its soft edge. A surface with
 * round corners is not reached at its far corner, so its edge is softer, and
 * the circle runs only as far as the shape.
 */
function releaseShape(
  w: number,
  h: number,
  radius: number,
  x: number,
  y: number
) {
  const r = Math.min(radius, w / 2, h / 2);
  let reach = 0;
  for (const cx of [r, w - r]) {
    for (const cy of [r, h - r]) {
      reach = Math.max(reach, Math.hypot(x - cx, y - cy) + r);
    }
  }
  const roundness = clamp((2 * r) / Math.max(1, w, h), 0, 1);
  const ratio =
    SHAPE.softReach + (SHAPE.softRound - SHAPE.softReach) * roundness ** 4;
  const soft = ratio * reach;
  return { soft, reach: reach + soft };
}

/**
 * The last place each pointer was seen, for knowing whether the surface came
 * to rest under a pointer that has not moved (content that scrolls or opens
 * under a still cursor). One capturing listener serves every surface.
 */
const lastSeen = new Map<number, { x: number; y: number }>();
let trackers = 0;

function onTrack(e: PointerEvent) {
  lastSeen.delete(e.pointerId);
  lastSeen.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (lastSeen.size > TRACKED_POINTERS) {
    lastSeen.delete(lastSeen.keys().next().value as number);
  }
}

function trackPointers() {
  if (trackers++ === 0) {
    document.addEventListener('pointermove', onTrack, true);
  }
  let done = false;
  return () => {
    if (done) {
      return;
    }
    done = true;
    if (--trackers === 0) {
      document.removeEventListener('pointermove', onTrack, true);
      lastSeen.clear();
    }
  };
}

const isStill = (e: PointerEvent) => {
  const seen = lastSeen.get(e.pointerId);
  return (
    !seen ||
    (Math.abs(e.clientX - seen.x) < 0.5 && Math.abs(e.clientY - seen.y) < 0.5)
  );
};

const isKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ';

/**
 * Attaches hover and press tracking to `el`.
 *
 * @returns A function that removes every listener, attribute and variable.
 *   Call it on unmount.
 */
export function attachHoverPress(
  el: HTMLElement,
  options: HoverPressOptions = {}
): () => void {
  const {
    disabled = false,
    nested = HOVER_PRESS_NESTED,
    press = true,
  } = options;
  if (disabled || typeof window === 'undefined') {
    return noop;
  }
  registerAnimatedProperties();
  const untrack = trackPointers();

  const hoverQuery = window.matchMedia?.('(any-hover: hover)');
  const reduceQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const canHover = () => hoverQuery?.matches ?? true;
  const reduced = () => reduceQuery?.matches ?? false;
  const isDisabled = () =>
    el.matches(':disabled, [aria-disabled="true"], [disabled]');

  // The element owns an event unless it came from a control inside it. The
  // composed path is walked, not `closest()`, so a control in a shadow root or
  // slotted into one is found too.
  const owns = (e: Event) => {
    for (const node of e.composedPath()) {
      if (node === el) {
        return true;
      }
      if (node instanceof Element && node.matches(nested)) {
        return false;
      }
    }
    return true;
  };

  let rect: LocalRect | null = null;
  let stale = true;
  let hovered = false;
  let frame = 0;
  let queued: { x: number; y: number } | null = null;
  let pressing = false;
  // `null` for a key press, which has no pointer
  let pressId: number | null = null;
  // A pointer press that slipped off the surface but is still near it
  let off = false;
  // A press that left the surface: it is at rest, and resumes if it returns
  let slid: { id: number } | null = null;
  let armed = false;
  let animations: Animation[] = [];
  let observer: ResizeObserver | null = null;
  let watching = false;

  const writeGlow = () => {
    const { glow } = glowOf(el.offsetWidth, el.offsetHeight);
    el.style.setProperty(HOVER_PRESS_VARS.glow, `${glow}px`);
  };

  const measure = () => {
    rect = el.getBoundingClientRect();
    stale = false;
    writeGlow();
    const { soft } = glowOf(el.offsetWidth, el.offsetHeight);
    el.style.setProperty(HOVER_PRESS_VARS.soft, `${soft}px`);
    return rect;
  };
  const markStale = () => {
    stale = true;
  };

  // The surface can change size while it is hovered or held (an expandable
  // tile), and the glow follows it.
  const watch = () => {
    const want = hovered || pressing;
    if (want === watching) {
      return;
    }
    watching = want;
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    if (want) {
      observer ??= new ResizeObserver(() => {
        stale = true;
        writeGlow();
      });
      observer.observe(el);
    } else {
      observer?.disconnect();
    }
  };

  const write = (xName: string, yName: string, x: number, y: number) => {
    const at = localPoint(rect ?? measure(), x, y);
    el.style.setProperty(xName, percent(at.x));
    el.style.setProperty(yName, percent(at.y));
  };

  // One write per frame, whatever the rate of the pointer.
  const flush = () => {
    frame = 0;
    if (!queued || !hovered) {
      return;
    }
    if (stale) {
      measure();
    }
    write(HOVER_PRESS_VARS.hoverX, HOVER_PRESS_VARS.hoverY, queued.x, queued.y);
    queued = null;
  };

  const setHovered = (on: boolean) => {
    if (on === hovered) {
      return;
    }
    hovered = on;
    if (on) {
      el.setAttribute(HOVER_PRESS_ATTRS.hover, '');
      window.addEventListener('scroll', markStale, {
        capture: true,
        passive: true,
      });
      window.addEventListener('resize', markStale, { passive: true });
    } else {
      el.removeAttribute(HOVER_PRESS_ATTRS.hover);
      window.removeEventListener('scroll', markStale, true);
      window.removeEventListener('resize', markStale);
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      queued = null;
    }
    watch();
  };

  const enter = (e: PointerEvent) => {
    measure();
    write(
      HOVER_PRESS_VARS.hoverX,
      HOVER_PRESS_VARS.hoverY,
      e.clientX,
      e.clientY
    );
    setHovered(true);
  };

  const onOver = (e: PointerEvent) => {
    // A press that slid off and came back, with the button still down, is the
    // same press again.
    if (slid && e.pointerId === slid.id && e.buttons % 2 === 1) {
      slid = null;
      if (press && owns(e) && !isDisabled()) {
        startPress(e.clientX, e.clientY, e.pointerId);
      }
    }
    if (pressing && off) {
      off = false;
      document.removeEventListener('pointermove', onOffMove, true);
    }
    // A tap is not a hover.
    if (e.pointerType === 'touch' || !canHover()) {
      return;
    }
    if (!owns(e) || isDisabled()) {
      setHovered(false);
      return;
    }
    if (hovered) {
      return;
    }
    // The surface arrived under a pointer that did not move: it waits for the
    // pointer to move before it hovers.
    if (isStill(e)) {
      return;
    }
    enter(e);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || !canHover()) {
      return;
    }
    if (!owns(e) || isDisabled()) {
      setHovered(false);
      return;
    }
    if (!hovered) {
      enter(e);
      return;
    }
    queued = { x: e.clientX, y: e.clientY };
    if (!frame) {
      frame = requestAnimationFrame(flush);
    }
  };

  const stopAnimations = () => {
    for (const a of animations) {
      a.cancel();
    }
    animations = [];
  };

  const near = (x: number, y: number) => {
    const r = el.getBoundingClientRect();
    return (
      Math.hypot(
        Math.max(r.left - x, 0, x - r.right),
        Math.max(r.top - y, 0, y - r.bottom)
      ) <= SLOP
    );
  };

  const overOther = (target: EventTarget | null) => {
    const other = (target instanceof Element ? target : null)?.closest(
      PRESSABLE
    );
    return !!other && !other.contains(el) && !el.contains(other);
  };

  const onOffMove = (e: PointerEvent) => {
    if (!off || e.pointerId !== pressId) {
      return;
    }
    if (e.composedPath().includes(el)) {
      off = false;
      document.removeEventListener('pointermove', onOffMove, true);
    } else if (!near(e.clientX, e.clientY) || overOther(e.target)) {
      slideOff();
    }
  };

  const clearOff = () => {
    off = false;
    document.removeEventListener('pointermove', onOffMove, true);
  };

  // The press ends with nothing after it: a cancel, or a press dragged away.
  const cancelPress = () => {
    clearOff();
    stopAnimations();
    pressing = false;
    pressId = null;
    el.removeAttribute(HOVER_PRESS_ATTRS.press);
    watch();
  };

  const slideOff = () => {
    const id = pressId;
    cancelPress();
    if (id !== null) {
      slid = { id };
    }
  };

  const onDocUp = (e: PointerEvent) => {
    const mine = pressing ? e.pointerId === pressId : e.pointerId === slid?.id;
    if (!mine) {
      return;
    }
    if (
      e.type === 'pointercancel' ||
      (pressing && isDisabled()) ||
      (pressing && off && !e.composedPath().includes(el))
    ) {
      // Cancelled, disabled while held, or released off the surface (if only
      // just): nothing was pressed.
      cancelPress();
    }
    clearOff();
    slid = null;
    disarm();
  };

  function arm() {
    if (armed) {
      return;
    }
    armed = true;
    document.addEventListener('pointerup', onDocUp, true);
    document.addEventListener('pointercancel', onDocUp, true);
  }

  function disarm() {
    if (!armed) {
      return;
    }
    armed = false;
    document.removeEventListener('pointerup', onDocUp, true);
    document.removeEventListener('pointercancel', onDocUp, true);
  }

  const onLeave = (e: PointerEvent) => {
    setHovered(false);
    if (!pressing || pressId === null) {
      return;
    }
    // A press that slips just off the surface onto nothing else still counts.
    if (
      e.pointerId === pressId &&
      e.relatedTarget &&
      near(e.clientX, e.clientY) &&
      !overOther(e.relatedTarget)
    ) {
      if (!off) {
        off = true;
        document.addEventListener('pointermove', onOffMove, true);
      }
      return;
    }
    slideOff();
  };

  function startPress(x: number | null, y: number | null, id: number | null) {
    stopAnimations();
    measure();
    if (x === null || y === null) {
      el.style.setProperty(HOVER_PRESS_VARS.pressX, '50%');
      el.style.setProperty(HOVER_PRESS_VARS.pressY, '50%');
    } else {
      write(HOVER_PRESS_VARS.pressX, HOVER_PRESS_VARS.pressY, x, y);
    }
    clearOff();
    slid = null;
    pressing = true;
    pressId = id;
    el.setAttribute(HOVER_PRESS_ATTRS.press, '');
    if (id !== null) {
      arm();
    }
    watch();
  }

  // The release: a soft circle opens from where the press ended, over the
  // pressed color, and returns the hover. The pressed color is held under it
  // until it has covered the surface.
  const release = (client: { x: number; y: number } | null) => {
    clearOff();
    disarm();
    pressing = false;
    pressId = null;
    stopAnimations();
    el.removeAttribute(HOVER_PRESS_ATTRS.press);

    const r = measure();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x = client
      ? (client.x - r.left) * (r.width ? w / r.width : 1)
      : w / 2;
    const y = client
      ? (client.y - r.top) * (r.height ? h / r.height : 1)
      : h / 2;
    if (client) {
      write(
        HOVER_PRESS_VARS.pressX,
        HOVER_PRESS_VARS.pressY,
        client.x,
        client.y
      );
    }

    const raw = getComputedStyle(el).borderTopLeftRadius;
    const radius = raw.endsWith('%')
      ? (parseFloat(raw) / 100) * Math.min(w, h)
      : parseFloat(raw) || 0;
    const shape = releaseShape(w, h, radius, x, y);
    el.style.setProperty(HOVER_PRESS_VARS.soft, `${shape.soft}px`);

    if (typeof el.animate === 'function') {
      const floor = reduced();
      const grow = floor ? FLOOR_MS : releaseMs(Math.max(w, h));
      const back = floor ? FLOOR_MS : parseFloat(durationFast01);
      animations = [
        el.animate(
          [
            { [ANIMATED.releaseR]: '0px' },
            { [ANIMATED.releaseR]: `${shape.reach}px` },
          ],
          { duration: grow, easing: easings.entrance.productive }
        ),
        el.animate([{ [ANIMATED.press]: 1 }, { [ANIMATED.press]: 1 }], {
          duration: grow,
        }),
        el.animate([{ [ANIMATED.rehover]: 0 }, { [ANIMATED.rehover]: 1 }], {
          duration: back,
          easing: easings.standard.productive,
        }),
      ];
    }
    watch();
  };

  const onDown = (e: PointerEvent) => {
    if (!press || e.button !== 0 || !owns(e) || isDisabled()) {
      return;
    }
    startPress(e.clientX, e.clientY, e.pointerId);
  };

  const onUp = (e: PointerEvent) => {
    if (!pressing || e.button !== 0 || e.pointerId !== pressId) {
      return;
    }
    release({ x: e.clientX, y: e.clientY });
  };

  // Enter and Space press from the center of the surface, as a click would.
  const onKeyDown = (e: KeyboardEvent) => {
    if (
      !press ||
      !isKey(e) ||
      e.repeat ||
      e.target !== el ||
      pressing ||
      isDisabled()
    ) {
      return;
    }
    startPress(null, null, null);
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (!isKey(e) || !pressing || pressId !== null || e.target !== el) {
      return;
    }
    release(null);
  };

  const onFocusOut = () => {
    if (pressing && pressId === null) {
      cancelPress();
    }
  };

  const listeners: Array<[string, EventListener, AddEventListenerOptions?]> = [
    ['pointerover', onOver as EventListener],
    ['pointermove', onMove as EventListener, { passive: true }],
    ['pointerleave', onLeave as EventListener],
    ['pointerdown', onDown as EventListener],
    ['pointerup', onUp as EventListener],
    ['keydown', onKeyDown as EventListener],
    ['keyup', onKeyUp as EventListener],
    ['focusout', onFocusOut as EventListener],
  ];
  for (const [type, fn, opts] of listeners) {
    el.addEventListener(type, fn, opts);
  }

  return () => {
    for (const [type, fn] of listeners) {
      el.removeEventListener(type, fn);
    }
    setHovered(false);
    cancelPress();
    slid = null;
    disarm();
    observer?.disconnect();
    observer = null;
    watching = false;
    untrack();
    for (const name of Object.values(HOVER_PRESS_VARS)) {
      el.style.removeProperty(name);
    }
  };
}
