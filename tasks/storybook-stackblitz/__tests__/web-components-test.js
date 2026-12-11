/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @jest-environment node
 */

// Native ESM generator for Storybook's Vite config. Run in child process
// instead of importing in Jest

const { execFileSync } = require('child_process');
const path = require('path');

const DIR = path.resolve(__dirname, '..');

describe('web components stories → StackBlitz', () => {
  // In Storybook, a story that renders an element it doesn't import still
  // works when another story registered it, but breaks on its own
  it('every story imports the elements it renders', () => {
    const script = `
      import path from 'node:path';
      import { PACKAGE_ROOT, findUnregisteredTags, listStoryFiles } from ${JSON.stringify(path.join(DIR, 'web-components.mjs'))};
      const results = listStoryFiles()
        .map((file) => ({
          file: path.relative(PACKAGE_ROOT, file).split(path.sep).join('/'),
          unregistered: findUnregisteredTags(file),
        }))
        .filter(({ unregistered }) => unregistered.length);
      process.stdout.write(JSON.stringify(results));
    `;
    const results = JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        encoding: 'utf8',
      })
    );
    expect(results).toEqual([]);
  });

  it('generates a project that runs against the published package', () => {
    const script = `
      import { generateProjects } from ${JSON.stringify(path.join(DIR, 'web-components.mjs'))};
      const projects = await generateProjects(${JSON.stringify(
        path.resolve(
          DIR,
          '../../packages/web-components/src/components/button/button.stories.ts'
        )
      )});
      process.stdout.write(JSON.stringify(projects.IconButton));
    `;
    const project = JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        encoding: 'utf8',
      })
    );
    const main = project.files['src/story.ts'];

    // the story module; `src/main.ts` only mounts it
    expect(project.openFile).toBe('src/story.ts');
    expect(main).toContain(
      'export default function mount(container: HTMLElement)'
    );
    expect(project.files['src/main.ts']).toContain(
      "import mount from './story';"
    );
    // relative source imports become published package imports
    expect(main).toContain(
      "import '@carbon/web-components/es/components/button/index.js';"
    );
    expect(main).not.toMatch(/from '\.\.?\//);
    // SB-only keys get dropped
    expect(main).not.toMatch(/\bparameters:/);
    expect(main).toMatch(/render\(IconButton\.render\(args\), container\)/);
    expect(
      Object.keys(JSON.parse(project.files['package.json']).dependencies)
    ).toEqual(
      expect.arrayContaining(['@carbon/icons', '@carbon/web-components', 'lit'])
    );
  });

  // `.storybook/registration` defines its element at module level, outside
  // component stories
  it('keeps module-level side effects from Storybook docs stories', () => {
    const file = path.resolve(
      DIR,
      '../../packages/web-components/.storybook/registration/register.stories.ts'
    );
    const script = `
      import { generateProjects, listStoryFiles } from ${JSON.stringify(path.join(DIR, 'web-components.mjs'))};
      const projects = await generateProjects(${JSON.stringify(file)});
      process.stdout.write(JSON.stringify({
        listed: listStoryFiles().includes(${JSON.stringify(file)}),
        project: projects.CustomTagName,
      }));
    `;
    const { listed, project } = JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        encoding: 'utf8',
      })
    );
    const main = project.files['src/story.ts'];

    expect(listed).toBe(true);
    expect(main).toContain(
      "import { defineCustomElement } from '@carbon/web-components/es/globals/register.js';"
    );
    expect(main).toContain('class CWCCustomButton extends CDSButton');
    expect(main).toContain('defineCustomElement(CWCCustomButton);');
    expect(main).toMatch(
      /import hostStyles from '\.\/story-files\/.+\.scss\?lit';/
    );
    expect(Object.keys(project.files)).toEqual(
      expect.arrayContaining([
        'src/story-files/.storybook/registration/register-story.scss',
      ])
    );
  });
});
