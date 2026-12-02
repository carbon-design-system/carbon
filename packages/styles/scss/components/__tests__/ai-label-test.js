/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @jest-environment node
 */

'use strict';

const postcss = require('postcss');
const { SassRenderer } = require('@carbon/test-utils/scss');

const { render } = SassRenderer.create(__dirname);

describe('scss/components/ai-label', () => {
  test.each([
    ['white', '#ffffff'],
    ['g10', '#ffffff'],
    ['g90', '#161616'],
    ['g100', '#161616'],
  ])(
    'uses the AI popover background for the caret in %s',
    async (theme, color) => {
      const { result } = await render(`
      @use '../../themes';
      @use '../../theme' with ($theme: themes.$${theme});
      @use '../ai-label';
    `);
      const backgrounds = {};

      postcss.parse(result.css.toString()).walkRules((rule) => {
        if (!rule.selector.includes('.cds--popover--bottom-start')) {
          return;
        }

        for (const pseudoElement of ['before', 'after']) {
          if (rule.selector.includes(`.cds--popover-caret::${pseudoElement}`)) {
            rule.walkDecls('background', (declaration) => {
              backgrounds[pseudoElement] = declaration.value;
            });
          }
        }
      });

      expect(backgrounds).toEqual({
        before: `var(--cds-ai-popover-background, ${color})`,
        after: `var(--cds-ai-popover-background, ${color})`,
      });
    }
  );

  test('guards shared AI Label and Slug hover selectors with any-hover media query', async () => {
    const { result } = await render(`
      @use '../ai-label';
    `);
    const guardedHoverRules = [];
    const unguardedHoverRules = [];

    postcss.parse(result.css.toString()).walkRules((rule) => {
      if (
        (rule.selector.includes('.cds--ai-label') ||
          rule.selector.includes('.cds--slug')) &&
        rule.selector.includes(':hover')
      ) {
        let parent = rule.parent;
        let isGuarded = false;

        while (parent) {
          if (
            parent.type === 'atrule' &&
            parent.name === 'media' &&
            parent.params.includes('(any-hover: hover)')
          ) {
            isGuarded = true;
            break;
          }

          parent = parent.parent;
        }

        if (isGuarded) {
          guardedHoverRules.push(rule);
        } else {
          unguardedHoverRules.push(rule);
        }
      }
    });

    expect(guardedHoverRules.length).toBeGreaterThan(0);
    expect(unguardedHoverRules.map((rule) => rule.selector)).toEqual([]);
  });

  test('gives the AI Label and Slug callout an opaque background in Windows HCM', async () => {
    const { result } = await render(`
      @use '../ai-label';
    `);
    const calloutRulesInHcm = [];

    postcss.parse(result.css.toString()).walkRules((rule) => {
      if (
        !rule.selector.includes('.cds--ai-label-content') &&
        !rule.selector.includes('.cds--slug-content')
      ) {
        return;
      }

      let parent = rule.parent;

      while (parent) {
        if (
          parent.type === 'atrule' &&
          parent.name === 'media' &&
          parent.params.includes('(forced-colors: active)')
        ) {
          calloutRulesInHcm.push(rule);
          break;
        }

        parent = parent.parent;
      }
    });

    expect(calloutRulesInHcm.length).toBeGreaterThan(0);
    expect(
      calloutRulesInHcm.some((rule) =>
        rule.some(
          (node) =>
            node.type === 'decl' &&
            node.prop === 'background-color' &&
            node.value === 'Canvas'
        )
      )
    ).toBe(true);
  });
});
