/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @jest-environment node
 */

import { SassRenderer } from '@carbon/test-utils/scss';

const { render } = SassRenderer.create(__dirname);

const css = async (include) => {
  const { result } = await render(`
    @use '../index.scss' as motion;

    .surface {
      ${include}
    }
  `);
  return result.css;
};

describe('motion.hover-press', () => {
  it('paints the glow from the cursor and the pressed color over it', async () => {
    const out = await css(
      '@include motion.hover-press($hover: #0f62fe, $press: #002d9c);'
    );

    expect(out).toContain('--cds-motion-hover-x');
    expect(out).toContain('--cds-motion-press-x');
    // the press is the top layer
    expect(out.indexOf('#002d9c')).toBeLessThan(out.indexOf('#0f62fe'));
    expect(out).toContain('.surface[data-carbon-hover]');
  });

  it('sizes the glow from the element and grows it as the pointer arrives', async () => {
    const out = await css('@include motion.hover-press($hover: red);');

    expect(out).toContain(
      'var(--cds-motion-glow, 64px) * var(--cds-motion-hover-grow, 0.8)'
    );
    expect(out).toMatch(/\.surface\[data-carbon-hover\] \{[^}]*hover-grow: 1/);
  });

  it('eases the glow out over five stops', async () => {
    const out = await css('@include motion.hover-press($hover: red);');

    for (const stop of ['100%', '84.4%', '50%', '15.6%']) {
      expect(out).toContain(`var(--_hp-hover) * ${stop}`);
    }
    expect(out).toContain('transparent 100%');
  });

  it('uses the press color for the hover when none is given', async () => {
    const out = await css('@include motion.hover-press($hover: #0f62fe);');

    expect(out).not.toContain('#002d9c');
    expect(out.match(/#0f62fe/g)?.length).toBeGreaterThan(5);
  });

  it('opens the release from the press point, over the pressed color', async () => {
    const out = await css(
      '@include motion.hover-press($hover: red, $press: blue);'
    );

    expect(out).toContain('circle farthest-corner at var(--cds-motion-press-x');
    expect(out).toContain('var(--cds-motion-release-r)');
    expect(out).toContain('var(--cds-motion-soft, 16px)');
  });

  it('holds the pressed color flat and steps the hover back while pressed', async () => {
    const out = await css('@include motion.hover-press($hover: red);');

    expect(out).toMatch(
      /\.surface\[data-carbon-press\] \{\s*--cds-motion-press: 1;\s*--cds-motion-rehover: 0;/
    );
  });

  it('does not take the press of a surface it sits inside', async () => {
    const out = await css('@include motion.hover-press($hover: red);');

    expect(out).toMatch(
      /\.surface \{\s*--cds-motion-press: 0;\s*--cds-motion-rehover: 1;\s*--cds-motion-release-r: 0px;/
    );
  });

  it('arrives in fast-02 and leaves in fast-01', async () => {
    const out = await css('@include motion.hover-press($hover: red);');
    const arrive = out.slice(out.indexOf('.surface[data-carbon-hover]'));

    expect(arrive).toContain('--cds-motion-hover-alpha 120ms');
    expect(out.slice(0, out.indexOf('.surface[data-carbon-hover]'))).toContain(
      '--cds-motion-hover-alpha 80ms'
    );
    expect(out).toContain('--cds-motion-hover-grow 220ms');
  });

  it('resolves timing from the motion tokens', async () => {
    const out = await css(
      '@include motion.hover-press($hover: red, $duration: slow-01, $duration-out: fast-00);'
    );

    expect(out).toContain('--cds-motion-hover-alpha 400ms');
    expect(out).toContain('--cds-motion-hover-alpha 40ms');
    expect(out).toContain('cubic-bezier(0.4, 0, 0.2, 1)');
  });

  it('takes its easing as an input', async () => {
    const out = await css(`
      @include motion.hover-press(
        $hover: red,
        $easing: (name: entrance, mode: expressive)
      );
    `);

    expect(out).toContain('cubic-bezier(0, 0, 0, 1)');
    expect(out).not.toContain(
      '--cds-motion-hover-alpha 120ms cubic-bezier(0.4, 0, 0.2, 1)'
    );
  });

  it('applies hover only where a device can hover', async () => {
    const out = await css('@include motion.hover-press($hover: red);');
    const media = out.slice(out.indexOf('@media (any-hover: hover)'));

    expect(media).toContain('--cds-motion-hover-alpha: 1');
    expect(
      out.slice(0, out.indexOf('@media (any-hover: hover)'))
    ).not.toContain('--cds-motion-hover-alpha: 1');
  });

  it('paints another part when asked', async () => {
    const out = await css(
      "@include motion.hover-press($hover: red, $part: '::after');"
    );

    expect(out).toContain('.surface::after {');
    expect(out).toContain('.surface[data-carbon-hover]::after');
    // the held state is read from the element, which the part inherits
    expect(out).toContain('.surface[data-carbon-press] {');
  });

  it('keeps the transitions the part already has', async () => {
    const one = await css(
      '@include motion.hover-press($hover: red, $keep: (box-shadow 110ms ease));'
    );
    const two = await css(`
      @include motion.hover-press(
        $hover: red,
        $keep: (box-shadow 110ms ease, border-color 110ms ease)
      );
    `);

    expect(one).toContain(
      'transition: box-shadow 110ms ease, --cds-motion-hover-alpha 80ms'
    );
    expect(one).toContain(
      'transition: box-shadow 110ms ease, --cds-motion-hover-alpha 120ms'
    );
    expect(two).toContain(
      'transition: box-shadow 110ms ease, border-color 110ms ease, --cds-motion-hover-alpha 120ms'
    );
  });

  it('takes the 1ms floor for reduced motion and keeps the glow', async () => {
    const out = await css(
      '@include motion.hover-press($hover: #0f62fe, $press: #002d9c);'
    );
    const reduced = out.slice(
      out.indexOf('@media (prefers-reduced-motion: reduce)')
    );

    expect(reduced).toContain('transition-duration: 1ms');
    // not replaced by a flat tint
    expect(reduced).not.toContain('linear-gradient');
  });

  it('removes the gradients for forced colors', async () => {
    const out = await css('@include motion.hover-press($hover: red);');
    const forced = out.slice(out.indexOf('@media (forced-colors: active)'));

    expect(forced).toContain('background-image: none');
    expect(forced).toContain('[data-carbon-hover]');
  });

  it('paints only the hover when $press is false', async () => {
    const out = await css(
      '@include motion.hover-press($hover: #0f62fe, $press: false);'
    );

    expect(out).toContain('--cds-motion-hover-x');
    expect(out).toContain('.surface[data-carbon-hover]');
    expect(out).not.toContain('--cds-motion-press-x');
    expect(out).not.toContain('data-carbon-press');
    expect(out).not.toContain('release-r)');
  });

  it('rejects an unknown duration token', async () => {
    await expect(
      css('@include motion.hover-press($hover: red, $duration: nope);')
    ).rejects.toThrow(/Unable to find duration `nope` for hover-press/);
    await expect(
      css('@include motion.hover-press($hover: red, $duration-out: nope);')
    ).rejects.toThrow(/Unable to find duration `nope` for hover-press/);
  });
});
