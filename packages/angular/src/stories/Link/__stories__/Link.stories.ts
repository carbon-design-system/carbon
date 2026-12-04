/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import ArrowRight16 from '@carbon/icons/es/arrow--right/16.js';
import { LinkComponent } from '@carbon/angular/link';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const defaultArgs = {
  disabled: false,
  href: '#',
  inline: false,
  size: 'md',
  visited: false,
};

const controls: ArgTypes = {
  disabled: {
    control: 'boolean',
    description: 'Specify if the control should be disabled, or not',
  },
  inline: {
    control: 'boolean',
    description: 'Specify whether the link should render inline',
  },
  href: {
    control: 'text',
    description: 'Provide the href attribute for the <a> node',
  },
  size: {
    control: 'radio',
    options: ['sm', 'md', 'lg'],
    description:
      "Specify the size of the Link. Currently supports either sm, 'md' (default) or 'lg' as an option.",
  },
  visited: {
    control: 'boolean',
    description:
      "When enabled, applies Carbon's visited-link styles to browser-controlled :visited link state.",
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/Link',
  decorators: [moduleMetadata({ imports: [LinkComponent] })],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

// WC: Default
export const Default: Story = {
  argTypes: controls,
  args: defaultArgs,
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-link
        [disabled]="disabled"
        [href]="href"
        [size]="size"
        [inline]="inline"
        [visited]="visited">
        Link
      </cds-ng-link>
    `,
  }),
};

// WC: Inline
export const Inline: Story = {
  argTypes: controls,
  args: {
    ...defaultArgs,
    inline: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-link
        [disabled]="disabled"
        [href]="href"
        [size]="size"
        [inline]="inline"
        [visited]="visited"
        >Lorem ipsum dolor sit amet, consectetur adipiscing elit.</cds-ng-link
      >
      <p>
        Ut facilisis semper lorem in aliquet. Aliquam accumsan ante justo, vitae
        fringilla eros vehicula id. Ut at enim quis libero pharetra ullamcorper.
        Maecenas feugiat sodales arcu ut porttitor. In blandit ultricies est.
        Vivamus risus massa, cursus eu tellus sed, sagittis commodo nunc.
        <cds-ng-link
          [disabled]="disabled"
          [href]="href"
          [size]="size"
          [inline]="inline"
          [visited]="visited"
          >Maecenas nunc mauris, consequat quis mauris sit amet,</cds-ng-link
        >
        finibus suscipit nunc. Phasellus ex quam, placerat quis tempus sit amet,
        pretium nec sem. Etiam dictum scelerisque mauris, blandit ultrices erat
        pellentesque id. Quisque venenatis purus sit amet sodales condimentum.
        Duis at tincidunt orci. Ut velit ipsum, lacinia at ex quis, aliquet
        rhoncus purus. Praesent et scelerisque ligula.
      </p>
    `,
  }),
};

// WC: PairedWithIcon
export const PairedWithIcon: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (args) => ({
    props: args,
    template: `
      <cds-ng-link
        [disabled]="disabled"
        [href]="href"
        [size]="size"
        [visited]="visited">
        Carbon Docs ${iconToSvg(ArrowRight16, { slot: 'icon' })}
      </cds-ng-link>
    `,
  }),
};
