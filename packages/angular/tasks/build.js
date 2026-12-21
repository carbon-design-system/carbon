#!/usr/bin/env node
/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { stripVTControlCharacters, styleText } from 'node:util';
import { ENTRIES_ROOT, PKG_ROOT } from './vendor.js';

const require = createRequire(import.meta.url);

function run(script, args = [], { quiet = false } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...args], {
      cwd: PKG_ROOT,
      stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    });
    let output = '';
    child.stdout?.on('data', (chunk) => (output += chunk));
    child.stderr?.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => resolve({ code, output }));
  });
}

async function build() {
  const start = Date.now();
  console.log(`${styleText('blue', 'ℹ')} Build start`);

  for (const task of ['generate-wrappers', 'build-entries']) {
    const { code } = await run(join(PKG_ROOT, 'tasks', task, 'index.js'));
    if (code !== 0) {
      process.exit(code ?? 1);
    }
  }

  // ng-packagr has no quiet mode: it logs a banner and spinner lines for every
  // entry point. Print only its warnings on success, and the full log on
  // failure.
  const { code, output } = await run(
    require.resolve('ng-packagr/cli/main.js'),
    ['-p', join(ENTRIES_ROOT, 'ng-package.json')],
    { quiet: true }
  );
  if (code !== 0) {
    process.stderr.write(output);
    process.exit(code ?? 1);
  }
  for (const line of output.split('\n')) {
    if (stripVTControlCharacters(line).startsWith('WARNING')) {
      console.warn(line);
    }
  }

  const seconds = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`${styleText('green', '✔')} Build complete in ${seconds}s`);
}

build();
