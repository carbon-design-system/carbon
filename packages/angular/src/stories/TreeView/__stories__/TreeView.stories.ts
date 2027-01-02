/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { ArgTypes } from '@storybook/angular';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import Document16 from '@carbon/icons/es/document/16.js';
import Folder16 from '@carbon/icons/es/folder/16.js';
import { ButtonComponent } from '@carbon/angular/button';
import {
  TreeNodeComponent,
  TreeViewComponent,
} from '@carbon/angular/tree-view';
import { iconToSvg } from '../../../../.storybook/helpers/icon-to-svg';

const sizes = {
  'XS size (xs)': 'xs',
  'Small size (sm)': 'sm',
};

const defaultArgs = {
  hideLabel: false,
  label: 'Tree View',
  size: 'sm',
};

const controls: ArgTypes = {
  size: {
    control: 'select',
    description: 'Specify the size of the Tree.',
    options: Object.values(sizes),
  },
  hideLabel: {
    control: 'boolean',
    description: 'Will hide label if true',
  },
  label: {
    control: 'text',
    description: 'label',
  },
};

const document = iconToSvg(Document16, { slot: 'icon' });
const folder = iconToSvg(Folder16, { slot: 'icon' });

const treeNodes = `
  <cds-ng-tree-node label="Artificial intelligence"></cds-ng-tree-node>
  <cds-ng-tree-node label="Blockchain"></cds-ng-tree-node>
  <cds-ng-tree-node label="Business automation">
    <cds-ng-tree-node label="Business process automation"></cds-ng-tree-node>
    <cds-ng-tree-node label="Business process mapping"></cds-ng-tree-node>
  </cds-ng-tree-node>
  <cds-ng-tree-node label="Business operations"></cds-ng-tree-node>
  <cds-ng-tree-node label="Cloud computing" [isExpanded]="true">
    <cds-ng-tree-node label="Containers"></cds-ng-tree-node>
    <cds-ng-tree-node label="Databases"></cds-ng-tree-node>
    <cds-ng-tree-node label="DevOps">
      <cds-ng-tree-node label="Solutions"></cds-ng-tree-node>
      <cds-ng-tree-node label="Case studies">
        <cds-ng-tree-node label="Resources"></cds-ng-tree-node>
      </cds-ng-tree-node>
    </cds-ng-tree-node>
  </cds-ng-tree-node>
  <cds-ng-tree-node label="Data &amp; Analytics" [isExpanded]="true">
    <cds-ng-tree-node label="Big data"> </cds-ng-tree-node>
    <cds-ng-tree-node label="Business Intelligence"> </cds-ng-tree-node>
  </cds-ng-tree-node>
  <cds-ng-tree-node label="Models" [isExpanded]="true" disabled>
    <cds-ng-tree-node label="Audit"> </cds-ng-tree-node>
    <cds-ng-tree-node label="Monthly data"> </cds-ng-tree-node>
    <cds-ng-tree-node label="Data warehouse" [isExpanded]="true">
      <cds-ng-tree-node label="Report samples"> </cds-ng-tree-node>
      <cds-ng-tree-node label="Sales performance"> </cds-ng-tree-node>
    </cds-ng-tree-node>
  </cds-ng-tree-node>
`;

