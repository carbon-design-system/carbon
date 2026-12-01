/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { forwardRef, type ElementType, type Ref } from 'react';
import {
  OverflowMenu as OverflowMenuV12,
  type OverflowMenuProps as OverflowMenuV12Props,
} from './next';

/**
 * Props from the previous `OverflowMenu` that are still accepted so existing
 * usages keep rendering. `iconDescription`, `ariaLabel`, `direction`, and
 * `flipped` are mapped onto `label` and `menuAlignment`. The rest have no
 * `Menu`-based equivalent and are ignored.
 */
interface OverflowMenuLegacyProps {
  ariaLabel?: string;
  direction?: 'top' | 'bottom' | 'left' | 'right';
  flipped?: boolean;
  focusTrap?: boolean;
  iconClass?: string;
  iconDescription?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- legacy prop, ignored
  innerRef?: Ref<any>;
  light?: boolean;
  menuOffset?: unknown;
  menuOffsetFlip?: unknown;
  menuOptionsClass?: string;
  onClose?: () => void;
  onOpen?: () => void;
  open?: boolean;
  renderIcon?: ElementType;
  selectorPrimaryFocus?: string;
}

type OverflowMenuProps = OverflowMenuV12Props & OverflowMenuLegacyProps;

const OverflowMenu = forwardRef<HTMLDivElement, OverflowMenuProps>(
  (props, ref) => {
    const {
      // `label` names the trigger's accessible name, covering what was
      // previously split between `iconDescription` and `aria-label`.
      iconDescription,
      ariaLabel,
      label,
      // `direction` and `flipped` are folded into `menuAlignment`.
      direction,
      flipped,
      menuAlignment,
      // The `Menu`-based implementation owns its own positioning, open state,
      // and menu markup, so these have no equivalent. They have to be pulled
      // out rather than forwarded, because the component spreads what it
      // doesn't recognize onto its container element.
      focusTrap,
      iconClass,
      innerRef,
      light,
      menuOffset,
      menuOffsetFlip,
      menuOptionsClass,
      onClose,
      onOpen,
      open,
      selectorPrimaryFocus,
      ...rest
    } = props;

    const side = direction === 'top' ? 'top' : 'bottom';
    const alignment = flipped ? 'end' : 'start';

    return (
      <OverflowMenuV12
        {...rest}
        label={label ?? iconDescription ?? rest['aria-label'] ?? ariaLabel}
        menuAlignment={menuAlignment ?? (`${side}-${alignment}` as const)}
        ref={ref}
      />
    );
  }
);

OverflowMenu.displayName = 'OverflowMenu';
OverflowMenu.propTypes = OverflowMenuV12.propTypes;

export default OverflowMenu;
export { OverflowMenu, type OverflowMenuProps };
