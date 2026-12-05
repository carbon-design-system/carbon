/**
 * Copyright IBM Corp. 2019, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import glob from 'fast-glob';
import path from 'path';
import { run } from './jscodeshift';

const TRANSFORM_DIR = path.join(__dirname, 'transforms');

async function runCodemod(options, config) {
  await run({
    ...config,
    decoratorsBeforeExport: options.decoratorsBeforeExport,
  });
}

/**
 * @typedef Upgrade
 * @property {string} name
 * @property {string} description
 * @property {Array<Update>} updates
 */

/**
 * @typedef Update
 * @property {object} package
 * @property {string} package.name
 * @property {string} package.version
 * @property {Array<Change>} changes
 */

/**
 * Represents all possible changes made in a project's package.json file for a
 * package
 */
const Change = {
  /**
   * @param {object} options
   * @param {string} options.name
   * @param {string} options.version
   * @returns {object}
   */
  install({ name, version }) {
    return {
      type: 'install',
      package: {
        name,
        version,
      },
    };
  },

  uninstall: {
    type: 'uninstall',
  },

  /**
   * @param {object} options
   * @param {string} options.version
   * @returns {object}
   */
  update({ version }) {
    return {
      type: 'update',
      package: {
        version,
      },
    };
  },
};

/**
 * @type {Array<Upgrade>}
 */
