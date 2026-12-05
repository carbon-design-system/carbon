import { defineConfig } from 'viewev';

export default defineConfig({
  provider: {
    type: 'storybook',
    staticDir: 'packages/react/storybook-static',
  },
  viewport: { width: 1280, height: 720 },
});
