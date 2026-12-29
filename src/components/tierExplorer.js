import { TIERS } from '../data/catalog.js';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function initTierExplorer({ onSelectForCalculator }) {
  const tabsEl = document.getElementById('tier-tabs');
  const stageEl = document.getElementById('tier-stage');
  const outcomesEl = document.getElementById('tier-outcomes-strip');
  if (!tabsEl || !stageEl) return null;

  let activeId = 'ev-solar';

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
          <span class="tier-tab-price">${tier.tabMeta || `From ${usd.format(tier.priceOffgrid)} · ${tier.solarKw} kW`}</span>
        </button>
      `;
    }).join('');
  }

  function renderStage() {
    const tier = TIERS.find((t) => t.id === activeId) || TIERS[0];
    const solarLabel = tier.solarDisplay || `${tier.solarKw} kW`;
    const batteryLabel = tier.batteryDisplay || `${tier.batteryKwh} kWh`;
    const inverterLabel = tier.inverterDisplay || `${tier.inverterKw} kW`;
    const priceLabel = tier.priceDisplay || `${usd.format(tier.priceOffgrid)} – ${usd.format(tier.priceCertified)}`;
    const priceSubLabel = tier.priceSubDisplay || 'Off-Grid vs. UL-Certified Battery Track';

    stageEl.innerHTML = `
      <div class="tier-media ${tier.isUltra ? 'is-ultra' : ''}">
        <div class="tier-bubble-header">
          <div class="tier-bubble-main">
            <div class="tier-bubble-title-group">
              <span class="mono tier-bubble-kicker">${tier.code} · ${tier.shortName}</span>
              <h3 class="tier-bubble-name">${tier.name}</h3>
            </div>
            <div class="tier-bubble-price-group">
              <span class="tier-bubble-price">${priceLabel}</span>
              <span class="tier-bubble-price-sub">${tier.isUltra ? 'Scale to ???' : 'Off-Grid – UL-Cert'}</span>
            </div>
          </div>
          <p class="tier-bubble-note">${tier.bubbleNote || tier.installNote}</p>
        </div>

        <img src="${tier.image}" alt="${tier.imageAlt}" loading="lazy" />

        <div class="tier-bottom-pills" aria-label="System hardware capacity">
          <span class="spec-chip is-primary">${tier.isUltra ? '24+ kW → ???' : `${tier.solarKw} kW Solar`}</span>
          <span class="spec-chip">${tier.isUltra ? '76.8+ kWh 48V' : `${tier.batteryKwh} kWh 48V`}</span>
          <span class="spec-chip">${tier.isUltra ? '28+ kW Inv' : `${tier.inverterKw} kW Inv`}</span>
        </div>
      </div>

      <div class="tier-body">
        <div>
          <div class="tier-outcome-box" style="margin-top: 0;">
            <div class="tier-outcome-head">
              <span class="tier-outcome-pill">${tier.outcomeBadge}</span>
              <span class="mono tier-outcome-role">${tier.gridRole}</span>
            </div>
            <p class="tier-outcome-gist"><strong>What to expect:</strong> ${tier.coverageGist}</p>
            <p class="tier-outcome-payback">${tier.paybackGist}</p>
          </div>

          <p class="tier-summary" style="margin-top: 1.05rem;">${tier.summary}</p>

          <div class="tier-columns" style="margin-top: 1.35rem;">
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

          <div class="tier-carry-box" style="margin-top: 1.35rem;">
            <div class="tier-carry-title">Modular Upgrade Bridge → ${tier.nextTierName}</div>
            <p class="tier-carry-text">${tier.carryForward}</p>
          </div>
        </div>

        <div class="tier-actions">
          <a href="#battery-tracks" class="btn btn-secondary-light btn-sm">Next Step: Battery Track →</a>
          <button type="button" class="btn btn-primary btn-sm" id="tier-to-calc-btn" data-tier-id="${tier.id}">
            Estimate in Calculator →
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

  function renderOutcomeStrip() {
    if (!outcomesEl) return;
    outcomesEl.innerHTML = TIERS.map((tier) => {
      const isActive = tier.id === activeId;
      return `
        <button
          type="button"
          class="outcome-card ${isActive ? 'is-active' : ''} ${tier.isUltra ? 'is-ultra' : ''}"
          data-outcome-tier="${tier.id}"
        >
          <span class="mono outcome-code">${tier.code} · ${tier.solarDisplay || `${tier.solarKw} kW`}</span>
          <strong class="outcome-title">${tier.outcomeBadge}</strong>
          <span class="outcome-desc">${tier.coverageGist}</span>
          <span class="mono outcome-role">${tier.gridRole}</span>
        </button>
      `;
    }).join('');
  }

  function selectTier(tierId) {
    if (!TIERS.some((t) => t.id === tierId)) return;
    activeId = tierId;
    renderTabs();
    renderStage();
    renderOutcomeStrip();
    if (onSelectForCalculator) {
      onSelectForCalculator(tierId);
    }
  }

  tabsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-tier-id]');
    if (!btn) return;
    selectTier(btn.dataset.tierId);
  });

  if (outcomesEl) {
    outcomesEl.addEventListener('click', (event) => {
      const card = event.target.closest('[data-outcome-tier]');
      if (!card) return;
      selectTier(card.dataset.outcomeTier);
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  renderTabs();
  renderStage();
  renderOutcomeStrip();

  return { selectTier };
}
