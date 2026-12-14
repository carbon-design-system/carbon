/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import React, { useState } from 'react';
import { Button } from '@carbon/react';
import './styles/_create-tearsheet.scss';
import './styles/_story-styles.scss';
import DocsPage from './CreateTearsheet.mdx';
import { MultiStepTearsheet } from './preview-components/MultiStepTearsheet';
import { MultiStepWithIntro } from './preview-components/MultiStepWithIntro';
import { MultiStepWithStepInErrorState } from './preview-components/MultiStepWithStepInErrorState';
import { TruncatedText } from '../../components/TruncatedText';

export default {
  title: 'Examples/Create flows/Create Tearsheet',
  component: MultiStepTearsheet,
  tags: ['autodocs'],
  argTypes: {
    description: {
      control: {
        type: 'select',
        labels: {
          0: 'With plain String',
          1: 'With TruncatedText and 1 line',
          2: 'With TruncatedText and 2 lines',
        },
        default: 0,
      },
      description:
        'A description of the flow, displayed in the header area of the tearsheet.\n Note: `TruncatedText` can be passed as a React node to apply custom text formatting, including ellipsis truncation and a definition tooltip when the content is too long.',
      options: [0, 1, 2],
      mapping: {
        0: 'Specify details for the new topic you want to create',
        1: (
          <TruncatedText
            align="bottom"
            lines={1}
            value="This is a description for the tearsheet, providing an opportunity to describe the flow over a couple of lines in the header of the tearsheet."
          />
        ),
        2: (
          <TruncatedText
            align="bottom"
            lines={2}
            value="This is a description for the tearsheet, providing an opportunity to describe the flow over a couple of lines in the header of the tearsheet."
          />
        ),
      },
    },
    initialStep: {
      control: { type: 'number', min: 1 },
      description:
        'The step number to open when the tearsheet is first displayed. Use this to open the tearsheet at a specific step instead of starting at step 1.',
    },
    label: { control: { type: 'text' } },
    title: { control: { type: 'text' } },
    onClose: { control: { disable: true } },
    navigation: { control: { disable: true } },
    open: { control: { disable: true } },
    children: { control: { disable: true } },
  },
  parameters: {
    docs: { page: DocsPage },
  },
};

const createTearsheetProps = {
  title: 'Create topic',
  description: 0,
  submitButtonText: 'Create',
  cancelButtonText: 'Cancel',
  backButtonText: 'Back',
  nextButtonText: 'Next',
  className: 'test-class-name',
  label: '',
};

export const multiStepTearsheet = function CreateTearsheetStory(args) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <style>{`.tearsheet-create-multi-step { opacity: 0 }`}</style>
      <Button onClick={() => setOpen(!open)}>
        {open ? 'Close CreateTearsheet' : 'Open CreateTearsheet'}
      </Button>
      <MultiStepTearsheet {...args} open={open} setOpen={setOpen} />
    </>
  );
};
multiStepTearsheet.storyName = 'Create tearsheet';
multiStepTearsheet.args = {
  ...createTearsheetProps,
};

export const withIntroStep = function WithIntroStep(args) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <style>{`.tearsheet-create-multi-step { opacity: 0 }`}</style>
      <Button onClick={() => setOpen(!open)}>
        {open ? 'Close CreateTearsheet' : 'Open CreateTearsheet'}
      </Button>
      <MultiStepWithIntro {...args} open={open} setOpen={setOpen} />
    </>
  );
};
withIntroStep.storyName = 'Create tearsheet with intro step';
withIntroStep.args = {
  ...createTearsheetProps,
};

export const withErrorState = function WithErrorState(args) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <style>{`.tearsheet-create-multi-step { opacity: 0 }`}</style>
      <Button onClick={() => setOpen(!open)}>
        {open ? 'Close CreateTearsheet' : 'Open CreateTearsheet'}
      </Button>
      <MultiStepWithStepInErrorState {...args} open={open} setOpen={setOpen} />
    </>
  );
};
withErrorState.storyName = 'Create tearsheet with step in error state';
withErrorState.args = {
  ...createTearsheetProps,
};
