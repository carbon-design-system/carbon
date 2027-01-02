/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@carbon/angular/button';
import {
  DialogBodyComponent,
  DialogCloseButtonComponent,
  DialogComponent,
  DialogControlsComponent,
  DialogFooterButtonComponent,
  DialogFooterComponent,
  DialogHeaderComponent,
  DialogSubtitleComponent,
  DialogTitleComponent,
} from '@carbon/angular/dialog';
import { SelectComponent, SelectItemComponent } from '@carbon/angular/select';
import { TextInputComponent } from '@carbon/angular/text-input';

const defaultArgs = {
  ariaLabel: '',
  ariaLabelledBy: '',
  ariaDescribedBy: '',
  preventCloseOnClickOutside: false,
  role: 'dialog',
};

const controls: ArgTypes = {
  ariaLabel: {
    control: 'text',
    description: 'Specify text for the accessibility label of the dialog',
  },
  ariaLabelledBy: {
    control: 'text',
    description: 'Specify the ID of an element that labels this dialog',
  },
  ariaDescribedBy: {
    control: 'text',
    description: 'Specify the ID of an element that describes this dialog',
  },
  preventCloseOnClickOutside: {
    control: 'boolean',
    description: 'Prevent closing on click outside of dialog',
  },
  role: {
    control: 'select',
    options: ['dialog', 'alertdialog'],
    description: 'Specify the role of the dialog for accessibility',
  },
};

