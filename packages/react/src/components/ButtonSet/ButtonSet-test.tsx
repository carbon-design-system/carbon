/**
 * Copyright IBM Corp. 2016, 2026
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { render, screen, act } from '@testing-library/react';
import React, { type RefCallback } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  it,
  expect,
  jest,
} from '@jest/globals';
import '@testing-library/jest-dom/jest-globals';
import ButtonSet from '../ButtonSet';
import Button from '../Button';
import { FeatureFlags } from '../FeatureFlags';

describe('ButtonSet', () => {
  it('should support rendering elements through the `children` prop', () => {
    render(
      <ButtonSet data-testid="test">
        <span data-testid="child">child</span>
      </ButtonSet>
    );
    expect(screen.getByTestId('test')).toContainElement(
      screen.getByTestId('child')
    );
  });

  it('should support a custom className on the outermost element', () => {
    const { container } = render(<ButtonSet className="test" />);
    expect(container.firstChild).toHaveClass('test');
  });

  it('should spread props onto the outermost element', () => {
    const { container } = render(<ButtonSet data-testid="test" />);
    expect(container.firstChild).toHaveAttribute('data-testid', 'test');
  });

  it('should support a `ref` that is placed on the outermost element', () => {
    const ref = jest.fn<RefCallback<HTMLDivElement>>();
    const { container } = render(<ButtonSet ref={ref} />);
    expect(ref.mock.calls).toContainEqual([container.firstChild]);
  });

  describe('stacked', () => {
    it('should set the stacked class when stacked is provided', () => {
      render(<ButtonSet data-testid="test" stacked />);
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');
    });
  });

  describe('fluid', () => {
    it('should apply fluid class when fluid prop is true', () => {
      render(<ButtonSet data-testid="test" fluid />);
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--fluid');
    });

    it('should not apply fluid class when fluid prop is false', () => {
      render(<ButtonSet data-testid="test" fluid={false} />);
      expect(screen.getByTestId('test')).not.toHaveClass('cds--btn-set--fluid');
    });

    it('should override stacked prop when fluid is true', () => {
      render(<ButtonSet data-testid="test" fluid stacked />);
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--fluid');
      // Fluid should take precedence, so stacked class may not be applied initially
    });

    it('should render fluid inner wrapper when fluid is true', () => {
      const { container } = render(
        <ButtonSet data-testid="test" fluid>
          <button>Button 1</button>
        </ButtonSet>
      );
      const fluidInner = container.querySelector('.cds--btn-set__fluid-inner');
      expect(fluidInner).toBeInTheDocument();
    });

    it('should not render fluid inner wrapper when fluid is false', () => {
      const { container } = render(
        <ButtonSet data-testid="test">
          <button>Button 1</button>
        </ButtonSet>
      );
      const fluidInner = container.querySelector('.cds--btn-set__fluid-inner');
      expect(fluidInner).not.toBeInTheDocument();
    });

    it('should sort buttons by kind in horizontal layout (ghost < tertiary < secondary < danger < primary)', () => {
      const { container } = render(
        <ButtonSet fluid>
          <Button data-testid="primary" kind="primary">
            Primary
          </Button>
          <Button data-testid="ghost" kind="ghost">
            Ghost
          </Button>
          <Button data-testid="tertiary" kind="tertiary">
            Tertiary
          </Button>
        </ButtonSet>
      );
      const buttons = container.querySelectorAll('button');
      // In horizontal layout: ghost (1) < tertiary (3) < primary (6)
      expect(buttons[0]).toHaveAttribute('data-testid', 'ghost');
      expect(buttons[1]).toHaveAttribute('data-testid', 'tertiary');
      expect(buttons[2]).toHaveAttribute('data-testid', 'primary');
    });

    it('should reverse button order when stacked in narrow container', async () => {
      // Mock ResizeObserver
      let resizeCallback: ResizeObserverCallback | undefined;
      jest.spyOn(global, 'ResizeObserver').mockImplementation((callback) => {
        resizeCallback = callback;
        return {
          observe: jest.fn(),
          disconnect: jest.fn(),
          unobserve: jest.fn(),
          takeRecords: jest.fn(() => []),
        };
      });

      // Mock getComputedStyle
      const computedStyle = document.createElement('div').style;
      jest
        .spyOn(computedStyle, 'getPropertyValue')
        .mockImplementation((prop) =>
          prop === '--flex-direction' ? 'column' : ''
        );
      jest.spyOn(window, 'getComputedStyle').mockReturnValue(computedStyle);

      const { container } = render(
        <ButtonSet fluid>
          <Button data-testid="primary" kind="primary">
            Primary
          </Button>
          <Button data-testid="ghost" kind="ghost">
            Ghost
          </Button>
          <Button data-testid="tertiary" kind="tertiary">
            Tertiary
          </Button>
        </ButtonSet>
      );

      // Trigger resize to stacked state
      await act(async () => {
        if (resizeCallback) {
          resizeCallback([], new ResizeObserver(() => {}));
        }
      });

      const buttons = container.querySelectorAll('button');
      // Reversed order when stacked
      expect(buttons[0]).toHaveAttribute('data-testid', 'primary');
      expect(buttons[1]).toHaveAttribute('data-testid', 'tertiary');
      expect(buttons[2]).toHaveAttribute('data-testid', 'ghost');
    });
  });

  describe('auto layout with `enable-v12-release`', () => {
    // jsdom has no layout, so widths are mocked. Each button reports the
    // `data-width` it renders with as its natural `offsetWidth`, and the
    // observed container reports `containerWidth` as its `clientWidth`.
    const GAP = 16;
    let containerWidth: number;
    let resizeCallback: ResizeObserverCallback | undefined;
    let disconnect: jest.Mock;

    beforeEach(() => {
      containerWidth = 300;
      resizeCallback = undefined;
      disconnect = jest.fn();

      jest.spyOn(global, 'ResizeObserver').mockImplementation((callback) => {
        resizeCallback = callback;
        return {
          observe: jest.fn(),
          disconnect,
          unobserve: jest.fn(),
          takeRecords: jest.fn(() => []),
        };
      });
      jest
        .spyOn(window, 'getComputedStyle')
        .mockImplementation(
          () => ({ columnGap: `${GAP}px` }) as CSSStyleDeclaration
        );
      jest
        .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
        .mockImplementation(function (this: HTMLElement) {
          return Number(this.getAttribute('data-width') ?? 0);
        });
      jest
        .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
        .mockImplementation(function (this: HTMLElement) {
          return this.classList.contains('cds--btn-set__fluid-inner')
            ? containerWidth
            : 0;
        });
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    const renderSet = (
      props: React.ComponentProps<typeof ButtonSet> = {},
      widths: [number, number] = [100, 100],
      flag = true
    ) => {
      const ui = (secondWidth = widths[1], firstLabel = 'Cancel') => (
        <FeatureFlags enableV12Release={flag}>
          <ButtonSet data-testid="test" fluid {...props}>
            <Button kind="secondary" data-width={widths[0]}>
              {firstLabel}
            </Button>
            <Button kind="primary" data-width={secondWidth}>
              Save
            </Button>
          </ButtonSet>
        </FeatureFlags>
      );
      const result = render(ui());
      return { ...result, ui };
    };

    const resize = async (width: number) => {
      containerWidth = width;
      await act(async () => {
        resizeCallback?.([], {} as ResizeObserver);
      });
    };

    it('should stay horizontal when the natural widths fit', () => {
      renderSet();
      // 100 + 100 + one 16px gap = 216, which fits in 300.
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );
    });

    it('should stack when the natural widths do not fit', () => {
      containerWidth = 200;
      renderSet();
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');
    });

    it('should stay horizontal when the buttons exactly fit', () => {
      containerWidth = 216;
      renderSet();
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );
    });

    it('should stack when the container becomes narrower', async () => {
      renderSet();
      await resize(215);
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');
    });

    it('should return to horizontal when the container becomes wider', async () => {
      containerWidth = 200;
      renderSet();
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');

      await resize(300);
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );
    });

    it('should re-measure when a button label changes', () => {
      const { rerender, ui } = renderSet({}, [100, 100]);
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );

      // A longer second button needs 100 + 250 + 16 = 366, more than 300.
      rerender(ui(250));
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');
    });

    it('should reverse the order of the buttons when stacked', () => {
      containerWidth = 200;
      const { container } = renderSet();
      const buttons = container.querySelectorAll('button');
      expect(buttons[0]).toHaveClass('cds--btn--primary');
      expect(buttons[1]).toHaveClass('cds--btn--secondary');
    });

    it('should keep the order of the buttons when horizontal', () => {
      const { container } = renderSet();
      const buttons = container.querySelectorAll('button');
      expect(buttons[0]).toHaveClass('cds--btn--secondary');
      expect(buttons[1]).toHaveClass('cds--btn--primary');
    });

    it('should let `stacked={false}` win over a narrow container', () => {
      containerWidth = 100;
      renderSet({ stacked: false });
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );
    });

    it('should let `stacked` win over a wide container', () => {
      containerWidth = 1000;
      renderSet({ stacked: true });
      expect(screen.getByTestId('test')).toHaveClass('cds--btn-set--stacked');
    });

    it('should disconnect the observer on unmount', () => {
      const { unmount } = renderSet();
      expect(disconnect).not.toHaveBeenCalled();
      unmount();
      expect(disconnect).toHaveBeenCalled();
    });

    it('should not use auto layout when the flag is off', async () => {
      containerWidth = 100;
      renderSet({}, [100, 100], false);
      await resize(100);
      expect(screen.getByTestId('test')).not.toHaveClass(
        'cds--btn-set--stacked'
      );
    });
  });
});
