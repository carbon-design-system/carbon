/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ReactiveController, ReactiveElement } from 'lit';
import { attachHoverPress } from '@carbon/motion';

/**
 * Attaches Hover & Press (`attachHoverPress`, `@carbon/motion`) to the part of
 * a component that is painted, and cleans up when the component is removed.
 *
 * This is the whole web components side. The behavior is in `@carbon/motion`
 * and the look is in Sass (`motion.hover-press`), so it is the same in both
 * frameworks.
 *
 * The painted part is inside the shadow root, and a re-render can replace it
 * (a `cds-button` with `href` swaps its `<button>` for an `<a>`), so the
 * controller looks the part up after every update and re-attaches only when
 * it has changed.
 *
 * ```ts
 * class CDSButton extends LitElement {
 *   private _hoverPress = new HoverPressController(this, {
 *     surface: (host) => host.shadowRoot?.querySelector('#button'),
 *     disabled: (host) => host.disabled,
 *   });
 * }
 * ```
 */
export class HoverPressController<Host extends ReactiveElement>
  implements ReactiveController
{
  private host: Host;
  private options: {
    surface: (host: Host) => HTMLElement | null | undefined;
    disabled?: (host: Host) => boolean;
    nested?: string;
    press?: boolean;
  };
  private attached: HTMLElement | null = null;
  private attachedDisabled = false;
  private detach?: () => void;

  constructor(host: Host, options: HoverPressController<Host>['options']) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }

  hostUpdated() {
    this.sync();
  }

  hostDisconnected() {
    this.release();
  }

  private sync() {
    const { surface, disabled, nested, press } = this.options;
    const el = surface(this.host) ?? null;
    const off = Boolean(disabled?.(this.host));

    if (el === this.attached && off === this.attachedDisabled) {
      return;
    }

    this.release();
    this.attached = el;
    this.attachedDisabled = off;
    if (el && !off) {
      this.detach = attachHoverPress(el, { nested, press });
    }
  }

  private release() {
    this.detach?.();
    this.detach = undefined;
    this.attached = null;
    this.attachedDisabled = false;
  }
}
