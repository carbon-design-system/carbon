/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import { render, screen } from '@testing-library/react';
import React, { createRef } from 'react';
import { attachHoverPress } from '@carbon/motion';
import Button from '../../Button';

jest.mock('@carbon/motion', () => ({
  attachHoverPress: jest.fn(),
}));

const attach = jest.mocked(attachHoverPress);
const detach = jest.fn();

beforeEach(() => {
  detach.mockClear();
  attach.mockReset();
  attach.mockReturnValue(detach);
});

describe('Button hover and press', () => {
  it('attaches to the button on mount and cleans up on unmount', () => {
    const { unmount } = render(<Button>Save</Button>);

    expect(attach).toHaveBeenCalledTimes(1);
    expect(attach.mock.calls[0][0]).toBe(screen.getByRole('button'));

    unmount();
    expect(detach).toHaveBeenCalledTimes(1);
  });

  it('attaches nothing to a disabled button', () => {
    render(<Button disabled>Save</Button>);
    expect(attach).not.toHaveBeenCalled();
  });

  it('still forwards its ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);

    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('attaches to a button rendered as a link', () => {
    render(<Button href="/somewhere">Go</Button>);
    expect(attach.mock.calls[0][0]).toBe(screen.getByRole('link'));
  });
});
