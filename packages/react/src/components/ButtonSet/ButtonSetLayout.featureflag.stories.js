/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React from 'react';
import { action } from 'storybook/actions';
import Button from '../Button';
import ButtonSet from '../ButtonSet';
import {
  fluidButtonLabels,
  fluidButtonMapping,
  fluidButtonOptions,
} from '../Button/__story__/fluid-button-set-args';
import { WithFeatureFlags } from '../../../.storybook/templates/WithFeatureFlags';

export default {
  title: 'Components/Button/Set Of Buttons/Feature Flag',
  component: ButtonSet,
  tags: ['!autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'With `enable-v12-release`, a fluid `ButtonSet` is laid out from its content. Buttons keep their default size and stay in a row while they fit, then stack in a column when the container is too narrow. An explicit `stacked` value always wins.',
      },
    },
  },
  args: {
    Buttons: 4,
    'Container width': 480,
    stacked: undefined,
  },
  argTypes: {
    Buttons: {
      control: { type: 'select', labels: fluidButtonLabels },
      options: fluidButtonOptions,
      mapping: fluidButtonMapping,
      description: 'Sets the number and type of buttons in the set',
      table: { category: 'story controls' },
    },
    'Container width': {
      control: { type: 'range', min: 200, max: 900, step: 1 },
      description: 'Sets the width of the footer the ButtonSet sits in',
      table: { category: 'story controls' },
    },
    stacked: {
      control: { type: 'select' },
      options: [undefined, true, false],
      description:
        'Leave unset for automatic layout. `true` is always vertical and `false` is always horizontal.',
    },
  },
  decorators: [
    (Story) => (
      <WithFeatureFlags>
        <Story />
      </WithFeatureFlags>
    ),
  ],
};

// The footer of a Tearsheet or Side Panel insets the button set by 16px.
const footerStyle = {
  boxSizing: 'border-box',
  padding: 'var(--cds-spacing-05, 1rem)',
  borderBlockStart: '1px solid var(--cds-border-subtle-01)',
  background: 'var(--cds-layer-01)',
};

const renderButtons = (buttons) =>
  buttons.map(({ label, kind, key }) => (
    <Button key={key} kind={kind} onClick={action('onClick')}>
      {label}
    </Button>
  ));

export const AutoLayout = (args) => {
  const buttons = args.Buttons;

  if (!buttons || buttons.length === 0) {
    return <div>Select one or more buttons.</div>;
  }

  return (
    <div
      style={{
        ...footerStyle,
        inlineSize: `${args['Container width']}px`,
        maxInlineSize: '100%',
      }}>
      <ButtonSet fluid stacked={args.stacked}>
        {renderButtons(buttons)}
      </ButtonSet>
    </div>
  );
};

export const ResizableContainer = (args) => {
  const buttons = args.Buttons;

  if (!buttons || buttons.length === 0) {
    return <div>Select one or more buttons.</div>;
  }

  return (
    <>
      <p style={{ marginBlockEnd: '1rem' }}>
        Drag the bottom-right corner of the footer to resize it.
      </p>
      <div
        style={{
          ...footerStyle,
          // Native resize handle, so the container changes without the
          // viewport changing.
          resize: 'horizontal',
          overflow: 'auto',
          inlineSize: '640px',
          minInlineSize: '200px',
          maxInlineSize: '100%',
        }}>
        <ButtonSet fluid stacked={args.stacked}>
          {renderButtons(buttons)}
        </ButtonSet>
      </div>
    </>
  );
};

ResizableContainer.argTypes = {
  'Container width': { table: { disable: true } },
};
