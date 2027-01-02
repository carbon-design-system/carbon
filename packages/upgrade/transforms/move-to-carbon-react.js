/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const PRODUCTS_PATH = '@carbon/ibm-products';
const CARBON_REACT_PATH = '@carbon/react';

/**
 * Names exported by `@carbon/ibm-products` mapped to the name exported by
 * `@carbon/react` for each component released in Carbon v12. Only names that
 * `@carbon/react` exports from its entrypoint are listed.
 */
const addSelectMap = {
  preview__AddSelect: 'AddSelect',
  preview__AddSelectProps: 'AddSelectProps',
  AddSelectData: 'AddSelectData',
  AddSelectItem: 'AddSelectItem',
  ItemDetailEntry: 'ItemDetailEntry',
  ItemDetails: 'ItemDetails',
  ItemStatus: 'ItemStatus',
  SearchOptions: 'SearchOptions',
};

const truncatedTextMap = {
  preview__TruncatedText: 'TruncatedText',
  TruncatedTextProps: 'TruncatedTextProps',
};

/**
 * Composable Tearsheet. The previous (non-composable) `Tearsheet` export is
 * handled separately because its JSX must be rewritten before it can move.
 */
const tearsheetMap = {
  preview__Tearsheet: 'Tearsheet',
  preview__TearsheetProps: 'TearsheetProps',
  StackProvider: 'StackProvider',
  TearsheetComponentType: 'TearsheetComponentType',
  TearsheetFooterProps: 'TearsheetFooterProps',
  MainContentProps: 'MainContentProps',
  SummaryContentProps: 'SummaryContentProps',
  TearsheetBodyProps: 'TearsheetBodyProps',
  InfluencerProps: 'InfluencerProps',
  TearsheetHeaderProps: 'TearsheetHeaderProps',
  TearsheetNavigationBarProps: 'TearsheetNavigationBarProps',
  TearsheetScrollButtonProps: 'TearsheetScrollButtonProps',
  TearsheetHeaderActionItemProps: 'TearsheetHeaderActionItemProps',
  TearsheetHeaderActionsProps: 'TearsheetHeaderActionsProps',
  TearsheetHeaderContentProps: 'TearsheetHeaderContentProps',
  StackContextType: 'StackContextType',
};

/**
 * Composable Coachmark. The previous `Coachmark` and `CoachmarkBeacon` exports
 * are handled separately because their JSX must be rewritten first.
 */
const coachmarkMap = {
  preview__Coachmark: 'Coachmark',
  preview__CoachmarkBeacon: 'CoachmarkBeacon',
  preview__CoachmarkTagline: 'CoachmarkTagline',
  CoachmarkPropsNext: 'CoachmarkProps',
  CoachmarkBeaconPropsNext: 'CoachmarkBeaconProps',
  CoachmarkTaglineProps: 'CoachmarkTaglineProps',
  CoachmarkComponent: 'CoachmarkComponent',
  CoachmarkContentProps: 'CoachmarkContentProps',
  ContentBodyProps: 'CoachmarkContentBodyProps',
  ContentHeaderProps: 'CoachmarkContentHeaderProps',
};

const releasedComponentsMap = {
  ...addSelectMap,
  ...truncatedTextMap,
  ...tearsheetMap,
  ...coachmarkMap,
};

const dedupeSpecifiers = (specifiers) => {
  const seen = new Set();

  return specifiers.filter((specifier) => {
    if (specifier.type !== 'ImportSpecifier') {
      return true;
    }

    const key = `${specifier.imported.name}:${
      specifier.local?.name ?? specifier.imported.name
    }`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const isTypeImport = (node) => node.importKind === 'type';

/**
 * Moves the named imports found in `importMap` from `@carbon/ibm-products` to
 * `@carbon/react`, renaming them to the name `@carbon/react` exports. The local
 * binding is preserved so existing usages keep working. Type-only imports stay
 * type-only.
 *
 * Before:
 * import { preview__TruncatedText, SidePanel } from '@carbon/ibm-products';
 *
 * After:
 * import { SidePanel } from '@carbon/ibm-products';
 * import { TruncatedText as preview__TruncatedText } from '@carbon/react';
 *
 * @returns {boolean} whether any import was moved
 */
function moveImportsToCarbonReact(j, root, importMap) {
  let changed = false;

  [false, true].forEach((typeOnly) => {
    const moved = [];
    const emptiedPaths = [];
    let anchorPath = null;

    root
      .find(j.ImportDeclaration, { source: { value: PRODUCTS_PATH } })
      .filter((path) => isTypeImport(path.node) === typeOnly)
      .forEach((path) => {
        const remaining = [];

        path.node.specifiers.forEach((specifier) => {
          if (
            specifier.type === 'ImportSpecifier' &&
            Object.prototype.hasOwnProperty.call(
              importMap,
              specifier.imported.name
            )
          ) {
            const targetName = importMap[specifier.imported.name];
            const localName = specifier.local?.name ?? specifier.imported.name;
            const newSpecifier =
              localName === targetName
                ? j.importSpecifier(j.identifier(targetName))
                : j.importSpecifier(
                    j.identifier(targetName),
                    j.identifier(localName)
                  );

            // Preserve inline `type` modifiers (`import { type X }`)
            newSpecifier.importKind = specifier.importKind;
            moved.push(newSpecifier);
            return;
          }

          remaining.push(specifier);
        });

        if (remaining.length === path.node.specifiers.length) {
          return;
        }

        path.node.specifiers = remaining;
        anchorPath = anchorPath ?? path;

        if (remaining.length === 0) {
          emptiedPaths.push(path);
        }
      });

    if (moved.length === 0) {
      return;
    }

    changed = true;

    const carbonReactImport = root
      .find(j.ImportDeclaration, { source: { value: CARBON_REACT_PATH } })
      .filter(
        (path) =>
          isTypeImport(path.node) === typeOnly &&
          path.node.specifiers.every((s) => s.type === 'ImportSpecifier')
      )
      .paths()[0];

    if (carbonReactImport) {
      carbonReactImport.node.specifiers = dedupeSpecifiers([
        ...carbonReactImport.node.specifiers,
        ...moved,
      ]);
      emptiedPaths.forEach((path) => j(path).remove());
      return;
    }

    if (emptiedPaths.includes(anchorPath)) {
      // Reuse the now-empty products import so the position in the file (and
      // any leading comments) is preserved.
      anchorPath.node.source = j.literal(CARBON_REACT_PATH);
      anchorPath.node.specifiers = dedupeSpecifiers(moved);
      emptiedPaths
        .filter((path) => path !== anchorPath)
        .forEach((path) => j(path).remove());
      return;
    }

    const newImport = j.importDeclaration(
      dedupeSpecifiers(moved),
      j.literal(CARBON_REACT_PATH)
    );
    newImport.importKind = typeOnly ? 'type' : 'value';
    j(anchorPath).insertAfter(newImport);
    emptiedPaths.forEach((path) => j(path).remove());
  });

  return changed;
}

module.exports = {
  addSelectMap,
  truncatedTextMap,
  tearsheetMap,
  coachmarkMap,
  releasedComponentsMap,
  moveImportsToCarbonReact,
};
