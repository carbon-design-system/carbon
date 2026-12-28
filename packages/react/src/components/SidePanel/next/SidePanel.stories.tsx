/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import {
  ArrowDown,
  ArrowLeft,
  Cloud,
  Copy,
  Download,
  Information,
  Renew,
  Settings,
} from '@carbon/icons-react';
import { AILabel, AILabelContent } from '../../AILabel';
import Button from '../../Button';
import { IconButton } from '../../IconButton';
import { Tab } from '../../Tab';
import { TabList, Tabs } from '../../Tabs';
import TextInput from '../../TextInput';
import TextArea from '../../TextArea';
import { MultiSelect } from '../../MultiSelect';
import { ProgressBar } from '../../ProgressBar';
import {
  DataTable,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '../../DataTable';
import { Header, HeaderContainer, HeaderName } from '../../UIShell';
import './_storybook-styles.scss';
import { SidePanel } from './SidePanel';
import type { SidePanelProps } from './SidePanel.types';
import docs from './SidePanel.mdx';

const prefix = 'side-panel-stories__';

const sampleAILabel = (
  <AILabel className="aiLabel-container" size="xs" align="bottom">
    <AILabelContent>
      <div>
        <p className="secondary">AI Explained</p>
        <h1>84%</h1>
        <p className="secondary bold">Confidence score</p>
        <hr />
        <p className="secondary">Model type</p>
        <p className="bold">Foundation model</p>
      </div>
    </AILabelContent>
  </AILabel>
);

const renderUIShellHeader = () => (
  <HeaderContainer
    render={() => (
      <Header aria-label="IBM Cloud Pak" className={`${prefix}header`}>
        <HeaderName href="/" prefix="IBM">
          Cloud Pak
        </HeaderName>
      </Header>
    )}
  />
);

// ============================================================================
// Default Export & ArgTypes
// ============================================================================

export default {
  title: 'Preview/preview__SidePanel',
  component: SidePanel,
  parameters: {
    layout: 'fullscreen',
    docs: {
      page: docs,
    },
  },
  subcomponents: {
    'SidePanel.Header': SidePanel.Header,
    'SidePanel.HeaderContent': SidePanel.HeaderContent,
    'SidePanel.HeaderActions': SidePanel.HeaderActions,
    'SidePanel.HeaderActionItem': SidePanel.HeaderActionItem,
    'SidePanel.Toolbar': SidePanel.Toolbar,
    'SidePanel.NavBar': SidePanel.NavBar,
    'SidePanel.Body': SidePanel.Body,
    'SidePanel.Footer': SidePanel.Footer,
  },
  argTypes: {
    size: {
      control: { type: 'select' },
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
      description: 'Panel width token.',
    },
    placement: {
      control: { type: 'radio' },
      options: ['right', 'left'],
      description: 'Side of the viewport where the panel docks.',
    },
    variant: {
      control: { type: 'radio' },
      options: ['slideOver', 'slideIn'],
      description: 'Presentation mode: `slideOver` or `slideIn`.',
    },
    includeOverlay: {
      control: { type: 'boolean' },
      description: 'Renders a backdrop overlay in the `slideOver` variant.',
    },
    preventCloseOnClickOutside: {
      control: { type: 'boolean' },
      description: 'Prevents dismissal when clicking outside the panel.',
    },
    open: {
      control: { type: 'boolean' },
      description: 'Controls the visibility of the panel.',
    },
  },
  args: {
    open: true,
    size: 'md',
    placement: 'right',
    variant: 'slideOver',
    includeOverlay: false,
    preventCloseOnClickOutside: false,
    // Used when the `variant` control is switched to `slideIn`.
    selectorPageContent: '#ibm-products-page-content',
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div className={`${prefix}viewport`}>
        {renderUIShellHeader()}
        <div
          className={`${prefix}story-content`}
          id="ibm-products-page-content">
          <Story />
        </div>
      </div>
    ),
  ],
};

const defaultHeaderContent = {
  title:
    'Incident management for your application, testing a very long title to see how this behaves with a longer title',
  label: 'Incident management',
  description: (
    <>
      This is some text that would talk about how you could{' '}
      <strong>investigate</strong> incident management within this side panel.
    </>
  ),
};

const headerData = [
  { id: 1, header: 'Column header', key: 'col1' },
  { id: 2, header: 'Column header', key: 'col2' },
];

const rowData = [
  { id: 'a', col1: 'Cell text a', col2: 'Cell text a' },
  { id: 'b', col1: 'Cell text b', col2: 'Cell text b' },
  { id: 'c', col1: 'Cell text c', col2: 'Cell text c' },
  { id: 'd', col1: 'Cell text d', col2: 'Cell text d' },
  { id: 'e', col1: 'Cell text e', col2: 'Cell text e' },
  { id: 'f', col1: 'Cell text f', col2: 'Cell text f' },
];

