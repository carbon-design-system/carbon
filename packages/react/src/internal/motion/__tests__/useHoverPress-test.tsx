/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import { render } from '@testing-library/react';
import React, { useRef } from 'react';
import { attachHoverPress } from '@carbon/motion';
import { useHoverPress } from '../useHoverPress';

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

function Surface({
  disabled,
  nested,
}: {
  disabled?: boolean;
  nested?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useHoverPress(ref, { disabled, nested });
  return <div ref={ref} data-testid="surface" />;
}

describe('useHoverPress', () => {
  it('attaches to the element on mount', () => {
    const { getByTestId } = render(<Surface />);

    expect(attach).toHaveBeenCalledTimes(1);
    expect(attach.mock.calls[0][0]).toBe(getByTestId('surface'));
    expect(attach.mock.calls[0][1]).toEqual({ nested: undefined });
  });

  it('cleans up on unmount', () => {
    const { unmount } = render(<Surface />);
    expect(detach).not.toHaveBeenCalled();

    unmount();
    expect(detach).toHaveBeenCalledTimes(1);
  });

  it('passes the nested selector through', () => {
    render(<Surface nested=".own" />);
    expect(attach).toHaveBeenCalledWith(expect.anything(), {
      nested: '.own',
    });
  });

  it('attaches nothing when disabled', () => {
    render(<Surface disabled />);
    expect(attach).not.toHaveBeenCalled();
  });

  it('detaches when it becomes disabled and attaches again when enabled', () => {
    const { rerender } = render(<Surface />);
    expect(attach).toHaveBeenCalledTimes(1);

    rerender(<Surface disabled />);
    expect(detach).toHaveBeenCalledTimes(1);

    rerender(<Surface />);
    expect(attach).toHaveBeenCalledTimes(2);
  });

  it('does not re-attach on an unrelated re-render', () => {
    const { rerender } = render(<Surface />);
    rerender(<Surface />);
    rerender(<Surface />);

    expect(attach).toHaveBeenCalledTimes(1);
    expect(detach).not.toHaveBeenCalled();
  });
});
