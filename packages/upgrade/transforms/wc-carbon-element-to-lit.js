/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

// `@carbon/web-components/es/globals/decorators/carbon-element.js`, the `lib/`
// and extensionless forms, and relative imports of the same file
const CARBON_ELEMENT_SOURCE =
  /(^@carbon\/web-components\/(es|lib)\/|\/)globals\/decorators\/carbon-element(\.js)?$/;
const LIT_DECORATORS_SOURCE = /^lit\/decorators(\.js)?$/;
const LIT_DECORATORS = 'lit/decorators.js';
const IMPORTED = 'carbonElement';
const LIT_IMPORTED = 'customElement';
const FALLBACK_LOCAL = 'litCustomElement';

/**
 * Replace the deprecated `carbonElement` decorator, removed in
 * `@carbon/web-components` v3, with Lit's `customElement`, which registers the
 * same way: only the import changes.
 *
 *   import { carbonElement as customElement } from '@carbon/web-components/es/globals/decorators/carbon-element.js';
 *   → import { customElement } from 'lit/decorators.js';
 *
 *  - merges into an existing `lit/decorators.js` import, and reuses its
 *    `customElement` binding when there already is one
 *  - an unaliased `carbonElement` has its use sites renamed
 *  - when `customElement` is already bound to something else, imports Lit's as
 *    `litCustomElement`
 *  - re-exports keep their public name:
 *    `export { carbonElement } from '…'` →
 *    `export { customElement as carbonElement } from 'lit/decorators.js'`
 *  - other names imported from the decorator module (its exported types) are
 *    left in place and reported, because they have no Lit equivalent
 *
 * Lit's decorator throws when a tag is defined twice, where `carbonElement`
 * logged a warning. See the v3 migration guide.
 *
 * Idempotent. Run it (dry by default):
 *   npx @carbon/upgrade migrate wc-carbon-element-to-lit [paths...]
 *   npx @carbon/upgrade migrate wc-carbon-element-to-lit --write [paths...]
 */