const renderDataTable = () => (
  <DataTable rows={rowData} headers={headerData}>
    {({ rows, headers }) => (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {headers.map((header) => (
                <TableHeader key={header.key}>{header.header}</TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {row.cells.map((cell) => (
                  <TableCell key={cell.id}>{cell.value}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )}
  </DataTable>
);

const ChildrenContent = () => {
  const [notesValue, setNotesValue] = useState('');
  return (
    <div className={`${prefix}body-content`}>
      <h3 className={`${prefix}body-subheading`}>Section</h3>
      <div className={`${prefix}text-inputs`}>
        <TextInput labelText="Input A" id="side-panel-story-text-input-a" />
        <TextInput labelText="Input B" id="side-panel-story-text-input-b" />
      </div>
      <div className={`${prefix}text-inputs`}>
        <TextInput labelText="Input C" id="side-panel-story-text-input-c" />
        <TextInput labelText="Input D" id="side-panel-story-text-input-d" />
      </div>
      <div className={`${prefix}multi-select-container`}>
        <MultiSelect
          id="multiselectA"
          titleText="Multiselect A"
          label="Select an item"
          items={[{ value: 'all', label: 'Multiselect A' }]}
          itemToString={(item) => item?.label ?? ''}
          selectionFeedback="top-after-reopen"
        />
      </div>
      <div className={`${prefix}text-area-container`}>
        <span
          className={[
            `${prefix}allowed-characters`,
            notesValue.length > 100
              ? `${prefix}allowed-characters-invalid`
              : '',
          ].join(' ')}>
          {notesValue.length}/100
        </span>
        <TextArea
          id="side-panel-textarea"
          labelText="Notes"
          value={notesValue}
          onChange={(e) => setNotesValue(e.target.value)}
        />
      </div>
      <h3 className={`${prefix}content-subtitle ${prefix}body-subheading`}>
        Section
      </h3>
      {renderDataTable()}
    </div>
  );
};

// Keeps the `open` control and the trigger button in sync.
const useSidePanelState = () => {
  const [{ open }, updateArgs] = useArgs<SidePanelProps>();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const setOpen = (value: boolean) => updateArgs({ open: value });
  return { open: !!open, setOpen, triggerRef };
};

// ============================================================================
// 1. Default
// ============================================================================

export const Default = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        //decorator={sampleAILabel}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

// ============================================================================
// 2. Without title (header space preserved, close button right-aligned)
// ============================================================================

export const WithoutTitle = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        aria-label="Diagnostic logs"
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        {/* `hideCloseButton` defaults to false, so the close icon is rendered. */}
        <SidePanel.Header />
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

// ============================================================================
// 3. Static title (header scroll collapse disabled)
// ============================================================================

export const StaticTitle = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header disableHeaderCollapse={true}>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

// ============================================================================
// 4. With icon (titleStart) and title media (titleMedia- followup)
// ============================================================================

export const WithIconHeader = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent
            {...defaultHeaderContent}
            title="Incident management"
            label=""
            titleStart={<Information size={16} aria-label="Status: Info" />}>
            <ProgressBar
              label="Incident resolution"
              helperText="3 of 5 steps complete"
              value={60}
              max={100}
              size="small"
            />
          </SidePanel.HeaderContent>
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

// ============================================================================
// 5. With title media
// ============================================================================

// The media slot renders any node, with no border or background by default.
export const WithTitleMedia = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent
            {...defaultHeaderContent}
            titleMedia={<Cloud size={48} aria-hidden="true" />}
          />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
      </SidePanel>
    </>
  );
};

// ============================================================================
// 7. With navigation bar (sticky Tabs)
// ============================================================================

export const WithNavBar = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
          <SidePanel.Toolbar>
            <Button kind="primary" size="sm" renderIcon={Copy}>
              Copy
            </Button>
            <Button kind="secondary" size="sm" renderIcon={Settings}>
              Configure
            </Button>
          </SidePanel.Toolbar>
          <SidePanel.NavBar>
            <Tabs>
              <TabList aria-label="Configuration tabs">
                <Tab>General</Tab>
                <Tab>Networking</Tab>
                <Tab>Security</Tab>
              </TabList>
            </Tabs>
          </SidePanel.NavBar>
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

WithNavBar.args = {
  size: 'sm',
};

// ============================================================================
// 8. With multi-step navigation (back button in `titleMedia`)
// ============================================================================

const MultiStepPanel = ({
  args,
  open,
  setOpen,
  triggerRef,
}: {
  args: SidePanelProps;
  open: boolean;
  setOpen: (value: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}) => {
  const [step, setStep] = useState(0);
  // Read out by the live region below. It stays empty until the step changes,
  // so nothing is announced when the panel opens.
  const [announcement, setAnnouncement] = useState('');
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const viewAllButtonRef = useRef<HTMLButtonElement>(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current !== step) {
      (step > 0 ? backButtonRef : viewAllButtonRef).current?.focus();
      previousStep.current = step;
    }
  }, [step]);

  const close = () => {
    setOpen(false);
    setStep(0);
    setAnnouncement('');
  };

  const getView = (value: number) =>
    value === 0 ? 'Main view' : 'Detail view';
  const view = getView(step);

  // Update the step and the announcement together, in one event handler, so the
  // live region changes in the same render as the content.
  const goToStep = (value: number) => {
    setStep(value);
    setAnnouncement(`Step ${value + 1} of 2: ${getView(value)}`);
  };

  return (
    <>
      <Button ref={triggerRef} onClick={() => (open ? close() : setOpen(true))}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={close}>
        <SidePanel.Header>
          <SidePanel.HeaderContent
            {...defaultHeaderContent}
            titleMedia={
              step > 0 ? (
                <IconButton
                  ref={backButtonRef}
                  kind="ghost"
                  size="md"
                  label="Back"
                  onClick={() => goToStep(0)}>
                  <ArrowLeft />
                </IconButton>
              ) : undefined
            }>
            <span
              className="cds--visually-hidden"
              aria-live="polite"
              aria-atomic="true">
              {announcement}
            </span>
          </SidePanel.HeaderContent>
        </SidePanel.Header>
        <SidePanel.Body>
          <div className={`${prefix}body-content`}>
            <h3 className={`${prefix}body-subheading`}>{view}</h3>
            <p>
              {step === 0
                ? 'This is the first step of the panel. The table below contains sample data. Select View all to go to the detail view.'
                : 'This is the second step of the panel. The table below contains sample data. Use the back button next to the title to return to the main view.'}
            </p>
            {renderDataTable()}
            {step === 0 && (
              <Button
                ref={viewAllButtonRef}
                kind="tertiary"
                aria-description="Opens the detail view in this panel and moves focus to the back button."
                onClick={() => goToStep(1)}>
                View all
              </Button>
            )}
          </div>
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[{ label: 'Submit', kind: 'primary', onClick: close }]}
        />
      </SidePanel>
    </>
  );
};

export const WithMultiStepNavigation = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <MultiStepPanel
      args={args}
      open={open}
      setOpen={setOpen}
      triggerRef={triggerRef}
    />
  );
};

