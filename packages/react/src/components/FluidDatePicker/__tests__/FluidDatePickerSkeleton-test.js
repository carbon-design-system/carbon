/**
 * Copyright IBM Corp. 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { render } from '@testing-library/react';

import FluidDatePickerSkeleton from '../FluidDatePicker.Skeleton';
/**
 * Copyright IBM Corp. 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React from 'react';

describe('FluidDatePickerSkeleton', () => {
  it('renders the single variant by default', () => {
    const { container } = render(<FluidDatePickerSkeleton />);
    const skeletonIcons = container.querySelectorAll('.cds--date-picker__icon');
    expect(skeletonIcons.length).toBe(1);
    expect(skeletonIcons[0]).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders the range variant when specified', () => {
    const { container } = render(
      <FluidDatePickerSkeleton datePickerType="range" />
    );
    const skeletonIcons = container.querySelectorAll('.cds--date-picker__icon');
    expect(skeletonIcons.length).toBe(2);
  });

  it('does not render the calendar icon for simple variant', () => {
    const { container } = render(
      <FluidDatePickerSkeleton datePickerType="simple" />
    );
    expect(container.querySelector('.cds--date-picker__icon')).toBeNull();
  });
});