function transform(fileInfo, api) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const isCarbonElementSource = (node) =>
    node.source &&
    typeof node.source.value === 'string' &&
    CARBON_ELEMENT_SOURCE.test(node.source.value);
  const isCarbonElementSpecifier = (s) =>
    s.type === 'ImportSpecifier' && s.imported.name === IMPORTED;

  const imports = root
    .find(j.ImportDeclaration)
    .filter((p) => isCarbonElementSource(p.node));
  const reexports = root
    .find(j.ExportNamedDeclaration)
    .filter((p) => isCarbonElementSource(p.node));

  let changed = false;
  const report = (message) => {
    if (typeof api.report === 'function') {
      api.report(message);
    }
  };

  // re-exports: move `carbonElement` to Lit under the same exported name
  reexports.forEach((p) => {
    const moved = [];
    const kept = [];
    for (const s of p.node.specifiers || []) {
      (s.local && s.local.name === IMPORTED ? moved : kept).push(s);
    }
    if (moved.length === 0) {
      return;
    }
    const litExport = j.exportNamedDeclaration(
      null,
      moved.map((s) =>
        j.exportSpecifier.from({
          local: j.identifier(LIT_IMPORTED),
          exported: j.identifier(s.exported.name),
        })
      ),
      j.stringLiteral(LIT_DECORATORS)
    );
    if (kept.length === 0) {
      litExport.comments = p.node.comments;
      j(p).replaceWith(litExport);
    } else {
      p.node.specifiers = kept;
      j(p).insertAfter(litExport);
      report(
        `${p.node.source.value}: re-exports names other than \`${IMPORTED}\`; migrate them by hand`
      );
    }
    changed = true;
  });

  // collect the local names bound to `carbonElement`
  const carbonLocals = new Set();
  imports.forEach((p) => {
    for (const s of p.node.specifiers || []) {
      if (isCarbonElementSpecifier(s)) {
        carbonLocals.add(s.local.name);
      }
    }
  });
  if (carbonLocals.size === 0) {
    return changed ? root.toSource({ quote: 'single' }) : fileInfo.source;
  }

  // find an existing `lit/decorators` import and its `customElement` binding
  const litImports = root
    .find(j.ImportDeclaration)
    .filter(
      (p) =>
        LIT_DECORATORS_SOURCE.test(p.node.source.value) &&
        p.node.importKind !== 'type'
    );
  let litLocal = null;
  litImports.forEach((p) => {
    for (const s of p.node.specifiers || []) {
      if (s.type === 'ImportSpecifier' && s.imported.name === LIT_IMPORTED) {
        litLocal = s.local.name;
      }
    }
  });

  if (!litLocal) {
    // `customElement` is free unless something other than the old import binds it
    const taken = (name) =>
      root
        .find(j.Identifier, { name })
        .filter((p) => {
          const parent = p.parent && p.parent.node;
          if (!parent) {
            return false;
          }
          if (parent.type === 'ImportSpecifier') {
            return parent.local === p.node && !isCarbonElementSpecifier(parent);
          }
          return (
            (parent.type === 'VariableDeclarator' && parent.id === p.node) ||
            ((parent.type === 'FunctionDeclaration' ||
              parent.type === 'ClassDeclaration') &&
              parent.id === p.node) ||
            parent.type === 'ImportDefaultSpecifier' ||
            parent.type === 'ImportNamespaceSpecifier'
          );
        })
        .size() > 0;
    litLocal =
      carbonLocals.has(LIT_IMPORTED) || !taken(LIT_IMPORTED)
        ? LIT_IMPORTED
        : FALLBACK_LOCAL;
  }

  // rename use sites of any other local name
  for (const local of carbonLocals) {
    if (local === litLocal) {
      continue;
    }
    root
      .find(j.Identifier, { name: local })
      .filter((p) => {
        const parent = p.parent && p.parent.node;
        if (!parent) {
          return true;
        }
        if (parent.type === 'ImportSpecifier') {
          return false;
        }
        if (
          (parent.type === 'MemberExpression' ||
            parent.type === 'OptionalMemberExpression') &&
          parent.property === p.node &&
          !parent.computed
        ) {
          return false;
        }
        if (
          (parent.type === 'ObjectProperty' || parent.type === 'Property') &&
          parent.key === p.node &&
          !parent.computed &&
          !parent.shorthand
        ) {
          return false;
        }
        return true;
      })
      .forEach((p) => {
        p.node.name = litLocal;
      });
  }

  const litSpecifier = () =>
    litLocal === LIT_IMPORTED
      ? j.importSpecifier(j.identifier(LIT_IMPORTED))
      : j.importSpecifier(j.identifier(LIT_IMPORTED), j.identifier(litLocal));

  const litHasBinding = litImports.some((p) =>
    (p.node.specifiers || []).some(
      (s) => s.type === 'ImportSpecifier' && s.imported.name === LIT_IMPORTED
    )
  );
  if (!litHasBinding && litImports.size() > 0) {
    const target = litImports.paths()[0].node;
    target.specifiers = [litSpecifier(), ...(target.specifiers || [])];
  }

  // drop `carbonElement` from the old imports; replace the first one with the
  // Lit import when no Lit import exists to merge into
  let needsLitImport = !litHasBinding && litImports.size() === 0;
  imports.forEach((p) => {
    const rest = (p.node.specifiers || []).filter(
      (s) => !isCarbonElementSpecifier(s)
    );
    if (rest.length === (p.node.specifiers || []).length) {
      return;
    }
    if (rest.length > 0) {
      p.node.specifiers = rest;
      report(
        `${p.node.source.value}: imports names other than \`${IMPORTED}\`; migrate them by hand`
      );
      if (needsLitImport) {
        j(p).insertBefore(
          j.importDeclaration([litSpecifier()], j.stringLiteral(LIT_DECORATORS))
        );
        needsLitImport = false;
      }
    } else if (needsLitImport) {
      const litImport = j.importDeclaration(
        [litSpecifier()],
        j.stringLiteral(LIT_DECORATORS)
      );
      // keep a leading comment, such as a license header, attached to the file
      litImport.comments = p.node.comments;
      j(p).replaceWith(litImport);
      needsLitImport = false;
    } else {
      moveCommentsToNext(p);
      j(p).remove();
    }
  });

  return root.toSource({ quote: 'single' });

  // when removing a node, hand its leading comments to the next statement
  function moveCommentsToNext(p) {
    const comments = p.node.comments;
    if (!comments || comments.length === 0) {
      return;
    }
    const body = p.parent && p.parent.node && p.parent.node.body;
    const index = Array.isArray(body) ? body.indexOf(p.node) : -1;
    const next = index >= 0 ? body[index + 1] : null;
    if (next) {
      next.comments = [...comments, ...(next.comments || [])];
    }
  }
}

module.exports = transform;
// Parse TS/TSX consumer source (the tsx parser also handles plain JS/JSX).
module.exports.parser = 'tsx';
