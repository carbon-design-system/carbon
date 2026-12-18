/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { fixture, html, expect, oneEvent } from '@open-wc/testing';
import '@carbon/web-components/es/components/feature-flags/index.js';
import '@carbon/web-components/es/components/tearsheet/index.js';

const prefix = 'cds';
const blockClass = `${prefix}--tearsheet`;
const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(resolve));

describe('cds-tearsheet', () => {
  it('renders', async () => {
    const el = await fixture(html`<cds-tearsheet></cds-tearsheet>`);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet');
  });

  it('reflects open attribute', async () => {
    const el = await fixture(html`<cds-tearsheet open></cds-tearsheet>`);
    expect(el.open).to.be.true;
  });

  it('reflects variant attribute', async () => {
    const el = await fixture(
      html`<cds-tearsheet variant="narrow"></cds-tearsheet>`
    );
    expect(el.variant).to.equal('narrow');
  });

  it('defaults to wide variant', async () => {
    const el = await fixture(html`<cds-tearsheet></cds-tearsheet>`);
    expect(el.variant).to.equal('wide');
  });

  it('closes on header close button click', async () => {
    const el = await fixture(html`
      <cds-tearsheet open>
        <cds-tearsheet-header></cds-tearsheet-header>
      </cds-tearsheet>
    `);
    const header = el.querySelector('cds-tearsheet-header');
    header.dispatchEvent(
      new CustomEvent(`${prefix}-tearsheet-header-close-button-clicked`, {
        bubbles: true,
        composed: true,
      })
    );
    expect(el.open).to.be.false;
  });
});

describe('cds-tearsheet-header-content', () => {
  it('renders title and slots', async () => {
    const el = await fixture(html`
      <cds-tearsheet-header-content title="Sample Title">
        <span slot="label">Sample Label</span>
        <span slot="description">Sample Description</span>
      </cds-tearsheet-header-content>
    `);
    expect(el).to.exist;
    expect(el.title).to.equal('Sample Title');
  });
});

describe('cds-tearsheet-navigation-bar', () => {
  it('renders navigation bar', async () => {
    const el = await fixture(html`
      <cds-tearsheet-navigation-bar></cds-tearsheet-navigation-bar>
    `);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-navigation-bar');
  });
});

describe('cds-tearsheet header action offset (v12)', () => {
  const offsetProperty = '--tearsheet-header-action-offset';

  const getOffset = () =>
    document.documentElement.style.getPropertyValue(offsetProperty);

  const renderTearsheet = (hideCloseButton = false) =>
    fixture(html`
      <feature-flags enable-v12-release>
        <cds-tearsheet open>
          <cds-tearsheet-header ?hide-close-button="${hideCloseButton}">
            <cds-tearsheet-header-content title="Title">
            </cds-tearsheet-header-content>
          </cds-tearsheet-header>
        </cds-tearsheet>
      </feature-flags>
    `);

  beforeEach(() => {
    document.documentElement.style.removeProperty(offsetProperty);
  });

  it('measures the rendered close button width after the first open', async () => {
    const el = await renderTearsheet();
    const content = el.querySelector('cds-tearsheet-header-content');
    await content.updateComplete;
    // The first measurement is deferred to the next frame so widths are
    // non-zero.
    await nextFrame();
    await nextFrame();

    const closeButton = content.shadowRoot.querySelector(
      `.${blockClass}__close-button`
    );
    expect(closeButton.offsetWidth).to.be.greaterThan(0);
    expect(getOffset()).to.equal(`${closeButton.offsetWidth + 8}px`);
  });

  it('does not include the close button when it is hidden', async () => {
    const el = await renderTearsheet(true);
    const content = el.querySelector('cds-tearsheet-header-content');
    await content.updateComplete;
    await nextFrame();
    await nextFrame();

    expect(content.shadowRoot.querySelector(`.${blockClass}__close-button`)).to
      .be.null;
    expect(getOffset()).to.equal('0px');
  });
});

