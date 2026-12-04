/**
 * Copyright IBM Corp. 2016, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { StorybookConfig } from '@storybook/react-vite';

import { fileURLToPath } from 'node:url';

import remarkGfm from 'remark-gfm';
import glob from 'fast-glob';
import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import { mergeConfig } from 'vite';

import { getIbmAnalyticsHeads } from '../../../tasks/storybook-ibm-analytics.mjs';
import { storybookStackBlitz } from '../../../tasks/storybook-stackblitz/vite-plugin.mjs';
import { reactStackBlitz } from '../../../tasks/storybook-stackblitz/react.mjs';

const configDir = fileURLToPath(new URL('.', import.meta.url));
const { managerAnalyticsHead, previewAnalyticsHead } = getIbmAnalyticsHeads(
  'CarbonReactStorybook'
);

// Keep top level MDX docs pages in Storybook, but exclude component level docs
// directories from story discovery because those pages are referenced through
// colocated component docs instead of the main stories index.
//
// TODO: Remove `*.js` story support once React stories have been migrated to
// TypeScript.
const storyGlobs = [
  './Welcome/Welcome.mdx',
  '../src/**/*.stories.js',
  '../src/**/*.stories.tsx',
  '../src/**/*.mdx',
  '../src/components/Tile/Tile.mdx',
  '../src/**/next/*.stories.js',
  '../src/**/next/*.stories.tsx',
  '../src/**/next/**/*.stories.js',
  '../src/**/next/**/*.stories.tsx',
  '../src/**/next/*.mdx',
  '../src/**/*-story.js',
  '../src/**/*-story.tsx',
  './Preview/Preview.mdx',
];

const stories = glob.sync(storyGlobs, {
  ignore: ['../src/**/docs/*.mdx', '../src/**/next/docs/*.mdx'],
  cwd: configDir,
});

const config: StorybookConfig = {
  // `head` contains manager-head.html/preview-head.html
  managerHead: (head) => `${head}${managerAnalyticsHead}`,
  previewHead: (head) => `${head}${previewAnalyticsHead}`,
  addons: [
    'storybook-addon-accessibility-checker',
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  core: {
    builder: '@storybook/builder-vite',
  },
  features: {
    previewCsfV3: true,
    buildStoriesJson: true,
    interactions: process.env.NODE_ENV !== 'production', // disable interactions in production builds, but enabled in development
  },
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  stories,
  typescript: {
    reactDocgen: 'react-docgen', // Favor docgen from prop-types instead of TS interfaces
  },
  async viteFinal(config) {
    return mergeConfig(config, {
      css: {
        preprocessorOptions: {
          scss: {
            api: 'modern',
          },
        },
      },
      server: {
        watch: {
          // Watch for changes in the styles package
          ignored: ['!**/node_modules/@carbon/**'],
        },
        fs: {
          // Allow serving files from the monorepo root
          allow: ['../..'],
        },
      },
      optimizeDeps: {
        exclude: ['@carbon/motion'],
        rolldownOptions: {
          moduleTypes: {
            '.js': 'jsx',
          },
        },
      },
      plugins: [
        // Storybook sets `resolve.preserveSymlinks` from its own `pre` plugin,
        // which resolves to `false` whenever NODE_OPTIONS is set (without
        // `--preserve-symlinks`) and overrides `resolve` below. Workspace
        // packages then resolve to `packages/*/es` instead of
        // `node_modules/@carbon/*`, so react-docgen parses the generated
        // icons and pictograms bundles. Set it again here,
        // after Storybook's plugin
        {
          name: 'carbon:preserve-symlinks',
          config: () => ({ resolve: { preserveSymlinks: true } }),
        },
        react({
          // use a regex instead of a glob.Vite 8 (Rolldown)
          // globs `**/*.{jsx,js,ts,tsx}` seem to mishandle the transform
          // filter and ends up matching `package.json`, which then fails to
          // parse as JS. using regex matches the same set of files (and the
          // plugin's own default) without that bug
          include: /\.[jt]sx?$/,
        }),
        babel({
          presets: ['babel-preset-carbon'],
        }),
        // "Open in StackBlitz" docs action, generated from each story
        storybookStackBlitz(reactStackBlitz),
      ],
      resolve: {
        preserveSymlinks: true,
        alias: {
          '~@ibm/plex': '@ibm/plex',
          '~@ibm/plex/': '@ibm/plex/',
        },
      },
      build: {
        rollupOptions: {
          output: {
            // Don't add hashes to font file names during build
            assetFileNames: (assetInfo) => {
              if (
                assetInfo.name &&
                (assetInfo.name.endsWith('.woff2') ||
                  assetInfo.name.endsWith('.woff'))
              ) {
                return 'assets/[name][extname]';
              }
              return 'assets/[name]-[hash][extname]';
            },
          },
        },
      },
    });
  },
  docs: {
    defaultName: 'Overview',
  },
};

export default config;
