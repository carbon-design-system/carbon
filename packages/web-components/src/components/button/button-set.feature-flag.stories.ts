/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { html } from 'lit';
import './index';
import '../feature-flags/index';
import mdx from './button-set.feature-flag.mdx';
import '../../../.storybook/templates/with-feature-flags';

/**
 * The footer of a Tearsheet or Side Panel insets the button set by 16px. The
 * set itself has no outer padding.
 */
const footerStyle =
  'box-sizing: border-box; padding: var(--cds-spacing-05, 1rem); border-block-start: 1px solid var(--cds-border-subtle-01); background: var(--cds-layer-01);';

const buttonCounts = {
  'Two (2)': 2,
  'Three (3)': 3,
  'Four (4)': 4,
};

const labels = ['Cancel', 'Back', 'Save as draft', 'Continue'];

const renderButtons = (count: number) =>
  labels
    .slice(labels.length - count)
    .map((label) => html`<cds-button>${label}</cds-button>`);

/**
 * With `stacked` unset the set chooses from its available width. The control
 * offers `auto`, `true` and `false` so each can be tried.
 */
const stackedOptions = {
  'Auto (unset)': 'auto',
  'Always stacked (true)': 'true',
  'Always horizontal (false)': 'false',
};

const stackedProps = (stacked: string) => {
  if (stacked === 'true') {
    return { stacked: true };
  }
  if (stacked === 'false') {
    return { stacked: false };
  }
  return { stacked: undefined };
};

const argTypes = {
  buttons: {
    control: 'select',
    description: 'Sets the number of buttons in the set',
    options: Object.keys(buttonCounts),
    mapping: buttonCounts,
  },
  stacked: {
    control: 'radio',
    description:
      'Leave unset (auto) for the set to choose from its available width. `true` is always vertical and `false` is always horizontal.',
    options: Object.keys(stackedOptions),
    mapping: stackedOptions,
  },
};

const parameters = {
  docs: {
    page: mdx,
  },
};

export const AutoLayout = {
  args: {
    buttons: 'Three (3)',
    stacked: 'Auto (unset)',
    containerWidth: 480,
  },
  argTypes: {
    ...argTypes,
    containerWidth: {
      control: { type: 'range', min: 200, max: 900, step: 1 },
      description: 'Sets the width of the footer the button set sits in',
    },
  },
  parameters,
  tags: ['!autodocs'],
  render: ({
    buttons,
    stacked,
    containerWidth,
  }: {
    buttons: number;
    stacked: string;
    containerWidth: number;
  }) => html`
    <sb-template-feature-flags>
      <feature-flags enable-v12-release>
        <div
          style="${footerStyle} inline-size: ${containerWidth}px; max-inline-size: 100%;">
          <cds-button-set .stacked=${stackedProps(stacked).stacked}>
            ${renderButtons(buttons)}
          </cds-button-set>
        </div>
      </feature-flags>
    </sb-template-feature-flags>
  `,
};

export const ResizableContainer = {
  args: {
    buttons: 'Three (3)',
    stacked: 'Auto (unset)',
  },
  argTypes,
  parameters,
  tags: ['!autodocs'],
  render: ({ buttons, stacked }: { buttons: number; stacked: string }) => html`
    <sb-template-feature-flags>
      <feature-flags enable-v12-release>
        <p style="margin-block-end: 1rem;">
          Drag the bottom-right corner of the footer to resize it.
        </p>
        <!-- The native resize handle changes the container without changing
             the viewport. -->
        <div
          style="${footerStyle} resize: horizontal; overflow: auto; inline-size: 640px; min-inline-size: 200px; max-inline-size: 100%;">
          <cds-button-set .stacked=${stackedProps(stacked).stacked}>
            ${renderButtons(buttons)}
          </cds-button-set>
        </div>
      </feature-flags>
    </sb-template-feature-flags>
  `,
};

const meta = {
  title: 'Components/Button/Set Of Buttons/Feature Flag',
};

export default meta;