export const upgrades = [
  {
    name: 'v11: full update',
    description:
      'changes carbon-components, carbon-components-react, carbon-icons, and @carbon/icons-react to @carbon/react',
    updates: [
      {
        package: {
          name: 'carbon-components',
          range: '10.x',
        },
        changes: [Change.uninstall],
      },
      {
        package: {
          name: 'carbon-icons',
          range: '7.x',
        },
        changes: [Change.uninstall],
      },
      {
        package: {
          name: 'carbon-components-react',
          range: '7.x',
        },
        changes: [
          Change.uninstall,
          Change.install({
            name: '@carbon/react',
            version: '~1.0.0',
          }),
        ],
      },
      {
        package: {
          name: '@carbon/icons-react',
          range: '10.x',
        },
        changes: [Change.uninstall],
      },
    ],
  },
  {
    name: 'v11: default update',
    description:
      'changes carbon-components, carbon-components-react, and carbon-icons to @carbon/react',
    updates: [
      {
        package: {
          name: 'carbon-components',
          range: '10.x',
        },
        changes: [Change.uninstall],
      },
      {
        package: {
          name: 'carbon-components-react',
          range: '7.x',
        },
        changes: [
          Change.uninstall,
          Change.install({
            name: '@carbon/react',
            version: '~1.0.0',
          }),
        ],
      },
      {
        package: {
          name: 'carbon-icons',
          range: '7.x',
        },
        changes: [Change.uninstall],
      },
    ],
    migrations: [
      {
        name: 'wc-report-non-barrel-imports',
        description:
          'Report @carbon/web-components class-file (non-barrel) imports that register nothing under v3 pure exports',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'wc-report-non-barrel-imports.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'wc-add-barrel-imports',
        description:
          'Add/collapse @carbon/web-components component barrel imports so class-file imports still register under v3 pure exports',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'wc-add-barrel-imports.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'wc-carbon-element-to-lit',
        description:
          'Replace the deprecated @carbon/web-components carbonElement decorator with Lit customElement, ahead of its removal in v3',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'wc-carbon-element-to-lit.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            // only code files, so a directory path skips assets and JSON
            extensions: 'js,jsx,ts,tsx',
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'icons-react-size-prop',
        description: 'Update imports and size usage for @carbon/icons-react',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'icons-react-size-prop.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'size-prop-update',
        description: 'Updates xl sized components to lg',
        migrate: async (options) => {
          const transform = path.join(TRANSFORM_DIR, 'size-prop-update.js');
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'small-to-size-prop',
        description: 'Update usage of small prop to size="sm"',
        migrate: async (options) => {
          const transform = path.join(TRANSFORM_DIR, 'small-to-size-prop.js');
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'update-carbon-components-react-import-to-scoped',
        description:
          'Rewrites imports from `carbon-components-react` to `@carbon/react`',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'update-carbon-components-react-import-to-scoped.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'update-carbon-icons-react-import-to-carbon-react',
        description:
          'Rewrites imports from `@carbon/icons-react` to `@carbon/react/icons`',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'update-carbon-icons-react-import-to-carbon-react.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'featureflag-deprecate-flags-prop',
        description: `
        Updates the <FeatureFlags> component usage:
        1. Deprecates the 'flags' object prop
        2. Replaces it with individual boolean props for each feature flag
        3. Removes usage of no longer needed flags (e.g., 'enable-v11-release')
        
        Example transformation:
        Before: <FeatureFlags flags={{ 'flag1': true, 'flag2': false, 'flag3': true }}>
        After:  <FeatureFlags flag1 flag3>
      `,

        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'featureflag-deprecate-flags-prop.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'enable-v12-release',
        description: `
          Wrap the application rendered by ReactDOM with FeatureFlags enableV12Release.

          Transforms:
          root.render(<App />);

          Into:
          root.render(
            <FeatureFlags enableV12Release>
              <App />
            </FeatureFlags>
          );
        `,
        migrate: async (options) => {
          const transform = path.join(TRANSFORM_DIR, 'enable-v12-release.js');
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.{js,jsx,ts,tsx}'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'enable-v12-overflowmenu',
        description: `
          Updates OverflowMenu components to v12 with optional FeatureFlags wrapping:
          1. Migrates to new API (OverflowMenuItem -> MenuItem)
          2. Updates props (itemText -> label, etc)
          3. Optional FeatureFlags wrapping (--wrapWithFeatureFlag=false to disable)
       
          Example:
          Before:  <OverflowMenu aria-label="menu"><OverflowMenuItem itemText="Option" /></OverflowMenu>
          After:   <FeatureFlags enableV12Overflowmenu>
                    <OverflowMenu label="menu"><MenuItem label="Option" /></OverflowMenu>
                   </FeatureFlags>
        `,
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'enable-v12-overflowmenu.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.{js,jsx,ts,tsx}'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            wrapWithFeatureFlag: options.wrapWithFeatureFlag,
          });
        },
      },
      {
        name: 'slug-prop-to-decorator-prop',
        description: `
          Replace slug prop with decorator
          
          Transforms:
          <Component slug="value">
            content
          </Component>
      
          Into:
          <Component decorator="value">
            content
          </Component>
        `,
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'slug-prop-to-decorator-prop.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'refactor-light-to-layer',
        description: `
          Refactor 'light' prop usage to instead wrap components with Layer
         Transforms:
         <Button light>Click me</Button>
         Into:
        <Layer><Button>Click me</Button></Layer>
      `,

        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'refactor-light-to-layer.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'enable-v12-tile-radio-icons',
        description: `
          Wrap RadioTile components with FeatureFlags enableV12TileRadioIcons
          
          Transforms:
          
          1. TileGroup with RadioTile:
          <TileGroup>
            <RadioTile>...</RadioTile>
          </TileGroup>
          
          Into:
          <FeatureFlags enableV12TileRadioIcons>
            <TileGroup>
              <RadioTile>...</RadioTile>
            </TileGroup>
          </FeatureFlags>
      
          2. Standalone RadioTile:
          <RadioTile>...</RadioTile>
          
          Into:
          <FeatureFlags enableV12TileRadioIcons>
            <RadioTile>...</RadioTile>
          </FeatureFlags>
        `,

        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'enable-v12-tile-radio-icons.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx', // Enable parsing of TSX files
          });
        },
      },
      {
        name: 'refactor-to-callout',
        description:
          'Rewrites imports and usages of StaticNotification to Callout',
        migrate: async (options) => {
          const transform = path.join(TRANSFORM_DIR, 'refactor-to-callout.js');
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'enable-v12-tile-default-icons',
        description: `
          Wrap Tile and TileGroup components with FeatureFlags enableV12TileDefaultIcons
      
          Transforms:
          1. TileGroup with Tiles:
          <TileGroup>
            <Tile>...</Tile>
          </TileGroup>
      
          Into:
          <FeatureFlags enableV12TileDefaultIcons>
            <TileGroup>
              <Tile>...</Tile>
            </TileGroup>
          </FeatureFlags>
      
          2. Standalone Tile:
          <Tile>...</Tile>
      
          Into:
          <FeatureFlags enableV12TileDefaultIcons>
            <Tile>...</Tile>
          </FeatureFlags>
        `,
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'enable-v12-tile-default-icons.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx', // Enable parsing of TSX files
          });
        },
      },
      {
        name: 'ibm-products-update-http-errors',
        description:
          'Rewrites HttpError403, HttpError404, HttpErrorOther to FullPageError',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-http-errors.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'ibm-products-update-page-header',
        description: 'Rewrites PageHeader imports to IBM Products packages',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-page-header.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'ibm-products-update-page-header-composable',
        description:
          'Migrates stable PageHeader to composable PageHeader architecture',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-page-header-composable.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'ibm-products-update-userprofileimage',
        description: 'Rewrites UserProfileImage to UserAvatar',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-userprofileimage.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'ibm-products-update-coachmark',
        description: 'Rewrites old Coachmark to new composable Coachmark',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-coachmark.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'rename-ibm-products-imports-to-preview',
        description: 'Update imports after PDLC status integration',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-pdlc-status.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'ibm-products-update-tearsheet',
        description:
          'Updates Tearsheet component to use preview__Tearsheet with composable API',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-update-tearsheet.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'rename-carbon-imports-to-preview',
        description: 'Update imports after PDLC status integration',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'rename-imports-to-preview.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'rename-imports-to-preview',
        description:
          'Update imports after PDLC status integration both `@carbon/react` and `@carbon/ibm-products`, this assumes both packages are upgraded together to adopt the preview export naming',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'rename-imports-to-preview-core-and-products.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
          });
        },
      },
      {
        name: 'enable-v12-structured-list-visible-icons',
        description: `
        Updates selectable StructuredList components with new v12 selection pattern.
        https://react.carbondesignsystem.com/?path=/story/components-structuredlist-feature-flag--selection
    
        Key Changes:
        • Replaces checkmark icons with radio buttons
        • Moves selection indicators to first column (previously last column)
        • Makes radio buttons always visible (not just on hover)
        • Identifies StructuredListWrapper components with the selection prop
        • Automatically adds selection prop to all child StructuredListRow components
        
    
        Transforms:
        Before migration:
          <StructuredListWrapper selection>
            <StructuredListRow>
              <StructuredListCell>Content</StructuredListCell>
              <StructuredListCell><CheckmarkFilled /></StructuredListCell>
            </StructuredListRow>
          </StructuredListWrapper>
    
        After migration:
          <StructuredListWrapper selection>
            <StructuredListRow selection>
              <StructuredListCell>Content</StructuredListCell>
            </StructuredListRow>
          </StructuredListWrapper>
      `,
        messageConfig: {
          name: 'StructuredList',
          nextSteps: [
            '⚠️ IMPORTANT: Additional SASS Changes Required!',
            'This migration requires enabling "enable-v12-structured-list-visible-icons" SASS feature flag in your stylesheet.',
            '$enable-v12-structured-list-visible-icons: true',
            '📚 For detailed instructions on enabling SASS feature flags, visit:',
            'https://react.carbondesignsystem.com/iframe.html?args=size%3Amini&viewMode=docs&id=getting-started-feature-flags--overview&globals=#turning-on-feature-flags-in-sass',
            '',
          ],
        },
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'enable-v12-structured-list-visible-icons.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'unstable-pagination-to-pagination',
        description:
          'Replace unstable_Pagination / preview_Pagination with Pagination and remove unstable_PageSelector / preview_PageSelector. Custom page-select children must use renderPageSelect and may need a manual update.',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'unstable-pagination-to-pagination.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
      {
        name: 'ibm-products-tagset-to-tagoverflow',
        description:
          'Migrates TagSet (deprecated) to TagOverflow in @carbon/ibm-products: renames the import specifier and JSX element, renames tags→items and overflowAutoAlign→autoAlign, transforms per-item fields (type→tagType, injects id), and removes onOverflowClick, containingElementRef, measurementOffset and multiline with a TODO comment describing the lost behavior.',
        migrate: async (options) => {
          const transform = path.join(
            TRANSFORM_DIR,
            'ibm-products-tagset-to-tagoverflow.js'
          );
          const paths =
            Array.isArray(options.paths) && options.paths.length > 0
              ? options.paths
              : await glob(['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'], {
                  cwd: options.workspaceDir,
                  ignore: [
                    '**/es/**',
                    '**/lib/**',
                    '**/umd/**',
                    '**/node_modules/**',
                    '**/storybook-static/**',
                    '**/dist/**',
                    '**/build/**',
                    '**/*.d.ts',
                    '**/coverage/**',
                  ],
                });

          await runCodemod(options, {
            dry: !options.write,
            transform,
            paths,
            verbose: options.verbose,
            parser: 'tsx',
          });
        },
      },
    ],
  },
  {
    name: 'v11: carbon-components',
    description: 'changes carbon-components to @carbon/styles',
    updates: [
      {
        package: {
          name: 'carbon-components',
          range: '10.x',
        },
        changes: [
          Change.uninstall,
          Change.install({
            name: '@carbon/styles',
            version: '~1.0.0',
          }),
        ],
      },
    ],
  },
];