const meta: Meta<Record<string, unknown>> = {
  title: 'Components/TreeView',
  decorators: [
    moduleMetadata({
      imports: [ButtonComponent, TreeNodeComponent, TreeViewComponent],
    }),
  ],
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
      <div style="inline-size: 20rem">
        <cds-ng-tree-view [hideLabel]="hideLabel" [label]="label" [size]="size">
          ${treeNodes}
        </cds-ng-tree-view>
      </div>
    `,
  }),
};

// WC: withControlledExpansion
export const withControlledExpansion: Story = {
  argTypes: controls,
  args: defaultArgs,
  render: (args) => ({
    props: {
      ...args,
      setAllExpanded: (event: Event, isExpanded: boolean) => {
        (event.currentTarget as HTMLElement).parentElement?.nextElementSibling
          ?.querySelectorAll('cds-ng-tree-node')
          .forEach((node) => {
            (node as HTMLElement & { isExpanded: boolean }).isExpanded =
              isExpanded;
          });
      },
    },
    template: `
      <div style="inline-size: 20rem">
        <div style="margin-block-end: 1rem">
          <cds-ng-button (click)="setAllExpanded($event, true)">Expand All</cds-ng-button>
          <cds-ng-button (click)="setAllExpanded($event, false)">Collapse All</cds-ng-button>
        </div>
        <cds-ng-tree-view
          controlled
          [hideLabel]="hideLabel"
          [label]="label"
          [size]="size">
          ${treeNodes}
        </cds-ng-tree-view>
      </div>
    `,
  }),
};

// WC: withIcons
export const withIcons: Story = {
  argTypes: controls,
  args: defaultArgs,
  render: (args) => ({
    props: args,
    template: `
      <div style="inline-size: 20rem">
        <cds-ng-tree-view [hideLabel]="hideLabel" [label]="label" [size]="size">
          <cds-ng-tree-node label="Artificial intelligence">
            ${document}
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Blockchain">
            ${document}
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Business automation">
            ${folder}
            <cds-ng-tree-node label="Business process automation">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="Business process mapping">
              ${document}
            </cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Business operations">
            ${document}
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Cloud computing" [isExpanded]="true">
            ${folder}
            <cds-ng-tree-node label="Containers">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="Databases">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="DevOps">
              ${folder}
              <cds-ng-tree-node label="Solutions">
                ${document}
              </cds-ng-tree-node>
              <cds-ng-tree-node label="Case studies">
                ${folder}
                <cds-ng-tree-node label="Resources">
                  ${document}
                </cds-ng-tree-node>
              </cds-ng-tree-node>
            </cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Data &amp; Analytics" [isExpanded]="true">
            ${folder}
            <cds-ng-tree-node label="Big data">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="Business Intelligence">
              ${document}
            </cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node label="Models" [isExpanded]="true" disabled>
            ${folder}
            <cds-ng-tree-node label="Audit">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="Monthly data">
              ${document}
            </cds-ng-tree-node>
            <cds-ng-tree-node label="Data warehouse" [isExpanded]="true">
              ${folder}
              <cds-ng-tree-node label="Report samples">
                ${document}
              </cds-ng-tree-node>
              <cds-ng-tree-node label="Sales performance">
                ${document}
              </cds-ng-tree-node>
            </cds-ng-tree-node>
          </cds-ng-tree-node>
        </cds-ng-tree-view>
      </div>
    `,
  }),
};

// WC: withLinks
export const withLinks: Story = {
  argTypes: controls,
  args: {
    ...defaultArgs,
    hideLabel: true,
  },
  render: (args) => ({
    props: {
      ...args,
      preventDefault: (event: Event) => event.preventDefault(),
      onNodeSelected: (event: CustomEvent) => {
        const heading = (
          event.currentTarget as HTMLElement
        ).parentElement?.querySelector('h3');
        if (heading) {
          heading.innerText = `The current page is: ${event.detail.value}`;
        }
      },
    },
    template: `
      <div id="page-body" style="display: flex">
        <cds-ng-tree-view
          (cds-ng-tree-node-selected)="onNodeSelected($event)"
          links
          [hideLabel]="hideLabel"
          [label]="label"
          [size]="size"
          style="inline-size: 20rem">
          <cds-ng-tree-node
            label="Artificial intelligence"
            href="/artificial-intelligence"
            [selected]="true"
            [active]="true"
            [onClick]="preventDefault"></cds-ng-tree-node>
          <cds-ng-tree-node
            label="Blockchain"
            href="/blockchain"
            [onClick]="preventDefault"></cds-ng-tree-node>
          <cds-ng-tree-node
            label="Business automation"
            href="/business-automation"
            [onClick]="preventDefault">
            <cds-ng-tree-node
              label="Business process automation"
              href="/business-process-automation"
              [onClick]="preventDefault"></cds-ng-tree-node>
            <cds-ng-tree-node
              label="Business process mapping"
              href="/business-process-mapping"
              [onClick]="preventDefault"></cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node
            label="Business operations"
            href="/business-operations"
            [onClick]="preventDefault"></cds-ng-tree-node>
          <cds-ng-tree-node
            label="Cloud computing"
            href="/cloud-computing"
            [isExpanded]="true"
            [onClick]="preventDefault">
            <cds-ng-tree-node
              label="Containers"
              href="/containers"
              [onClick]="preventDefault"></cds-ng-tree-node>
            <cds-ng-tree-node
              label="Databases"
              href="/databases"
              [onClick]="preventDefault"></cds-ng-tree-node>
            <cds-ng-tree-node
              label="DevOps"
              href="/devops"
              [onClick]="preventDefault">
              <cds-ng-tree-node
                label="Solutions"
                href="/solutions"
                [onClick]="preventDefault"></cds-ng-tree-node>
              <cds-ng-tree-node
                label="Case studies"
                href="/case-studies"
                [onClick]="preventDefault">
                <cds-ng-tree-node
                  label="Resources"
                  href="/resources"
                  [onClick]="preventDefault"></cds-ng-tree-node>
              </cds-ng-tree-node>
            </cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node
            label="Data &amp; Analytics"
            href="/data-analytics"
            [isExpanded]="true"
            [onClick]="preventDefault">
            <cds-ng-tree-node
              label="Big data"
              href="/big-data"
              [onClick]="preventDefault">
            </cds-ng-tree-node>
            <cds-ng-tree-node
              label="Business Intelligence"
              href="/business-intelligence"
              [onClick]="preventDefault">
            </cds-ng-tree-node>
          </cds-ng-tree-node>
          <cds-ng-tree-node
            label="Models"
            [isExpanded]="true"
            disabled
            href="/models"
            [onClick]="preventDefault">
            <cds-ng-tree-node
              label="Audit"
              href="/audit"
              [onClick]="preventDefault">
            </cds-ng-tree-node>
            <cds-ng-tree-node
              label="Monthly data"
              href="/monthly-data"
              [onClick]="preventDefault">
            </cds-ng-tree-node>
            <cds-ng-tree-node
              label="Data warehouse"
              [isExpanded]="true"
              href="/data-warehouse"
              [onClick]="preventDefault">
              <cds-ng-tree-node
                label="Report samples"
                href="/report-samples"
                [onClick]="preventDefault">
              </cds-ng-tree-node>
              <cds-ng-tree-node
                label="Sales performance"
                href="/sales-performance"
                [onClick]="preventDefault">
              </cds-ng-tree-node>
            </cds-ng-tree-node>
          </cds-ng-tree-node>
        </cds-ng-tree-view>
        <main style="flex: 1">
          <h3>The current page is: Artificial Intelligence</h3>
        </main>
      </div>
    `,
  }),
};
