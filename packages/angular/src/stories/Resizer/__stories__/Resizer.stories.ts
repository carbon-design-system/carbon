/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import DragVertical16 from '@carbon/icons/es/drag--vertical/16.js';
import {
  ResizerGridComponent,
  ResizerHandleComponent,
  ResizerHandlePivotComponent,
  ResizerPanelComponent,
} from '@carbon/angular/resizer';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const meta: Meta<Record<string, unknown>> = {
  title: 'Utilities/Resizer',
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    '--resizer-thickness': {
      control: { type: 'range', min: 1, max: 16, step: 1 },
      description: 'Thickness of the resizer handle',
      table: { defaultValue: { summary: '4px' } },
    },
    '--resizer-grab-thickness': {
      control: { type: 'range', min: 0, max: 32, step: 1 },
      description: 'Additional grab area thickness',
      table: { defaultValue: { summary: '8px' } },
    },
    '--resizer-grab-color': {
      control: { type: 'boolean' },
      description:
        'Show grab area color (uses --cds-background-selected token)',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  args: {
    '--resizer-thickness': 4,
    '--resizer-grab-thickness': 8,
    '--resizer-grab-color': false,
  },
  decorators: [
    moduleMetadata({
      imports: [
        ResizerGridComponent,
        ResizerHandleComponent,
        ResizerHandlePivotComponent,
        ResizerPanelComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

/** CSS custom properties driven by the story controls. */
const cssVars = (args: Record<string, unknown>) => ({
  '--resizer-thickness': `${args['--resizer-thickness']}px`,
  '--resizer-grab-thickness': `${args['--resizer-grab-thickness']}px`,
  '--resizer-grab-color': args['--resizer-grab-color']
    ? 'var(--cds-background-selected)'
    : 'transparent',
});

const sharedStyles = `
  .container {
    width: 600px;
    height: 400px;
  }
  .nested-container {
    width: 800px;
    height: 600px;
  }
  .panel-content {
    padding: var(--cds-spacing-05);
    background: var(--cds-layer);
    height: 100%;
    overflow: auto;
  }
`;

const easing = '180ms cubic-bezier(0.25, 0.9, 0.25, 1)';

/**
 * Event handlers for a handle that resizes the panel placed before it. Mirrors
 * the `handleResizeStart` / `handleResize` / `handleReset` closures in the
 * web-components stories.
 */
const previousPanelHandlers = ({
  resetHeight,
  boundToContainer = false,
}: {
  resetHeight: number;
  boundToContainer?: boolean;
}) => {
  let initialHeight = 0;
  return {
    handleResizeStart(e: Event) {
      const panel = (e.target as HTMLElement)
        .previousElementSibling as HTMLElement | null;
      if (panel) {
        initialHeight = panel.offsetHeight;
        panel.style.transition = 'none';
      }
    },
    handleResize(e: Event) {
      const target = e.target as HTMLElement;
      const panel = target.previousElementSibling as HTMLElement | null;
      const container = target.parentElement;
      const delta = (e as CustomEvent).detail?.delta;
      if (panel && container && delta !== undefined) {
        const next = initialHeight + delta;
        const height = boundToContainer
          ? Math.max(48, Math.min(next, container.offsetHeight - 20))
          : Math.max(48, next);
        panel.style.height = `${height}px`;
      }
    },
    handleReset(e: Event) {
      const panel = (e.target as HTMLElement)
        .previousElementSibling as HTMLElement | null;
      if (panel) {
        panel.style.transition = `height ${easing}`;
        panel.style.height = `${resetHeight}px`;
      }
    },
  };
};

// ─── Single panel — no boundaries ────────────────────────────────────────────

// WC: SinglePanelNoBoundaries
export const SinglePanelNoBoundaries: Story = {
  render: (args) => ({
    props: {
      cssVars: cssVars(args),
      ...previousPanelHandlers({ resetHeight: 200 }),
    },
    styles: [
      sharedStyles,
      `
      .single-panel {
        display: flex;
        flex-direction: column;
        width: 600px;
        overflow: hidden;
      }
      .single-panel__panel {
        padding: var(--cds-spacing-05);
        background-color: var(--cds-layer);
        min-block-size: var(--cds-spacing-09);
        overflow: auto;
        height: 200px;
      }
    `,
    ],
    template: `
      <div class="single-panel" [style]="cssVars">
        <div class="single-panel__panel">
          <h3>Single Panel (no boundaries)</h3>
          <p>
            A basic resizable panel. The handle emits events you listen to for
            custom resize logic. Double-click to reset.
          </p>
        </div>
        <cds-ng-resizer-handle
          (resizeStart)="handleResizeStart($event)"
          (resizeDrag)="handleResize($event)"
          (resizeReset)="handleReset($event)"></cds-ng-resizer-handle>
      </div>
    `,
  }),
};

// ─── Single panel — bounded ───────────────────────────────────────────────────

// WC: SinglePanelBounded
export const SinglePanelBounded: Story = {
  render: (args) => ({
    props: {
      cssVars: cssVars(args),
      ...previousPanelHandlers({ resetHeight: 200, boundToContainer: true }),
    },
    styles: [
      sharedStyles,
      `
      .single-panel-bounded {
        width: 600px;
        height: 400px;
        overflow: hidden;
      }
      .single-panel-bounded__container {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .single-panel-bounded__panel {
        padding: var(--cds-spacing-05);
        background-color: var(--cds-layer);
        min-block-size: var(--cds-spacing-09);
        overflow: auto;
        height: 200px;
      }
    `,
    ],
    template: `
      <div class="single-panel-bounded" [style]="cssVars">
        <div class="single-panel-bounded__container">
          <div class="single-panel-bounded__panel">
            <h3>Single Panel (bounded)</h3>
            <p>
              Resizing is constrained within a 600×400px container. The resize
              logic uses events to enforce min/max bounds. Double-click to
              reset.
            </p>
          </div>
          <cds-ng-resizer-handle
            (resizeStart)="handleResizeStart($event)"
            (resizeDrag)="handleResize($event)"
            (resizeReset)="handleReset($event)"></cds-ng-resizer-handle>
        </div>
      </div>
    `,
  }),
};

// ─── Single panel — overlay ───────────────────────────────────────────────────

// WC: SinglePanelOverlay
export const SinglePanelOverlay: Story = {
  render: (args) => {
    let initialHeight = 0;
    return {
      props: {
        cssVars: cssVars(args),
        handleResizeStart(e: Event) {
          const panelContent = (e.target as HTMLElement)
            .nextElementSibling as HTMLElement | null;
          if (panelContent) {
            initialHeight = panelContent.offsetHeight;
            panelContent.style.transition = 'none';
          }
        },
        handleResize(e: Event) {
          const target = e.target as HTMLElement;
          const panelContent = target.nextElementSibling as HTMLElement | null;
          const container = target.closest(
            '.single-panel-overlay'
          ) as HTMLElement | null;
          const delta = (e as CustomEvent).detail?.delta;
          if (panelContent && container && delta !== undefined) {
            const height = Math.max(
              48,
              Math.min(initialHeight - delta, container.offsetHeight - 20)
            );
            panelContent.style.height = `${height}px`;
          }
        },
        handleReset(e: Event) {
          const panelContent = (e.target as HTMLElement)
            .nextElementSibling as HTMLElement | null;
          if (panelContent) {
            panelContent.style.transition = `height ${easing}`;
            panelContent.style.height = '200px';
          }
        },
      },
      styles: [
        sharedStyles,
        `
        .single-panel-overlay {
          position: relative;
          width: 600px;
          height: 400px;
          overflow: hidden;
        }
        .single-panel-overlay__content {
          padding: var(--cds-spacing-05);
          height: 100%;
          overflow: auto;
        }
        .single-panel-overlay__panel {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          max-height: 400px;
          background-color: var(--cds-layer);
          z-index: 1;
          display: flex;
          flex-direction: column;
        }
        .single-panel-overlay__panel-content {
          padding: var(--cds-spacing-05);
          overflow: auto;
          height: 200px;
          min-block-size: var(--cds-spacing-09);
        }
      `,
      ],
      template: `
        <div class="single-panel-overlay" [style]="cssVars">
          <div class="single-panel-overlay__content">
            <h3>Main Content</h3>
            <p>
              This is the main content area that remains fixed in the
              background.
            </p>
          </div>
          <div class="single-panel-overlay__panel">
            <cds-ng-resizer-handle
              (resizeStart)="handleResizeStart($event)"
              (resizeDrag)="handleResize($event)"
              (resizeReset)="handleReset($event)"></cds-ng-resizer-handle>
            <div class="single-panel-overlay__panel-content">
              <h3>Overlay Panel</h3>
              <p>
                This sliding panel overlays the main content and can be resized
                from the top edge using event-driven resize logic. Double-click
                to reset.
              </p>
            </div>
          </div>
        </div>
      `,
    };
  },
};

// ─── Two panels — horizontal (top / bottom) ───────────────────────────────────

// WC: TwoPanelsHorizontal
export const TwoPanelsHorizontal: Story = {
  render: (args) => ({
    props: { cssVars: cssVars(args) },
    styles: [sharedStyles],
    template: `
      <div class="container" [style]="cssVars">
        <cds-ng-resizer-grid axis="y">
          <cds-ng-resizer-panel slot="top">
            <div class="panel-content">
              <h3>Top Panel</h3>
              <p>Drag the handle below to resize. Double-click to reset.</p>
            </div>
          </cds-ng-resizer-panel>
          <cds-ng-resizer-handle slot="handle-vertical"></cds-ng-resizer-handle>
          <cds-ng-resizer-panel slot="bottom">
            <div class="panel-content">
              <h3>Bottom Panel</h3>
              <p>This panel adjusts automatically.</p>
            </div>
          </cds-ng-resizer-panel>
        </cds-ng-resizer-grid>
      </div>
    `,
  }),
};

// ─── Two panels — vertical (left / right) ────────────────────────────────────

// WC: TwoPanelsVertical
export const TwoPanelsVertical: Story = {
  render: (args) => ({
    props: { cssVars: cssVars(args) },
    styles: [sharedStyles],
    template: `
      <div class="container" [style]="cssVars">
        <cds-ng-resizer-grid axis="x">
          <cds-ng-resizer-panel slot="left">
            <div class="panel-content">
              <h3>Left Panel</h3>
              <p>Drag the handle to resize. Double-click to reset.</p>
            </div>
          </cds-ng-resizer-panel>
          <cds-ng-resizer-handle slot="handle-horizontal"></cds-ng-resizer-handle>
          <cds-ng-resizer-panel slot="right">
            <div class="panel-content">
              <h3>Right Panel</h3>
              <p>This panel adjusts automatically.</p>
            </div>
          </cds-ng-resizer-panel>
        </cds-ng-resizer-grid>
      </div>
    `,
  }),
};

// ─── Nested ───────────────────────────────────────────────────────────────────

// WC: Nested
export const Nested: Story = {
  render: (args) => ({
    props: { cssVars: cssVars(args) },
    styles: [sharedStyles],
    template: `
      <div class="nested-container" [style]="cssVars">
        <cds-ng-resizer-grid axis="x">
          <cds-ng-resizer-panel slot="left">
            <div class="panel-content">
              <h3>Left Panel</h3>
              <p>This is a fixed left panel.</p>
            </div>
          </cds-ng-resizer-panel>
          <cds-ng-resizer-handle slot="handle-horizontal"></cds-ng-resizer-handle>
          <cds-ng-resizer-panel slot="right">
            <cds-ng-resizer-grid axis="y">
              <cds-ng-resizer-panel slot="top">
                <div class="panel-content">
                  <h3>Top Right Panel</h3>
                  <p>Nested vertical resizer.</p>
                </div>
              </cds-ng-resizer-panel>
              <cds-ng-resizer-handle slot="handle-vertical"></cds-ng-resizer-handle>
              <cds-ng-resizer-panel slot="bottom">
                <div class="panel-content">
                  <h3>Bottom Right Panel</h3>
                  <p>Resize both horizontally and vertically.</p>
                </div>
              </cds-ng-resizer-panel>
            </cds-ng-resizer-grid>
          </cds-ng-resizer-panel>
        </cds-ng-resizer-grid>
      </div>
    `,
  }),
};

// ─── With pivot handle ────────────────────────────────────────────────────────

// WC: WithPivotHandle
export const WithPivotHandle: Story = {
  argTypes: {
    reverse: {
      control: { type: 'boolean' },
      description: 'Reverse the layout (nested grid on left instead of right)',
      table: { defaultValue: { summary: 'false' } },
    },
  },
  args: { reverse: false },
  render: (args) => {
    const reverse = (args['reverse'] as boolean) ?? false;

    const innerGrid = `
      <cds-ng-resizer-grid axis="y" class="inner-grid">
        <cds-ng-resizer-panel slot="top">
          <div class="panel-content">
            <h3>${reverse ? 'Top Left' : 'Top Right'} Panel</h3>
            <p>
              ${
                reverse
                  ? 'Reverse layout — the nested grid is on the left. The pivot handle appears at the intersection.'
                  : 'Notice the pivot handle at the intersection — it allows resizing both axes simultaneously.'
              }
            </p>
          </div>
        </cds-ng-resizer-panel>
        <cds-ng-resizer-handle slot="handle-vertical">
          <cds-ng-resizer-handle-pivot></cds-ng-resizer-handle-pivot>
        </cds-ng-resizer-handle>
        <cds-ng-resizer-panel slot="bottom">
          <div class="panel-content">
            <h3>${reverse ? 'Bottom Left' : 'Bottom Right'} Panel</h3>
            <p>
              The pivot handle
              ${
                reverse
                  ? 'allows simultaneous resizing of both axes'
                  : 'appears at the corner where the two resizer handles meet'
              }.
            </p>
          </div>
        </cds-ng-resizer-panel>
      </cds-ng-resizer-grid>
    `;

    const simplePanel = `
      <div class="panel-content">
        <h3>${reverse ? 'Right' : 'Left'} Panel</h3>
        <p>
          This is the ${reverse ? 'right' : 'left'} panel. Resize using the
          vertical handle.
        </p>
      </div>
    `;

    return {
      props: { cssVars: cssVars(args) },
      styles: [
        sharedStyles,
        `
        .pivot-container {
          width: 800px;
          height: 600px;
        }
        .outer-grid {
          --start-element-size: ${reverse ? '4fr' : '1fr'};
          --end-element-size: ${reverse ? '1fr' : '4fr'};
        }
        .inner-grid {
          --start-element-size: 3fr;
          --end-element-size: 1fr;
        }
      `,
      ],
      template: `
        <div class="pivot-container" [style]="cssVars">
          <cds-ng-resizer-grid axis="x" class="outer-grid">
            <cds-ng-resizer-panel slot="left">
              ${reverse ? innerGrid : simplePanel}
            </cds-ng-resizer-panel>
            <cds-ng-resizer-handle slot="handle-horizontal"></cds-ng-resizer-handle>
            <cds-ng-resizer-panel slot="right">
              ${reverse ? simplePanel : innerGrid}
            </cds-ng-resizer-panel>
          </cds-ng-resizer-grid>
        </div>
      `,
    };
  },
};

// ─── With custom handles ──────────────────────────────────────────────────────

// WC: WithCustomHandles
export const WithCustomHandles: Story = {
  render: (args) => ({
    props: {
      cssVars: cssVars(args),
      ...previousPanelHandlers({ resetHeight: 150, boundToContainer: true }),
    },
    styles: [
      sharedStyles,
      `
      .parent-container {
        display: flex;
        flex-wrap: wrap;
        gap: var(--cds-spacing-05);
      }
      .custom-handle-container {
        width: 400px;
        height: 300px;
        overflow: hidden;
      }
      .custom-handle-flex {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .custom-panel {
        padding: var(--cds-spacing-05);
        background-color: var(--cds-layer);
        min-block-size: var(--cds-spacing-09);
        overflow: auto;
        height: 150px;
      }
      .custom-icon {
        position: absolute;
      }
      /* Arrow transition on hover */
      .custom-drag-handler-5 {
        width: var(--cds-spacing-04);
        height: var(--resizer-thickness);
        margin: auto;
        background: var(--cds-border-inverse);
        position: relative;
        transition: all 0.3s ease;
      }
      .custom-drag-handler-5::before,
      .custom-drag-handler-5::after {
        content: '';
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        border-left: var(--cds-spacing-02) solid transparent;
        border-right: var(--cds-spacing-02) solid transparent;
        transition: all 150ms ease;
      }
      .custom-drag-handler-5::before {
        bottom: 100%;
      }
      .custom-drag-handler-5::after {
        top: 100%;
      }
      cds-ng-resizer-handle.custom-resizer-5:hover .custom-drag-handler-5,
      cds-ng-resizer-handle.custom-resizer-5:focus .custom-drag-handler-5 {
        width: var(--cds-spacing-01);
        background: var(--cds-layer-selected-inverse);
      }
      cds-ng-resizer-handle.custom-resizer-5:hover .custom-drag-handler-5::before,
      cds-ng-resizer-handle.custom-resizer-5:focus .custom-drag-handler-5::before {
        border-bottom: var(--cds-spacing-02) solid
          var(--cds-layer-selected-inverse);
      }
      cds-ng-resizer-handle.custom-resizer-5:hover .custom-drag-handler-5::after,
      cds-ng-resizer-handle.custom-resizer-5:focus .custom-drag-handler-5::after {
        border-top: var(--cds-spacing-02) solid
          var(--cds-layer-selected-inverse);
      }
      /* Static arrows */
      .custom-drag-handler-7 {
        width: var(--cds-spacing-01);
        height: var(--resizer-thickness);
        top: 0;
        margin: auto;
        position: relative;
      }
      .custom-drag-handler-7::before,
      .custom-drag-handler-7::after {
        content: '';
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        border-left: var(--cds-spacing-02) solid transparent;
        border-right: var(--cds-spacing-02) solid transparent;
      }
      .custom-drag-handler-7::before {
        bottom: 100%;
        border-bottom: var(--cds-spacing-02) solid
          var(--cds-layer-selected-inverse);
      }
      .custom-drag-handler-7::after {
        top: 100%;
        border-top: var(--cds-spacing-02) solid
          var(--cds-layer-selected-inverse);
      }
    `,
    ],
    template: `
      <div class="parent-container">
        <!-- Drag icon -->
        <div class="custom-handle-container" [style]="cssVars">
          <div class="custom-handle-flex">
            <div class="custom-panel">
              <h4>Drag Icon</h4>
              <p>Custom handle with a drag icon in the icon slot.</p>
            </div>
            <cds-ng-resizer-handle
              (resizeStart)="handleResizeStart($event)"
              (resizeDrag)="handleResize($event)"
              (resizeReset)="handleReset($event)">
              ${iconToSvg(DragVertical16, {
                slot: 'icon',
                class: 'custom-icon',
              })}
            </cds-ng-resizer-handle>
          </div>
        </div>
        <!-- Arrow transition on hover -->
        <div class="custom-handle-container" [style]="cssVars">
          <div class="custom-handle-flex">
            <div class="custom-panel">
              <h4>Arrow Transition</h4>
              <p>Custom drag handle transitioning into an arrow on hover.</p>
            </div>
            <cds-ng-resizer-handle
              class="custom-resizer-5"
              (resizeStart)="handleResizeStart($event)"
              (resizeDrag)="handleResize($event)"
              (resizeReset)="handleReset($event)">
              <div slot="icon" class="custom-drag-handler-5"></div>
            </cds-ng-resizer-handle>
          </div>
        </div>
        <!-- Static arrows -->
        <div class="custom-handle-container" [style]="cssVars">
          <div class="custom-handle-flex">
            <div class="custom-panel">
              <h4>Static Arrows</h4>
              <p>Custom drag handle with static directional arrows.</p>
            </div>
            <cds-ng-resizer-handle
              class="custom-resizer-7"
              (resizeStart)="handleResizeStart($event)"
              (resizeDrag)="handleResize($event)"
              (resizeReset)="handleReset($event)">
              <div slot="icon" class="custom-drag-handler-7"></div>
            </cds-ng-resizer-handle>
          </div>
        </div>
      </div>
    `,
  }),
};
