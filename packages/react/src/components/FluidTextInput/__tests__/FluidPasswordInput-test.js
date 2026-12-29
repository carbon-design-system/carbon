/**
 * Copyright IBM Corp. 2024
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { render } from '@testing-library/react';
import FluidPasswordInput from '../FluidPasswordInput';

describe('FluidPasswordInput', () => {
  it('should render with fluid classes', async () => {
    const { container } = render(
      <FluidPasswordInput id="input-1" labelText="PasswordInput label" />
    );
    expect(container.firstChild).toHaveClass(`cds--text-input--fluid`);
  });
});
