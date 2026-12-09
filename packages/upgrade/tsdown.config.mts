import { defineConfig } from 'tsdown';

export default defineConfig({
  clean: false,
  dts: false,
  entry: ['src/cli.js'],
  deps: {
    onlyBundle: false,
    neverBundle: ['jscodeshift'],
  },
  failOnWarn: true,
  logLevel: 'warn',
  platform: 'node',
  // yargs 18 is ESM-only; bundling it into CJS needs import.meta shimmed.
  // `import.meta.resolve` is only used for yargs config `extends`.
  define: {
    'import.meta.resolve': 'require.resolve',
  },
  shims: true,
  target: 'node22',
  outputOptions(options) {
    return {
      ...options,
      entryFileNames: 'cli.js',
    };
  },
});
