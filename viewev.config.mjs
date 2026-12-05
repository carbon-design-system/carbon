import { defineConfig } from 'viewev';

export default defineConfig({
  provider: {
    type: 'storybook',
    staticDir: 'packages/react/storybook-static',
  },
  viewport: { width: 1280, height: 720 },
  reference: {
    baseRef: 'origin/main',
    build: [
      { command: 'yarn', args: ['install', '--immutable'] },
      { command: 'yarn', args: ['build'] },
      {
        command: 'yarn',
        args: ['workspace', '@carbon/react', 'storybook:build'],
      },
    ],
  },
});
