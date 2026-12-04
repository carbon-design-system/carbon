/**
 * Copyright IBM Corp. 2025, 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { expect, fixture, html } from '@open-wc/testing';
import { FeatureFlags } from '@carbon/web-components/es/packages/feature-flags/es/index.js';
import { isFeatureFlagEnabled } from '@carbon/web-components/es/components/feature-flags/index.js';
import '@carbon/web-components/es/components/modal/index.js';

describe('feature-flag', function () {
  it('should render', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element="true"
      ><div id="child"></div
    ></feature-flags>`;
    const el = await fixture(featureFlag);
    await expect(el).dom.to.equalSnapshot();
  });

  it('should add feature flag to child component', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element>
      <cds-modal id="child"></cds-modal>
    </feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(child).to.have.attribute('enable-dialog-element', '');
  });

  it('should remove feature flag from child component when disabled', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element>
      <cds-modal id="child"></cds-modal>
    </feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(child).to.have.attribute('enable-dialog-element', '');

    el.setAttribute('enable-dialog-element', 'false');
    await el.updateComplete;

    expect(child).not.to.have.attribute('enable-dialog-element');
  });

  it('should add feature flag to child components in nested scopes', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element>
      <feature-flags>
        <cds-modal id="child"></cds-modal>
      </feature-flags>
    </feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(child).to.have.attribute('enable-dialog-element', '');
  });

  it('should return true if feature is enabled', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element="true"
      ><div id="child"></div
    ></feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(child).to.exist;
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
  });

  it('should return true for boolean feature flag attributes', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element
      ><div id="child"></div
    ></feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(child).to.exist;
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
  });

  it('should return false if feature is disabled', async () => {
    const featureFlag = html`<feature-flags enable-dialog-element="false"
      ><div id="child"></div
    ></feature-flags>`;
    const el = await fixture(featureFlag);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.false;
  });

  it('should recognize multiple enabled flags', async () => {
    const el = await fixture(html`
      <feature-flags
        enable-dialog-element="true"
        enable-treeview-controllable="true">
        <div id="child"></div>
      </feature-flags>
    `);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
    expect(isFeatureFlagEnabled('enable-treeview-controllable', child)).to.be
      .true;
  });

  it('should inherit flags from parent feature-flags', async () => {
    const el = await fixture(html`
      <feature-flags enable-dialog-element="true">
        <feature-flags>
          <div id="child"></div>
        </feature-flags>
      </feature-flags>
    `);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
  });

  it('should override parent flag if child redefines it', async () => {
    const el = await fixture(html`
      <feature-flags enable-dialog-element="false">
        <feature-flags enable-dialog-element="true">
          <div id="child"></div>
        </feature-flags>
      </feature-flags>
    `);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
  });

  it('should return false for unknown flags', async () => {
    const el = await fixture(html`
      <feature-flags>
        <div id="child"></div>
      </feature-flags>
    `);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.false;
  });

  it('should update nested scope when a parent attribute changes', async () => {
    const el = await fixture(html`
      <feature-flags enable-dialog-element="false">
        <feature-flags>
          <div id="child"></div>
        </feature-flags>
      </feature-flags>
    `);
    const child = el.querySelector('#child');
    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.false;

    el.setAttribute('enable-dialog-element', 'true');
    await el.updateComplete;

    expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.true;
  });

  describe('notification', function () {
    let originalConsoleInfo;
    let infoCalls;

    beforeEach(() => {
      infoCalls = [];
      originalConsoleInfo = console.info;
      console.info = (...args) => {
        infoCalls.push(args.join(' '));
      };
    });

    afterEach(() => {
      console.info = originalConsoleInfo;
    });

    it('should call console.info when a v12 flag is available but not enabled', async () => {
      // Disable enable-v12-release on the wrapper so enable-v12-overflowmenu
      // is not implicitly enabled via the global scope.
      const el = await fixture(html`
        <feature-flags enable-v12-release="false">
          <div id="child"></div>
        </feature-flags>
      `);
      const child = el.querySelector('#child');
      isFeatureFlagEnabled('enable-v12-overflowmenu', child);
      expect(infoCalls.some((msg) => msg.includes('enable-v12-overflowmenu')))
        .to.be.true;
    });

    it('should not call console.info when a v12 flag is enabled', async () => {
      const el = await fixture(html`
        <feature-flags enable-v12-overflowmenu>
          <div id="child"></div>
        </feature-flags>
      `);
      const child = el.querySelector('#child');
      isFeatureFlagEnabled('enable-v12-overflowmenu', child);
      expect(infoCalls.some((msg) => msg.includes('enable-v12-overflowmenu')))
        .to.be.false;
    });

    it('should not call console.info for non-v12 flags', async () => {
      const el = await fixture(html`
        <feature-flags>
          <div id="child"></div>
        </feature-flags>
      `);
      const child = el.querySelector('#child');
      isFeatureFlagEnabled('enable-dialog-element', child);
      expect(infoCalls.length).to.equal(0);
    });
  });

  describe('each supported attribute', function () {
    // Turned on by the default-enabled enable-v12-release flag: every
    // enable-v12-* flag, plus enable-focus-wrap-without-sentinels.
    const v12Flags = [
      'enable-v12-tile-default-icons',
      'enable-v12-tile-radio-icons',
      'enable-v12-overflowmenu',
      'enable-v12-dynamic-floating-styles',
      'enable-v12-autoalign',
      'enable-focus-wrap-without-sentinels',
    ];

    const flags = [
      'enable-treeview-controllable',
      'enable-dialog-element',
      'enable-experimental-focus-wrap-without-sentinels',
    ];

    it('enable-v12-release should default to true', async () => {
      const el = await fixture(html`
        <feature-flags>
          <div id="child"></div>
        </feature-flags>
      `);
      const child = el.querySelector('#child');
      expect(isFeatureFlagEnabled('enable-v12-release', child)).to.be.true;
    });

    v12Flags.forEach((flag) => {
      it(`${flag} should default to true and enable when set after the v12 release flag is disabled`, async () => {
        const el = await fixture(html`
          <feature-flags>
            <div id="child"></div>
          </feature-flags>
        `);
        const child = el.querySelector('#child');
        expect(isFeatureFlagEnabled(flag, child)).to.be.true;

        el.setAttribute('enable-v12-release', 'false');
        await el.updateComplete;

        expect(isFeatureFlagEnabled(flag, child)).to.be.false;

        el.setAttribute(flag, '');
        await el.updateComplete;

        expect(isFeatureFlagEnabled(flag, child)).to.be.true;
      });
    });

    flags.forEach((flag) => {
      it(`${flag} should default to false and enable when set`, async () => {
        const el = await fixture(html`
          <feature-flags>
            <div id="child"></div>
          </feature-flags>
        `);
        // Explicitly disable the flag (and the v12 release flag) on the wrapper
        // so its local scope shadows the global scope, giving a baseline of false.
        el.setAttribute('enable-v12-release', 'false');
        el.setAttribute(flag, 'false');
        await el.updateComplete;
        const child = el.querySelector('#child');
        expect(isFeatureFlagEnabled(flag, child)).to.be.false;

        el.setAttribute(flag, '');
        await el.updateComplete;

        expect(isFeatureFlagEnabled(flag, child)).to.be.true;
      });
    });
  });

  describe('global scope fallback', function () {
    const originalEnabled = FeatureFlags.enabled;

    afterEach(() => {
      FeatureFlags.enabled = originalEnabled;
    });

    it('should return true when the flag is enabled on the global scope and there is no <feature-flags> ancestor', async () => {
      const el = await fixture(html`<div id="child"></div>`);
      FeatureFlags.enabled = () => true;
      expect(isFeatureFlagEnabled('enable-dialog-element', el)).to.be.true;
    });

    it('should prefer the nearest <feature-flags> ancestor over the global scope', async () => {
      FeatureFlags.enabled = () => true;
      const el = await fixture(html`
        <feature-flags enable-dialog-element="false">
          <div id="child"></div>
        </feature-flags>
      `);
      const child = el.querySelector('#child');
      expect(isFeatureFlagEnabled('enable-dialog-element', child)).to.be.false;
    });
  });
});