describe('cds-tearsheet-header', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-header></cds-tearsheet-header>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-header');
  });
});

describe('cds-tearsheet-body', () => {
  it('renders', async () => {
    const el = await fixture(html`<cds-tearsheet-body></cds-tearsheet-body>`);
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-body');
  });
});

describe('cds-tearsheet-footer', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-footer></cds-tearsheet-footer>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-footer');
  });

  it('renders actions and button size', async () => {
    const actions = [
      { label: 'Cancel', kind: 'secondary' },
      { label: 'Submit', kind: 'primary' },
    ];
    const el = await fixture(
      html`<cds-tearsheet-footer
        .actions="${actions}"
        button-size="md"></cds-tearsheet-footer>`
    );
    expect(el.actions).to.deep.equal(actions);
    expect(el.buttonSize).to.equal('md');
  });
});

describe('cds-tearsheet-stack', () => {
  it('renders and reflects stack-step-size', async () => {
    const el = await fixture(
      html`<cds-tearsheet-stack stack-step-size="sm">
        <cds-tearsheet open></cds-tearsheet>
      </cds-tearsheet-stack>`
    );
    expect(el).to.exist;
    expect(el.stackStepSize).to.equal('sm');
  });
});

describe('cds-tearsheet-influencer', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-influencer></cds-tearsheet-influencer>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-influencer');
  });

  it('renders close button and handles close click in narrow tearsheet', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);

    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-influencer
          slot="influencer"
          influencer-panel-open
          close-icon-description="Close influencer">
          <p>Influencer content</p>
        </cds-tearsheet-influencer>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const influencer = ts.querySelector('cds-tearsheet-influencer');
    influencer.triggerElement = trigger;
    await influencer.updateComplete;

    const closeButton = influencer.shadowRoot.querySelector(
      `.${blockClass}__panel-close-button cds-icon-button`
    );
    expect(closeButton).to.exist;

    setTimeout(() => {
      closeButton.click();
    });

    const closeEvent = await oneEvent(
      influencer,
      `${prefix}-tearsheet-influencer-closed`
    );
    expect(closeEvent).to.exist;
    expect(influencer.influencerPanelOpen).to.be.false;

    trigger.remove();
  });

  it('closes on Escape key in narrow tearsheet and returns focus to trigger', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);

    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-influencer slot="influencer" influencer-panel-open>
          <p>Influencer content</p>
        </cds-tearsheet-influencer>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const influencer = ts.querySelector('cds-tearsheet-influencer');
    influencer.triggerElement = trigger;
    await influencer.updateComplete;

    setTimeout(() => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      });
      influencer.dispatchEvent(event);
    });

    await oneEvent(influencer, `${prefix}-tearsheet-influencer-closed`);
    expect(influencer.influencerPanelOpen).to.be.false;

    trigger.remove();
  });

  it('does not close on Escape if event is defaultPrevented', async () => {
    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-influencer slot="influencer" influencer-panel-open>
          <p>Influencer content</p>
        </cds-tearsheet-influencer>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const influencer = ts.querySelector('cds-tearsheet-influencer');
    await influencer.updateComplete;

    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    event.preventDefault();
    influencer.dispatchEvent(event);

    expect(influencer.influencerPanelOpen).to.be.true;
  });
});

