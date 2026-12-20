/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const tasks = path.dirname(fileURLToPath(import.meta.url));

function runAudit(
  t,
  { importedByBarrel = false, registeredByBarrel = false } = {}
) {
  // Keep the fixture within the workspace so the copied CLI resolves the
  // workspace's TypeScript without altering the production CLI or its inputs.
  const fixture = mkdtempSync(path.join(tasks, '.registration-coverage-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  const script = path.join(fixture, 'tasks', 'registration-coverage.mjs');
  mkdirSync(path.dirname(script), { recursive: true });
  copyFileSync(path.join(tasks, 'registration-coverage.mjs'), script);
  const components = path.join(fixture, 'src', 'components');
  function write(relativePath, source) {
    const file = path.join(components, relativePath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
  write(
    'example/index.ts',
    [
      ...(importedByBarrel ? ["import './helper.js';"] : []),
      ...(registeredByBarrel ? ["import '../child/index.js';"] : []),
    ].join('\n')
  );
  write('example/example.stories.ts', "import './helper.js';");
  write(
    'example/helper.ts',
    'export const template = html`<cds-child></cds-child>`;'
  );
  write(
    'child/index.ts',
    `@customElement(\`\${prefix}-child\`)\nclass Child {}`
  );
  const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

test('ignores unregistered tags rendered only by a story helper', (t) => {
  const result = runAudit(t);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /every rendered element is registered/);
});

test('reports the same missing tag if the component imports the helper', (t) => {
  const result = runAudit(t, { importedByBarrel: true });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /1 element rendered but not registered/);
  assert.match(result.stderr, /cds-child\s+add "import '\.\.\/child\/index';"/);
});

test('accepts the runtime helper once its child is registered', (t) => {
  const result = runAudit(t, {
    importedByBarrel: true,
    registeredByBarrel: true,
  });
  assert.equal(result.status, 0, result.stderr);
});