const meta: Meta<Record<string, unknown>> = {
  title: 'Preview/Dialog',
  decorators: [
    moduleMetadata({
      imports: [
        ButtonComponent,
        DialogBodyComponent,
        DialogCloseButtonComponent,
        DialogComponent,
        DialogControlsComponent,
        DialogFooterButtonComponent,
        DialogFooterComponent,
        DialogHeaderComponent,
        DialogSubtitleComponent,
        DialogTitleComponent,
        SelectComponent,
        SelectItemComponent,
        TextInputComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<Record<string, unknown>>;

/** Mirrors the web-components `toggleButton` click handler. */
const withToggle = (storyArgs: Record<string, unknown>) => ({
  ...storyArgs,
  toggleButton(event: Event) {
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector('cds-ng-dialog')
      ?.toggleAttribute('open');
  },
});

const loremParagraph = `
  <p>
    Elit hic at labore culpa itaque fugiat. Consequuntur iure autem autem
    officiis dolores facilis nulla earum! Neque quia nemo sequi assumenda
    ratione officia Voluptate beatae eligendi placeat nemo laborum, ratione.
  </p>
`;

const formFields = `
  <cds-ng-text-input label="Name" placeholder="Enter your name">
  </cds-ng-text-input>
  <cds-ng-select labelText="Region" placeholder="US South">
    <cds-ng-select-item value="us-south">US South</cds-ng-select-item>
    <cds-ng-select-item value="us-east">US East</cds-ng-select-item>
  </cds-ng-select>
`;

const dialogAttributes = `
  [attr.aria-label]="ariaLabel || null"
  [attr.aria-labelledby]="ariaLabelledBy || null"
  [attr.aria-describedby]="ariaDescribedBy || null"
  [role]="role"
`;

// WC: DangerDialog
export const DangerDialog: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (storyArgs) => ({
    props: withToggle(storyArgs),
    template: `
      <cds-ng-dialog
        ${dialogAttributes}
        [modal]="true"
        [preventCloseOnClickOutside]="preventCloseOnClickOutside">
        <cds-ng-dialog-header>
          <cds-ng-dialog-subtitle>Account resources</cds-ng-dialog-subtitle>
          <cds-ng-dialog-title>
            Are you sure you want to delete this custom domain?
          </cds-ng-dialog-title>
          <cds-ng-dialog-controls>
            <cds-ng-dialog-close-button></cds-ng-dialog-close-button>
          </cds-ng-dialog-controls>
        </cds-ng-dialog-header>
        <cds-ng-dialog-body></cds-ng-dialog-body>
        <cds-ng-dialog-footer danger>
          <cds-ng-dialog-footer-button kind="secondary" data-dialog-close
            >Cancel</cds-ng-dialog-footer-button
          >
          <cds-ng-dialog-footer-button kind="danger" data-dialog-close
            >Delete</cds-ng-dialog-footer-button
          >
        </cds-ng-dialog-footer>
      </cds-ng-dialog>
      <cds-ng-button (click)="toggleButton($event)">Toggle open</cds-ng-button>
    `,
  }),
};

// WC: Modal
export const Modal: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (storyArgs) => ({
    props: withToggle(storyArgs),
    template: `
      <cds-ng-dialog
        ${dialogAttributes}
        [modal]="true"
        [open]="true"
        [preventCloseOnClickOutside]="preventCloseOnClickOutside">
        <cds-ng-dialog-header>
          <cds-ng-dialog-subtitle>Configure dialog settings</cds-ng-dialog-subtitle>
          <cds-ng-dialog-title id="title">Modal Dialog Example</cds-ng-dialog-title>
          <cds-ng-dialog-controls>
            <cds-ng-dialog-close-button></cds-ng-dialog-close-button>
          </cds-ng-dialog-controls>
        </cds-ng-dialog-header>
        <cds-ng-dialog-body>
          ${loremParagraph}
          ${loremParagraph}
          ${formFields}
          ${loremParagraph.repeat(6)}
        </cds-ng-dialog-body>
        <cds-ng-dialog-footer>
          <cds-ng-dialog-footer-button kind="secondary" data-dialog-close
            >Cancel</cds-ng-dialog-footer-button
          >
          <cds-ng-dialog-footer-button kind="primary" data-dialog-close
            >Save</cds-ng-dialog-footer-button
          >
        </cds-ng-dialog-footer>
      </cds-ng-dialog>
      <cds-ng-button (click)="toggleButton($event)">Toggle open</cds-ng-button>
    `,
  }),
};

// WC: NonModal
export const NonModal: Story = {
  args: defaultArgs,
  argTypes: controls,
  parameters: {
    controls: {
      exclude: ['preventCloseOnClickOutside'],
    },
  },
  render: (storyArgs) => ({
    props: withToggle(storyArgs),
    template: `
      <cds-ng-button (click)="toggleButton($event)">Toggle open</cds-ng-button>
      <cds-ng-dialog
        ${dialogAttributes}
        [modal]="false"
        [open]="true">
        <cds-ng-dialog-header>
          <cds-ng-dialog-subtitle
            >Non-modal dialog example Subtitle
          </cds-ng-dialog-subtitle>
          <cds-ng-dialog-title>Non-Modal Dialog</cds-ng-dialog-title>
          <cds-ng-dialog-controls>
            <cds-ng-dialog-close-button></cds-ng-dialog-close-button>
          </cds-ng-dialog-controls>
        </cds-ng-dialog-header>
        <cds-ng-dialog-body>
          ${loremParagraph}
          ${formFields}
          ${loremParagraph}
        </cds-ng-dialog-body>
        <cds-ng-dialog-footer>
          <cds-ng-dialog-footer-button kind="secondary" data-dialog-close
            >Cancel</cds-ng-dialog-footer-button
          >
          <cds-ng-dialog-footer-button kind="primary" data-dialog-close
            >Submit</cds-ng-dialog-footer-button
          >
        </cds-ng-dialog-footer>
      </cds-ng-dialog>
    `,
  }),
};

// WC: PassiveDialog
export const PassiveDialog: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (storyArgs) => ({
    props: withToggle(storyArgs),
    template: `
      <cds-ng-dialog
        ${dialogAttributes}
        [modal]="true"
        [preventCloseOnClickOutside]="preventCloseOnClickOutside">
        <cds-ng-dialog-header>
          <cds-ng-dialog-title>Information Message</cds-ng-dialog-title>
          <cds-ng-dialog-controls>
            <cds-ng-dialog-close-button></cds-ng-dialog-close-button>
          </cds-ng-dialog-controls>
        </cds-ng-dialog-header>
        <cds-ng-dialog-body>
          <p>You have been successfully signed out</p>
        </cds-ng-dialog-body>
      </cds-ng-dialog>
      <cds-ng-button (click)="toggleButton($event)">Toggle open</cds-ng-button>
    `,
  }),
};

// WC: WithScrollingContent
export const WithScrollingContent: Story = {
  args: defaultArgs,
  argTypes: controls,
  render: (storyArgs) => ({
    props: withToggle(storyArgs),
    template: `
      <cds-ng-dialog
        ${dialogAttributes}
        [modal]="true"
        [open]="true"
        [preventCloseOnClickOutside]="preventCloseOnClickOutside"
        has-scrolling-content>
        <cds-ng-dialog-header>
          <cds-ng-dialog-subtitle>Configure dialog settings</cds-ng-dialog-subtitle>
          <cds-ng-dialog-title>Modal Dialog Example</cds-ng-dialog-title>
          <cds-ng-dialog-controls>
            <cds-ng-dialog-close-button></cds-ng-dialog-close-button>
          </cds-ng-dialog-controls>
        </cds-ng-dialog-header>
        <cds-ng-dialog-body>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus eu
            nibh odio. Nunc a consequat est, id porttitor sapien. Proin vitae leo
            vitae orci tincidunt auctor eget eget libero. Ut tincidunt ultricies
            fringilla. Aliquam erat volutpat. Aenean arcu odio, elementum vel
            vehicula vitae, porttitor ac lorem. Sed viverra elit ac risus
            tincidunt fermentum. Ut sollicitudin nibh id risus ornare ornare.
            Etiam gravida orci ut lectus dictum, quis ultricies felis mollis.
            Mauris nec commodo est, nec faucibus nibh. Nunc commodo ante quis
            pretium consectetur. Ut ac nisl vitae mi mattis vulputate a at elit.
            Nullam porttitor ex eget mi feugiat mattis. Nunc non sodales magna.
            Proin ornare tellus quis hendrerit egestas. Donec pharetra leo nec
            molestie sollicitudin.
          </p>
          ${formFields}
          ${loremParagraph.repeat(2)}
          ${formFields}
          ${loremParagraph}
        </cds-ng-dialog-body>
        <cds-ng-dialog-footer>
          <cds-ng-dialog-footer-button kind="secondary" data-dialog-close
            >Cancel</cds-ng-dialog-footer-button
          >
          <cds-ng-dialog-footer-button kind="primary" data-dialog-close
            >Save</cds-ng-dialog-footer-button
          >
        </cds-ng-dialog-footer>
      </cds-ng-dialog>
      <cds-ng-button (click)="toggleButton($event)">Toggle open</cds-ng-button>
    `,
  }),
};