WithMultiStepNavigation.args = {
  size: 'md',
};

export const WithAILabel = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        decorator={sampleAILabel}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
      </SidePanel>
    </>
  );
};

WithAILabel.args = {
  includeOverlay: true,
};

const renderHeaderActionItems = (count: number) =>
  [
    { id: 'download', label: 'Download', icon: Download },
    { id: 'refresh', label: 'Refresh', icon: Renew },
    { id: 'copy', label: 'Copy', icon: Copy },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'arrow', label: 'Arrow down', icon: ArrowDown },
  ]
    .slice(0, count)
    .map(({ id, label, icon: Icon }) => (
      <SidePanel.HeaderActionItem key={id} id={id} overflowItemLabel={label}>
        <IconButton kind="ghost" label={label} size="md">
          <Icon />
        </IconButton>
      </SidePanel.HeaderActionItem>
    ));

const renderHeaderActions = (count: number) => (
  <SidePanel.HeaderActions>
    {renderHeaderActionItems(count)}
  </SidePanel.HeaderActions>
);

export const WithHeaderActions = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent
            {...defaultHeaderContent}
            headerActions={renderHeaderActions(5)}
          />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
      </SidePanel>
    </>
  );
};

WithHeaderActions.args = {
  size: 'sm',
};

export const WithHeaderActionsAndAILabel = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        decorator={sampleAILabel}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent
            {...defaultHeaderContent}
            headerActions={renderHeaderActions(3)}
          />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
      </SidePanel>
    </>
  );
};

WithHeaderActionsAndAILabel.args = {
  size: 'sm',
  includeOverlay: true,
};

export const WithToolbarActions = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
          <SidePanel.Toolbar>
            <SidePanel.HeaderActions
              overflowMenuProps={{ label: 'More actions' }}>
              {['Filter', 'Sort'].map((label) => (
                <SidePanel.HeaderActionItem
                  key={label}
                  id={label}
                  overflowItemLabel={label}>
                  <Button kind="ghost" size="md">
                    {label}
                  </Button>
                </SidePanel.HeaderActionItem>
              ))}
              {renderHeaderActionItems(3)}
            </SidePanel.HeaderActions>
          </SidePanel.Toolbar>
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
      </SidePanel>
    </>
  );
};

WithToolbarActions.args = {
  size: 'sm',
};

export const SlideInVariant = (args: SidePanelProps) => {
  const { open, setOpen, triggerRef } = useSidePanelState();

  return (
    <>
      <Button ref={triggerRef} onClick={() => setOpen(!open)}>
        {open ? 'Close SidePanel' : 'Open SidePanel'}
      </Button>
      <SidePanel
        {...args}
        open={open}
        launcherButtonRef={triggerRef}
        onRequestClose={() => setOpen(false)}>
        <SidePanel.Header>
          <SidePanel.HeaderContent {...defaultHeaderContent} />
        </SidePanel.Header>
        <SidePanel.Body>
          <ChildrenContent />
        </SidePanel.Body>
        <SidePanel.Footer
          actions={[
            { label: 'Submit', kind: 'primary', onClick: () => setOpen(false) },
          ]}
        />
      </SidePanel>
    </>
  );
};

SlideInVariant.args = {
  variant: 'slideIn',
};