describe('cds-tearsheet-summary-content', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-summary-content></cds-tearsheet-summary-content>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-summary-content');
  });

  it('renders close button and handles close click in narrow tearsheet', async () => {
    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
          <cds-tearsheet-summary-content
            slot="summary-content"
            summary-panel-open
            close-icon-description="Close summary">
            <p>Summary content</p>
          </cds-tearsheet-summary-content>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const summary = ts.querySelector('cds-tearsheet-summary-content');
    await summary.updateComplete;

    const closeButton = summary.shadowRoot.querySelector(
      `.${blockClass}__panel-close-button cds-icon-button`
    );
    expect(closeButton).to.exist;

    setTimeout(() => {
      closeButton.click();
    });

    const closeEvent = await oneEvent(
      summary,
      `${prefix}-tearsheet-summary-closed`
    );
    expect(closeEvent).to.exist;
    expect(summary.summaryPanelOpen).to.be.false;
  });

  it('closes on Escape key in narrow tearsheet', async () => {
    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
          <cds-tearsheet-summary-content
            slot="summary-content"
            summary-panel-open>
            <p>Summary content</p>
          </cds-tearsheet-summary-content>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const summary = ts.querySelector('cds-tearsheet-summary-content');
    await summary.updateComplete;

    setTimeout(() => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      });
      summary.dispatchEvent(event);
    });

    await oneEvent(summary, `${prefix}-tearsheet-summary-closed`);
    expect(summary.summaryPanelOpen).to.be.false;
  });

  it('reflects is-flush attribute', async () => {
    const el = await fixture(
      html`<cds-tearsheet-summary-content
        is-flush></cds-tearsheet-summary-content>`
    );
    expect(el.isFlush).to.be.true;
  });
});

describe('cds-tearsheet mobile panel hasOpenPanel and inert state', () => {
  it('sets inert and aria-hidden on main content when panel is open and clears when closed', async () => {
    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-influencer slot="influencer" influencer-panel-open>
          <p>Influencer</p>
        </cds-tearsheet-influencer>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const body = ts.querySelector('cds-tearsheet-body');
    const influencer = ts.querySelector('cds-tearsheet-influencer');
    await influencer.updateComplete;
    await body.updateComplete;

    const mainContentLayer = body.shadowRoot.querySelector(
      `.${blockClass}__main-content`
    );
    expect(mainContentLayer.hasAttribute('inert')).to.be.true;
    expect(mainContentLayer.getAttribute('aria-hidden')).to.equal('true');

    // Close panel
    influencer.influencerPanelOpen = false;
    await influencer.updateComplete;
    await ts.updateComplete;
    await body.updateComplete;
    await nextFrame();

    const updatedLayer = body.shadowRoot.querySelector(
      `.${blockClass}__main-content`
    );
    expect(updatedLayer.hasAttribute('inert')).to.be.false;
    expect(updatedLayer.hasAttribute('aria-hidden')).to.be.false;
  });

  it('resets hasOpenPanel when panel element is disconnected while open', async () => {
    const ts = await fixture(html`
      <cds-tearsheet variant="narrow" open>
        <cds-tearsheet-influencer slot="influencer" influencer-panel-open>
          <p>Influencer</p>
        </cds-tearsheet-influencer>
        <cds-tearsheet-body>
          <div slot="main-content">Main content</div>
        </cds-tearsheet-body>
      </cds-tearsheet>
    `);

    const body = ts.querySelector('cds-tearsheet-body');
    const influencer = ts.querySelector('cds-tearsheet-influencer');
    await influencer.updateComplete;
    await body.updateComplete;

    const mainContentLayer = body.shadowRoot.querySelector(
      `.${blockClass}__main-content`
    );
    expect(mainContentLayer.hasAttribute('inert')).to.be.true;

    // Disconnect the open panel
    influencer.remove();
    await ts.updateComplete;
    await body.updateComplete;
    await nextFrame();

    const updatedLayer = body.shadowRoot.querySelector(
      `.${blockClass}__main-content`
    );
    expect(updatedLayer.hasAttribute('inert')).to.be.false;
    expect(updatedLayer.hasAttribute('aria-hidden')).to.be.false;
  });
});

describe('cds-tearsheet-influencer', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-influencer></cds-tearsheet-influencer>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-influencer');
  });
});

describe('cds-tearsheet-summary-content', () => {
  it('renders', async () => {
    const el = await fixture(
      html`<cds-tearsheet-summary-content></cds-tearsheet-summary-content>`
    );
    expect(el).to.exist;
    expect(el.tagName.toLowerCase()).to.equal('cds-tearsheet-summary-content');
  });
});
