/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { resolveDuration } from './tokens';

type Options = {
  option: string;
  selected?: string;
  root?: HTMLElement;
};
type Box = { left: number; top: number; right: number; bottom: number };

const minimum = parseFloat(resolveDuration('fast-01'));
const maximum = parseFloat(resolveDuration('slow-02'));

export function selectionDuration(distance: number, limit = maximum) {
  return Math.min(
    limit,
    Math.round(minimum + Math.sqrt(Math.abs(distance) * minimum))
  );
}

function enabled(option: HTMLElement) {
  return !option.matches('[disabled], [aria-disabled="true"]');
}

/** Bind a single highlight without inserting nodes into the focus or item order. */
export function trackSelection(
  surface: HTMLElement,
  { option, selected, root = surface }: Options
) {
  const style = getComputedStyle(surface);
  if (!style.getPropertyValue('--cds-selection-limit')) return;
  const controller = new AbortController();
  const { signal } = controller;
  const list = () =>
    Array.from(root.querySelectorAll<HTMLElement>(option)).filter(enabled);
  const value = (key: string, v: string) =>
    surface.style.setProperty('--cds-select-' + key, v);
  const measure = (
    rect: DOMRect,
    base = surface.getBoundingClientRect()
  ): Box => {
    const x = rect.left - base.left - surface.clientLeft + surface.scrollLeft;
    const y = rect.top - base.top - surface.clientTop + surface.scrollTop;
    return {
      left: x,
      top: y,
      right: surface.clientWidth - x - rect.width,
      bottom: surface.clientHeight - y - rect.height,
    };
  };
  let last: Box | undefined;
  let current: HTMLElement | undefined;
  let pointer = false;
  const draw = (box: Box, jump = false) => {
    if (
      last &&
      last.left === box.left &&
      last.top === box.top &&
      last.right === box.right &&
      last.bottom === box.bottom
    )
      return;
    const reduced =
      !jump && style.getPropertyValue('--cds-selection-travel').trim() === '0';
    const start = last && !jump ? getComputedStyle(surface, '::after') : null;
    const axis = selected ? 'left' : 'top';
    const position = parseFloat(start?.[axis] ?? '');
    const delta =
      box[axis] - (Number.isFinite(position) ? position : (last?.[axis] ?? 0));
    const duration = jump
      ? 0
      : selectionDuration(
          delta,
          parseFloat(style.getPropertyValue('--cds-selection-limit'))
        );
    const edges = (b: Box) =>
      [b.top, b.right, b.bottom, b.left].map((n) => n + 'px').join(' ');
    value('from', edges(last ?? box));
    value('to', edges(box));
    value('time', jump || reduced || !last ? '0ms' : duration + 'ms');
    value('fade', reduced && last ? duration / 2 + 'ms' : '0ms');
    surface.toggleAttribute(
      'data-carbon-fade',
      reduced &&
        !!last &&
        style.getPropertyValue('--cds-motion-fade').trim() !== '0'
    );
    surface.dataset.carbonSelection = delta < 0 ? 'backward' : 'forward';
    surface.toggleAttribute(
      'data-carbon-crossfade',
      reduced && !!last && !surface.hasAttribute('data-carbon-crossfade')
    );
    last = box;
  };
  const resize = new ResizeObserver(() => sync(true));
  function sync(jump = false) {
    if (selected) current = list().find((el) => el.matches(selected));
    if (current && root.contains(current) && current.offsetWidth)
      draw(measure(current.getBoundingClientRect()), jump);
    else {
      last = undefined;
      delete surface.dataset.carbonSelection;
    }
  }
  function target(event: Event) {
    return event
      .composedPath()
      .find(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && el.matches(option) && root.contains(el)
      );
  }
  if (selected) {
    const observer = new MutationObserver(() => {
      watch();
      sync();
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        'selected',
        'aria-selected',
        'disabled',
        'aria-disabled',
      ],
    });
    signal.addEventListener('abort', () => observer.disconnect());
    function watch() {
      resize.disconnect();
      resize.observe(surface);
      list().forEach((el) => resize.observe(el));
    }
    watch();
    sync(true);
    let press:
      | {
          x: number;
          id: number;
          start: HTMLElement;
          active: HTMLElement;
          drag: boolean;
          reduced: boolean;
          items: { el: HTMLElement; rect: DOMRect; box: Box }[];
          bounds: DOMRect;
        }
      | undefined;
    surface.addEventListener(
      'pointerdown',
      (event) => {
        const start = target(event);
        if (
          !start ||
          !current ||
          !enabled(start) ||
          event.button !== 0 ||
          !event.isPrimary
        )
          return;
        const bounds = surface.getBoundingClientRect();
        const items = list().map((el) => {
          const rect = el.getBoundingClientRect();
          return { el, rect, box: measure(rect, bounds) };
        });
        if (!items.length) return;
        press = {
          x: event.clientX,
          id: event.pointerId,
          start,
          active: current,
          drag: false,
          reduced:
            style.getPropertyValue('--cds-selection-travel').trim() === '0',
          bounds,
          items,
        };
        const pressed = items.find((item) => item.el === start);
        if (pressed && start !== current) draw(pressed.box);
      },
      { signal }
    );
    surface.addEventListener(
      'pointermove',
      (event) => {
        if (
          !press ||
          press.id !== event.pointerId ||
          (press.drag && event.buttons === 0)
        )
          return;
        if (
          !press.drag &&
          Math.abs(event.clientX - press.x) < 4 &&
          event.clientY >= press.bounds.top &&
          event.clientY <= press.bounds.bottom
        )
          return;
        const { bounds, items, active, start } = press;
        if (!press.drag) surface.setPointerCapture(event.pointerId);
        press.drag = true;
        const hit = items.find(
          ({ rect }) =>
            event.clientX >= rect.left && event.clientX <= rect.right
        );
        const origin = items.find((i) => i.el === active);
        if (!origin) return;
        if (event.clientY < bounds.top || event.clientY > bounds.bottom)
          return draw(origin.box);
        if (start !== active || press.reduced)
          return draw(hit?.box ?? origin.box);
        const offset = event.clientX - press.x;
        const min = bounds.left - origin.rect.left,
          max = bounds.right - origin.rect.right;
        const shift = Math.max(min, Math.min(max, offset));
        const squash = Math.min(
          origin.rect.width / 8,
          Math.abs(offset - shift) / 4
        );
        draw(
          {
            ...origin.box,
            left: origin.box.left + shift + (offset > max ? squash : 0),
            right: origin.box.right - shift + (offset < min ? squash : 0),
          },
          true
        );
      },
      { signal }
    );
    surface.addEventListener(
      'pointerup',
      (event) => {
        if (!press || press.id !== event.pointerId) return;
        const { items, bounds, start, active, drag } = press;
        press = undefined;
        if (
          drag &&
          event.clientY >= bounds.top &&
          event.clientY <= bounds.bottom
        ) {
          const distance = (r: DOMRect) =>
            Math.abs(event.clientX - r.left - r.width / 2);
          const next =
            start === active
              ? items.reduce((a, b) =>
                  distance(a.rect) < distance(b.rect) ? a : b
                )
              : items.find(
                  ({ rect }) =>
                    event.clientX >= rect.left && event.clientX <= rect.right
                );
          if (
            next &&
            next.el !== active &&
            enabled(next.el) &&
            root.contains(next.el)
          ) {
            next.el.focus({ preventScroll: true });
            next.el.click();
          }
        }
        requestAnimationFrame(() => {
          if (!signal.aborted && !press) sync();
        });
      },
      { signal }
    );
    surface.addEventListener(
      'pointercancel',
      () => {
        press = undefined;
        sync();
      },
      { signal }
    );
  } else {
    resize.observe(surface);
    const enter = (event: Event) => {
      const item = target(event);
      if (!item || !enabled(item) || item === current) return;
      current = item;
      sync(
        pointer &&
          style.getPropertyValue('--cds-selection-travel').trim() !== '0'
      );
    };
    surface.addEventListener(
      'keydown',
      () => {
        pointer = false;
      },
      { signal, capture: true }
    );
    surface.addEventListener(
      'pointerover',
      (e) => {
        pointer = true;
        enter(e);
      },
      { signal }
    );
    surface.addEventListener('focusin', enter, { signal });
    const focused = root.querySelector<HTMLElement>(':focus');
    if (focused?.matches(option) && enabled(focused)) {
      current = focused;
      sync();
    }
  }
  return () => {
    controller.abort();
    resize.disconnect();
    delete surface.dataset.carbonSelection;
    surface.removeAttribute('data-carbon-fade');
    surface.removeAttribute('data-carbon-crossfade');
    for (const prop of ['from', 'to', 'time', 'fade'])
      surface.style.removeProperty('--cds-select-' + prop);
  };
}
