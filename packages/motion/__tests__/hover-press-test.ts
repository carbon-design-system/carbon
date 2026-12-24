/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  attachHoverPress,
  HOVER_PRESS_ATTRS as ATTR,
  HOVER_PRESS_VARS as VAR,
} from '../src/pointer/hover-press';

// jsdom has no PointerEvent, so build one from a MouseEvent
function pointer(
  type: string,
  init: MouseEventInit & { pointerType?: string; pointerId?: number } = {}
) {
  const { pointerType = 'mouse', pointerId = 1, ...rest } = init;
  const event = new MouseEvent(type, { bubbles: true, ...rest });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  Object.defineProperty(event, 'pointerId', { value: pointerId });
  return event;
}

function key(type: string, init: KeyboardEventInit = {}) {
  return new KeyboardEvent(type, { bubbles: true, ...init });
}

function mockMedia(matching: string[]) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: matching.some((m) => query.includes(m)),
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('attachHoverPress', () => {
  let el: HTMLButtonElement;
  let rect: jest.SpyInstance;
  let raf: jest.SpyInstance;
  let frames: FrameRequestCallback[];

  const runFrame = () => {
    const queued = frames;
    frames = [];
    queued.forEach((cb) => cb(0));
  };

  // The pointer arrives from somewhere else, as it does in a browser, so the
  // surface does not come to rest under a pointer that never moved.
  const arrive = (target: Element, x: number, y: number) => {
    document.body.dispatchEvent(
      pointer('pointermove', { clientX: 1, clientY: 1 })
    );
    target.dispatchEvent(pointer('pointerover', { clientX: x, clientY: y }));
  };

  const mockSize = (target: HTMLElement, w: number, h: number) => {
    Object.defineProperty(target, 'offsetWidth', {
      configurable: true,
      value: w,
    });
    Object.defineProperty(target, 'offsetHeight', {
      configurable: true,
      value: h,
    });
  };

  beforeEach(() => {
    document.body.innerHTML = '';
    el = document.createElement('button');
    document.body.append(el);
    rect = jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 200,
      height: 40,
      right: 300,
      bottom: 90,
    } as DOMRect);
    mockSize(el, 200, 40);
    frames = [];
    raf = jest
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => frames.push(cb));
    mockMedia(['any-hover']);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('hover', () => {
    it('marks the element and positions the cursor on enter', () => {
      attachHoverPress(el);
      arrive(el, 150, 80);

      expect(el).toHaveAttribute(ATTR.hover);
      expect(el.style.getPropertyValue(VAR.hoverX)).toBe('25%');
      expect(el.style.getPropertyValue(VAR.hoverY)).toBe('75%');
    });

    it('sizes the glow from the element', () => {
      attachHoverPress(el);
      arrive(el, 150, 80);

      // 1.8 x the longest side at rest, easing to 1.6 x at 560px
      const glow = parseFloat(el.style.getPropertyValue(VAR.glow));
      expect(glow).toBeCloseTo(200 * (1.8 + (1.6 - 1.8) * (200 / 560)), 5);
    });

    it('follows the cursor, one write per frame', () => {
      attachHoverPress(el);
      arrive(el, 100, 50);

      el.dispatchEvent(pointer('pointermove', { clientX: 150, clientY: 60 }));
      el.dispatchEvent(pointer('pointermove', { clientX: 200, clientY: 70 }));
      el.dispatchEvent(pointer('pointermove', { clientX: 300, clientY: 90 }));

      expect(raf).toHaveBeenCalledTimes(1);
      // nothing written until the frame
      expect(el.style.getPropertyValue(VAR.hoverX)).toBe('0%');

      runFrame();
      // the last position of the frame wins
      expect(el.style.getPropertyValue(VAR.hoverX)).toBe('100%');
      expect(el.style.getPropertyValue(VAR.hoverY)).toBe('100%');
    });

    it('does not measure the page on a move', () => {
      attachHoverPress(el);
      arrive(el, 150, 60);
      rect.mockClear();

      for (let i = 0; i < 20; i++) {
        el.dispatchEvent(
          pointer('pointermove', { clientX: 150 + i, clientY: 60 })
        );
        runFrame();
      }
      expect(rect).not.toHaveBeenCalled();
    });

    it('measures again after a scroll', () => {
      attachHoverPress(el);
      arrive(el, 150, 60);
      rect.mockClear();

      window.dispatchEvent(new Event('scroll'));
      el.dispatchEvent(pointer('pointermove', { clientX: 150, clientY: 60 }));
      runFrame();

      expect(rect).toHaveBeenCalledTimes(1);
    });

    it('clears on leave and drops a frame still waiting', () => {
      attachHoverPress(el);
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointermove', { clientX: 200, clientY: 70 }));
      const cancel = jest.spyOn(window, 'cancelAnimationFrame');
      el.dispatchEvent(pointer('pointerleave'));

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(cancel).toHaveBeenCalled();
    });

    it('waits for the pointer to move when the surface arrives under it', () => {
      attachHoverPress(el);
      // the pointer has not moved since it was last seen
      document.body.dispatchEvent(
        pointer('pointermove', { clientX: 150, clientY: 60 })
      );
      el.dispatchEvent(pointer('pointerover', { clientX: 150, clientY: 60 }));
      expect(el).not.toHaveAttribute(ATTR.hover);

      el.dispatchEvent(pointer('pointermove', { clientX: 152, clientY: 60 }));
      expect(el).toHaveAttribute(ATTR.hover);
    });

    it('never hovers on touch', () => {
      attachHoverPress(el);
      el.dispatchEvent(
        pointer('pointerover', {
          clientX: 150,
          clientY: 60,
          pointerType: 'touch',
        })
      );
      el.dispatchEvent(
        pointer('pointermove', {
          clientX: 150,
          clientY: 60,
          pointerType: 'touch',
        })
      );

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(raf).not.toHaveBeenCalled();
    });

    it('never hovers on a device that cannot hover', () => {
      mockMedia([]);
      attachHoverPress(el);
      arrive(el, 150, 60);

      expect(el).not.toHaveAttribute(ATTR.hover);
    });
  });

  describe('press', () => {
    beforeEach(() => {
      el.animate = jest.fn(() => ({
        cancel: jest.fn(),
      })) as unknown as typeof el.animate;
    });

    it('holds the press and records where it started', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 200, clientY: 70 }));

      expect(el.getAttribute(ATTR.press)).toBe('');
      expect(el.style.getPropertyValue(VAR.pressX)).toBe('50%');
      expect(el.style.getPropertyValue(VAR.pressY)).toBe('50%');
    });

    it('tracks hover but not a press when press is false', () => {
      attachHoverPress(el, { press: false });
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));

      expect(el).toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
      expect(el.style.getPropertyValue(VAR.pressX)).toBe('');
    });

    it('presses on touch', () => {
      attachHoverPress(el);
      el.dispatchEvent(
        pointer('pointerdown', {
          clientX: 150,
          clientY: 60,
          pointerType: 'touch',
        })
      );

      expect(el).toHaveAttribute(ATTR.press);
    });

    it('ignores a secondary button', () => {
      attachHoverPress(el);
      el.dispatchEvent(
        pointer('pointerdown', { clientX: 150, clientY: 60, button: 2 })
      );

      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('releases from where the pointer came up, not where it went down', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 120, clientY: 60 }));
      el.dispatchEvent(pointer('pointerup', { clientX: 250, clientY: 80 }));

      expect(el).not.toHaveAttribute(ATTR.press);
      expect(el.style.getPropertyValue(VAR.pressX)).toBe('75%');
      expect(el.style.getPropertyValue(VAR.pressY)).toBe('75%');
    });

    it('opens a circle sized to the surface when it is released', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 200, clientY: 70 }));
      el.dispatchEvent(pointer('pointerup', { clientX: 200, clientY: 70 }));

      const animate = el.animate as jest.Mock;
      const grow = animate.mock.calls.find(([frames]) =>
        Object.keys(frames[0]).includes('--cds-motion-release-r')
      );
      expect(grow).toBeDefined();
      // further than the corner it reaches for, with its soft edge on top
      const [keyframes, timing] = grow;
      expect(
        parseFloat(keyframes[1]['--cds-motion-release-r'])
      ).toBeGreaterThan(Math.hypot(100, 20));
      // 200px: a little over the 200ms floor of a small surface
      expect(timing.duration).toBeGreaterThan(200);
      expect(timing.duration).toBeLessThan(400);
      // the hover returns over fast-01
      const back = animate.mock.calls.find(([frames]) =>
        Object.keys(frames[0]).includes('--cds-motion-rehover')
      );
      expect(back[1].duration).toBe(80);
    });

    it('takes longer to release a larger surface', () => {
      mockSize(el, 800, 40);
      rect.mockReturnValue({
        left: 0,
        top: 0,
        width: 800,
        height: 40,
        right: 800,
        bottom: 40,
      } as DOMRect);
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 10, clientY: 10 }));
      el.dispatchEvent(pointer('pointerup', { clientX: 10, clientY: 10 }));

      const grow = (el.animate as jest.Mock).mock.calls.find(([frames]) =>
        Object.keys(frames[0]).includes('--cds-motion-release-r')
      );
      expect(grow[1].duration).toBeGreaterThan(400);
    });

    it('presses from the key and releases on key up', () => {
      attachHoverPress(el);
      el.dispatchEvent(key('keydown', { key: 'Enter' }));

      expect(el).toHaveAttribute(ATTR.press);
      expect(el.style.getPropertyValue(VAR.pressX)).toBe('50%');
      expect(el.style.getPropertyValue(VAR.pressY)).toBe('50%');

      el.dispatchEvent(key('keyup', { key: 'Enter' }));
      expect(el).not.toHaveAttribute(ATTR.press);
      expect(el.animate).toHaveBeenCalled();
    });

    it('presses from Space, not from other keys or a repeat', () => {
      attachHoverPress(el);
      el.dispatchEvent(key('keydown', { key: 'a' }));
      expect(el).not.toHaveAttribute(ATTR.press);

      el.dispatchEvent(key('keydown', { key: ' ' }));
      expect(el).toHaveAttribute(ATTR.press);
    });

    it('lets go of a key press when the element loses focus', () => {
      attachHoverPress(el);
      el.dispatchEvent(key('keydown', { key: 'Enter' }));
      el.dispatchEvent(new FocusEvent('focusout'));

      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('drops the press without a release when it is cancelled', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      document.dispatchEvent(pointer('pointercancel'));

      expect(el).not.toHaveAttribute(ATTR.press);
      expect(el.animate).not.toHaveBeenCalled();
    });

    it('drops a press dragged away, and takes it up again on return', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      document.body.dispatchEvent(
        pointer('pointerover', { clientX: 400, clientY: 300 })
      );
      el.dispatchEvent(
        pointer('pointerleave', {
          clientX: 400,
          clientY: 300,
          relatedTarget: document.body,
        })
      );
      expect(el).not.toHaveAttribute(ATTR.press);

      el.dispatchEvent(
        pointer('pointerover', { clientX: 150, clientY: 60, buttons: 1 })
      );
      expect(el).toHaveAttribute(ATTR.press);
    });

    it('keeps a press that slips just off the surface', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 299, clientY: 60 }));
      // 2px off the right edge, over nothing else
      el.dispatchEvent(
        pointer('pointerleave', {
          clientX: 302,
          clientY: 60,
          relatedTarget: document.body,
        })
      );

      expect(el).toHaveAttribute(ATTR.press);
    });

    it('drops a press that is released off the surface after slipping', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 299, clientY: 60 }));
      el.dispatchEvent(
        pointer('pointerleave', {
          clientX: 302,
          clientY: 60,
          relatedTarget: document.body,
        })
      );
      document.body.dispatchEvent(
        pointer('pointerup', { clientX: 302, clientY: 60 })
      );

      expect(el).not.toHaveAttribute(ATTR.press);
      expect(el.animate).not.toHaveBeenCalled();
    });

    it('drops a press that slips onto another control', () => {
      const other = document.createElement('button');
      document.body.append(other);
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 299, clientY: 60 }));
      el.dispatchEvent(
        pointer('pointerleave', {
          clientX: 302,
          clientY: 60,
          relatedTarget: other,
        })
      );

      expect(el).not.toHaveAttribute(ATTR.press);
    });
  });

  describe('disabled', () => {
    it('attaches nothing when disabled', () => {
      const detach = attachHoverPress(el, { disabled: true });
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
      expect(() => detach()).not.toThrow();
    });

    it('skips an element that becomes disabled after attaching', () => {
      attachHoverPress(el);
      el.disabled = true;
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('skips aria-disabled', () => {
      attachHoverPress(el);
      el.setAttribute('aria-disabled', 'true');
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));

      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('does not press from a key when disabled', () => {
      attachHoverPress(el);
      el.setAttribute('aria-disabled', 'true');
      el.dispatchEvent(key('keydown', { key: 'Enter' }));

      expect(el).not.toHaveAttribute(ATTR.press);
    });
  });

  describe('reduced motion', () => {
    beforeEach(() => {
      mockMedia(['any-hover', 'prefers-reduced-motion']);
      el.animate = jest.fn(() => ({
        cancel: jest.fn(),
      })) as unknown as typeof el.animate;
    });

    it('still follows the pointer', () => {
      attachHoverPress(el);
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointermove', { clientX: 250, clientY: 60 }));
      runFrame();

      expect(el).toHaveAttribute(ATTR.hover);
      expect(el.style.getPropertyValue(VAR.hoverX)).toBe('75%');
    });

    it('releases at the 1ms floor', () => {
      attachHoverPress(el);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      el.dispatchEvent(pointer('pointerup', { clientX: 150, clientY: 60 }));

      const durations = (el.animate as jest.Mock).mock.calls.map(
        ([, timing]) => timing.duration
      );
      expect(durations).toHaveLength(3);
      durations.forEach((d) => expect(d).toBe(1));
    });
  });

  describe('nested controls', () => {
    let inner: HTMLButtonElement;

    beforeEach(() => {
      el = document.createElement('div');
      inner = document.createElement('button');
      el.append(inner);
      document.body.append(el);
      jest.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        right: 100,
        bottom: 100,
      } as DOMRect);
    });

    it('shows nothing on the container while over a nested control', () => {
      attachHoverPress(el);
      arrive(inner, 10, 10);
      inner.dispatchEvent(pointer('pointerdown', { clientX: 10, clientY: 10 }));

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('drops the hover when the pointer moves onto a nested control', () => {
      attachHoverPress(el);
      arrive(el, 90, 90);
      expect(el).toHaveAttribute(ATTR.hover);

      inner.dispatchEvent(pointer('pointermove', { clientX: 10, clientY: 10 }));
      expect(el).not.toHaveAttribute(ATTR.hover);
    });

    it('still shows on the container itself', () => {
      attachHoverPress(el);
      arrive(el, 90, 90);
      expect(el).toHaveAttribute(ATTR.hover);
    });

    it('finds a nested control inside a shadow root', () => {
      const host = document.createElement('div');
      const root = host.attachShadow({ mode: 'open' });
      const control = document.createElement('button');
      root.append(control);
      el.append(host);
      attachHoverPress(el);

      document.body.dispatchEvent(
        pointer('pointermove', { clientX: 1, clientY: 1 })
      );
      control.dispatchEvent(
        new MouseEvent('pointerover', {
          bubbles: true,
          composed: true,
          clientX: 10,
          clientY: 10,
        })
      );
      expect(el).not.toHaveAttribute(ATTR.hover);
    });

    it('accepts its own selector for nested controls', () => {
      const span = document.createElement('span');
      span.className = 'own';
      el.append(span);
      attachHoverPress(el, { nested: '.own' });

      arrive(span, 10, 10);
      expect(el).not.toHaveAttribute(ATTR.hover);
      // `button` is no longer treated as nested
      arrive(inner, 10, 10);
      expect(el).toHaveAttribute(ATTR.hover);
    });
  });

  describe('cleanup', () => {
    it('removes every listener, attribute and variable', () => {
      el.animate = jest.fn(() => ({
        cancel: jest.fn(),
      })) as unknown as typeof el.animate;
      const detach = attachHoverPress(el);
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      detach();

      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
      Object.values(VAR).forEach((name) =>
        expect(el.style.getPropertyValue(name)).toBe('')
      );

      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      expect(el).not.toHaveAttribute(ATTR.hover);
      expect(el).not.toHaveAttribute(ATTR.press);
    });

    it('removes the window and document listeners it added', () => {
      const addWindow = jest.spyOn(window, 'addEventListener');
      const removeWindow = jest.spyOn(window, 'removeEventListener');
      const addDoc = jest.spyOn(document, 'addEventListener');
      const removeDoc = jest.spyOn(document, 'removeEventListener');
      const detach = attachHoverPress(el);
      arrive(el, 150, 60);
      el.dispatchEvent(pointer('pointerdown', { clientX: 150, clientY: 60 }));
      const added = [
        ...addWindow.mock.calls.map(([type]) => `w:${type}`),
        ...addDoc.mock.calls.map(([type]) => `d:${type}`),
      ].sort();
      detach();

      const removed = [
        ...removeWindow.mock.calls.map(([type]) => `w:${type}`),
        ...removeDoc.mock.calls.map(([type]) => `d:${type}`),
      ].sort();
      added.forEach((entry) => expect(removed).toContain(entry));
    });

    it('is safe to call twice', () => {
      const detach = attachHoverPress(el);
      detach();
      expect(() => detach()).not.toThrow();
    });
  });
});
