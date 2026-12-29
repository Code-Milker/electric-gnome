import { TIERS } from '../data/catalog.js';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function initTierExplorer({ onSelectForCalculator }) {
  const tabsEl = document.getElementById('tier-tabs');
  const stageEl = document.getElementById('tier-stage');
  if (!tabsEl || !stageEl) return;

  let activeId = 'ev-solar'; // Lead on the signature Off-Grid EV Solar tier (all 4 one click away)

  function renderTabs() {
    tabsEl.innerHTML = TIERS.map((tier) => {
      const isActive = tier.id === activeId;
      return `
        <button
          type="button"
          class="tier-tab ${isActive ? 'is-active' : ''}"
          role="tab"
          id="tab-${tier.id}"
          aria-selected="${isActive}"
          aria-controls="tier-stage"
          data-tier-id="${tier.id}"
        >
          <span class="tier-tab-num">${tier.code}</span>
          <span class="tier-tab-name">${tier.name}</span>
          <span class="tier-tab-price">From ${usd.format(tier.priceOffgrid)} · ${tier.batteryKwh} kWh</span>
        </button>
      `;
    }).join('');
  }

  function renderStage() {
    const tier = TIERS.find((t) => t.id === activeId) || TIERS[0];
    stageEl.innerHTML = `
      <div class="tier-media">
        <img src="${tier.image}" alt="${tier.imageAlt}" loading="lazy" />
        <div class="tier-media-caption">
          <div class="tier-media-specs">
            <span>${tier.solarKw} kW SOLAR</span>
            <span>·</span>
            <span>${tier.batteryKwh} kWh 48V STORAGE</span>
            <span>·</span>
            <span>${tier.inverterKw} kW INVERTER</span>
          </div>
          <p class="tier-media-note">${tier.installNote}</p>
        </div>
      </div>

      <div class="tier-body">
        <div>
          <div class="tier-head-row">
            <div>
              <span class="eyebrow" style="margin-bottom: 0.45rem;">${tier.code} · ${tier.shortName}</span>
              <h3>${tier.name}</h3>
            </div>
            <div class="tier-price-block">
              <span class="tier-price-big">${usd.format(tier.priceOffgrid)} – ${usd.format(tier.priceCertified)}</span>
              <span class="tier-price-sub">Off-Grid vs. UL-Certified Battery Track</span>
            </div>
          </div>

          <p class="tier-summary" style="margin-top: 1.15rem;">${tier.summary}</p>

          <div class="tier-columns" style="margin-top: 1.45rem;">
            <div>
              <div class="tier-col-label">Modular Hardware Included</div>
              <ul class="tier-list">
                ${tier.included.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
            <div>
              <div class="tier-col-label">Built For</div>
              <ul class="tier-list">
                ${tier.bestFor.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="tier-carry-box" style="margin-top: 1.45rem;">
            <div class="tier-carry-title">Modular Upgrade Bridge → ${tier.nextTierName}</div>
            <p class="tier-carry-text">${tier.carryForward}</p>
          </div>
        </div>

        <div class="tier-actions">
          <a href="#battery-tracks" class="btn btn-secondary-light btn-sm">Compare Battery Tracks</a>
          <button type="button" class="btn btn-primary btn-sm" id="tier-to-calc-btn" data-tier-id="${tier.id}">
            Run ${tier.name} in Savings Calculator →
          </button>
        </div>
      </div>
    `;

    const calcBtn = document.getElementById('tier-to-calc-btn');
    if (calcBtn && onSelectForCalculator) {
      calcBtn.addEventListener('click', () => {
        onSelectForCalculator(tier.id);
        const calcSection = document.getElementById('calculator');
        if (calcSection) calcSection.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  tabsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-tier-id]');
    if (!btn) return;
    activeId = btn.dataset.tierId;
    renderTabs();
    renderStage();
  });

  renderTabs();
  renderStage();
}
