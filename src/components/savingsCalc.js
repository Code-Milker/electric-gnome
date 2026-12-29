import { SE_WI_CONSTANTS, TIERS } from '../data/catalog.js';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const num = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function initSavingsCalculator({ onSendToPlanner, onStateChange }) {
  const tierGroup = document.getElementById('calc-tier-group');
  const trackGroup = document.getElementById('calc-track-group');
  const billInput = document.getElementById('calc-bill');
  const billReadout = document.getElementById('calc-bill-readout');
  const milesInput = document.getElementById('calc-miles');
  const milesReadout = document.getElementById('calc-miles-readout');
  const gasToggle = document.getElementById('calc-replace-gas');
  const resultsEl = document.getElementById('calc-results');

  if (!tierGroup || !trackGroup || !billInput || !milesInput || !resultsEl) return null;

  const state = {
    tierId: 'ev-solar',
    track: 'certified',
    monthlyBill: Number(billInput.value) || 185,
    weeklyMiles: Number(milesInput.value) || 220,
    replacesGasCar: gasToggle ? gasToggle.checked : true,
  };

  function renderTierButtons() {
    tierGroup.innerHTML = TIERS.map(
      (tier) => `
      <button
        type="button"
        class="calc-option ${tier.id === state.tierId ? 'is-active' : ''}"
        data-calc-tier="${tier.id}"
      >
        <strong>${tier.name}</strong>
        <span>${tier.calcSubDisplay || `${tier.solarKw} kW · ${tier.batteryKwh} kWh`}</span>
      </button>
    `
    ).join('');
  }

  function renderTrackButtons() {
    const options = [
      {
        id: 'certified',
        label: 'UL-Certified Track',
        sub: 'Grid-tie & rebate ready',
      },
      {
        id: 'offgrid',
        label: 'Off-Grid Value Track',
        sub: 'Max kWh per dollar',
      },
    ];
    trackGroup.innerHTML = options
      .map(
        (opt) => `
      <button
        type="button"
        class="calc-option ${opt.id === state.track ? 'is-active' : ''}"
        data-calc-track="${opt.id}"
      >
        <strong>${opt.label}</strong>
        <span>${opt.sub}</span>
      </button>
    `
      )
      .join('');
  }

  function compute() {
    const tier = TIERS.find((t) => t.id === state.tierId) || TIERS[1];
    const baseCost = state.track === 'certified' ? tier.priceCertified : tier.priceOffgrid;

    // Wisconsin 100% solar equipment sales tax exemption (~68% of system cost is hardware)
    const equipmentPortion = baseCost * 0.68;
    const wiSalesTaxSaved = Math.round(equipmentPortion * SE_WI_CONSTANTS.wiSalesTaxRate);

    // Focus on Energy 2026 cash rebate ($600/kW up to $2,400) for grid-tied certified builds
    const rebateEligibleNow = state.track === 'certified' && tier.gridRebateEligible;
    const focusRebate = rebateEligibleNow
      ? Math.min(SE_WI_CONSTANTS.focusOnEnergyCap, Math.round(tier.solarKw * SE_WI_CONSTANTS.focusOnEnergyPerKw))
      : 0;

    const netCost = Math.max(0, baseCost - focusRebate);

    // Annual solar energy generated in SE Wisconsin (kWh)
    const annualSolarKwh = Math.round(tier.solarKw * SE_WI_CONSTANTS.wiSolarYieldPerKw);

    // EV & home energy demand
    const annualMiles = state.weeklyMiles * 52;
    const annualEvKwhNeeded = annualMiles / SE_WI_CONSTANTS.evMilesPerKwh;
    const annualHomeKwhNeeded = (state.monthlyBill * 12) / SE_WI_CONSTANTS.weEnergiesRate2026;

    let evSolarKwh = 0;
    let homeSolarKwh = 0;

    if (tier.id === 'ev-solar') {
      evSolarKwh = Math.min(annualSolarKwh, annualEvKwhNeeded);
      homeSolarKwh = Math.min(Math.max(0, annualSolarKwh - evSolarKwh) * 0.75, annualHomeKwhNeeded);
    } else if (tier.id === 'dolly') {
      evSolarKwh = Math.min(annualSolarKwh * 0.4, annualEvKwhNeeded);
      homeSolarKwh = Math.min(Math.max(0, annualSolarKwh - evSolarKwh), annualHomeKwhNeeded);
    } else {
      evSolarKwh = Math.min(annualSolarKwh * 0.45, annualEvKwhNeeded);
      homeSolarKwh = Math.min(Math.max(0, annualSolarKwh - evSolarKwh), annualHomeKwhNeeded);
    }

    // Any remaining surplus solar energy (especially on Residential Max 20 kW and Cyber Wizard Ultra >20 kW)
    const surplusExportKwh = Math.max(0, Math.round(annualSolarKwh - evSolarKwh - homeSolarKwh));
    const exportCreditEligible = state.track === 'certified' && tier.gridRebateEligible && surplusExportKwh > 0;
    const year1ExportCredit = exportCreditEligible
      ? Math.round(surplusExportKwh * SE_WI_CONSTANTS.weEnergiesAvoidedExportRate)
      : 0;

    // Value of EV solar miles (vs. gasoline if replacing gas car, else vs. We Energies rate)
    const solarEvMiles = evSolarKwh * SE_WI_CONSTANTS.evMilesPerKwh;
    const evValuePerKwh = state.replacesGasCar
      ? (SE_WI_CONSTANTS.gasPricePerGallon / SE_WI_CONSTANTS.avgGasMpg) * SE_WI_CONSTANTS.evMilesPerKwh
      : SE_WI_CONSTANTS.weEnergiesRate2026;

    const year1EvSavings = Math.round(evSolarKwh * evValuePerKwh);

    // Home savings value (includes modest TOU peak-shaving uplift for larger battery banks)
    const effectiveHomeRate =
      tier.batteryKwh >= 20 ? SE_WI_CONSTANTS.weEnergiesRate2026 * 1.12 : SE_WI_CONSTANTS.weEnergiesRate2026;
    const year1HomeSavings = Math.round(homeSolarKwh * effectiveHomeRate);

    const year1TotalSavings = year1EvSavings + year1HomeSavings + year1ExportCredit;

    // Coverage % of combined home + EV load
    const totalNeededKwh = Math.max(1, annualHomeKwhNeeded + annualEvKwhNeeded);
    const loadCoveragePct = Math.min(100, Math.round(((evSolarKwh + homeSolarKwh) / totalNeededKwh) * 100));

    // 10-year cumulative savings assuming 5.5%/yr utility & fuel inflation
    let tenYearSavings = 0;
    let cumulative = 0;
    let paybackYears = null;
    for (let yr = 1; yr <= 15; yr++) {
      const factor = Math.pow(1 + SE_WI_CONSTANTS.annualRateEscalation, yr - 1);
      const yrSave = year1TotalSavings * factor;
      cumulative += yrSave;
      if (yr <= 10) tenYearSavings += yrSave;
      if (paybackYears === null && cumulative >= netCost) {
        const prevCum = cumulative - yrSave;
        const frac = (netCost - prevCum) / Math.max(yrSave, 1);
        paybackYears = (yr - 1 + frac).toFixed(1);
      }
    }

    const futureRebateNote =
      !rebateEligibleNow && state.track === 'certified'
        ? `When you later tie this UL-certified system into We Energies, your upgraded array unlocks up to $2,400 in Focus on Energy rebates.`
        : state.track === 'offgrid'
          ? `Off-Grid track saves you ${usd.format(tier.priceCertified - tier.priceOffgrid)} up front versus certified batteries while staying 100% utility-independent.`
          : `Includes estimated ${usd.format(focusRebate)} Focus on Energy cash rebate (requires pre-install reservation).`;

    return {
      tier,
      baseCost,
      wiSalesTaxSaved,
      focusRebate,
      netCost,
      annualSolarKwh,
      solarEvMiles: Math.round(solarEvMiles),
      year1EvSavings,
      year1HomeSavings,
      surplusExportKwh,
      year1ExportCredit,
      exportCreditEligible,
      year1TotalSavings,
      loadCoveragePct,
      tenYearSavings: Math.round(tenYearSavings),
      paybackYears: paybackYears || '15+',
      futureRebateNote,
    };
  }

  function renderResults() {
    billReadout.textContent = `${usd.format(state.monthlyBill)} / mo`;
    milesReadout.textContent = `${num.format(state.weeklyMiles)} mi / wk`;

    const r = compute();
    const trackLabel =
      state.track === 'certified' ? 'UL-Certified (Grid-Upgrade Ready)' : 'Off-Grid Value (Non-Certified LiFePO4)';

    if (onStateChange) {
      onStateChange({
        tierId: state.tierId,
        tierName: `${r.tier.code} · ${r.tier.name}`,
        track: state.track,
        monthlyBill: state.monthlyBill,
        weeklyMiles: state.weeklyMiles,
        netCost: r.netCost,
        year1Savings: r.year1TotalSavings,
        outcomeBadge: r.tier.outcomeBadge,
      });
    }

    const surplusRow =
      r.surplusExportKwh > 250
        ? `
        <li>
          <span>Surplus power-user headroom (${num.format(r.surplusExportKwh)} kWh/yr)</span>
          <span class="val is-credit">${
            r.exportCreditEligible
              ? `+${usd.format(r.year1ExportCredit)}/yr export credit`
              : 'Ready for heat pump / 2nd EV / shop'
          }</span>
        </li>`
        : '';

    resultsEl.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-kicker">${r.tier.code} · ${trackLabel}</div>
        <h3 class="calc-res-title">${r.tier.name} Estimate</h3>
        <p class="calc-res-outcome"><strong>Plan Gist:</strong> ${r.tier.outcomeBadge} — offsets ~${r.loadCoveragePct}% of your dialed-in home + EV energy.</p>
      </div>

      <div class="calc-headline-numbers">
        <div class="calc-kpi">
          <span class="calc-kpi-label">${r.tier.isUltra ? 'Est. Starting Net Cost' : 'Est. Net Installed Cost'}</span>
          <span class="calc-kpi-val">${r.tier.isUltra ? `${usd.format(r.netCost)} – ???` : usd.format(r.netCost)}</span>
        </div>
        <div class="calc-kpi is-accent">
          <span class="calc-kpi-label">${r.tier.isUltra ? 'Est. Year-1 Savings (24 kW Base)' : 'Est. Year-1 Savings'}</span>
          <span class="calc-kpi-val">${usd.format(r.year1TotalSavings)}${r.tier.isUltra ? '+' : ''}/yr</span>
        </div>
      </div>

      <ul class="calc-ledger">
        <li>
          <span>${
            r.tier.isUltra
              ? `Starting baseline (${r.tier.solarKw} kW / ${r.tier.batteryKwh} kWh — scale as big as you want)`
              : `Base modular system (${r.tier.solarKw} kW / ${r.tier.batteryKwh} kWh)`
          }</span>
          <span class="val">${r.tier.isUltra ? `${usd.format(r.baseCost)} – ???` : usd.format(r.baseCost)}</span>
        </li>
        <li>
          <span>WI Focus on Energy rebate (2026)</span>
          <span class="val ${r.focusRebate > 0 ? 'is-credit' : ''}">${
            r.focusRebate > 0 ? `−${usd.format(r.focusRebate)}` : '$0 (Off-grid)'
          }</span>
        </li>
        <li>
          <span>WI 5.5% sales tax avoided on solar hardware</span>
          <span class="val is-credit">Saved ${usd.format(r.wiSalesTaxSaved)}</span>
        </li>
        <li>
          <span>Est. SE Wisconsin solar production</span>
          <span class="val">${num.format(r.annualSolarKwh)}${r.tier.isUltra ? '+' : ''} kWh / yr</span>
        </li>
        <li>
          <span>Solar EV driving offset (${num.format(r.solarEvMiles)} mi/yr)</span>
          <span class="val is-credit">${usd.format(r.year1EvSavings)} / yr</span>
        </li>
        <li>
          <span>We Energies bill offset (@ 19.3¢/kWh + peak shaving)</span>
          <span class="val is-credit">${usd.format(r.year1HomeSavings)} / yr</span>
        </li>
        ${surplusRow}
        <li>
          <span>10-yr projected savings (5.5%/yr rate escalation)</span>
          <span class="val is-credit">${usd.format(r.tenYearSavings)}</span>
        </li>
        <li>
          <span>Estimated simple payback</span>
          <span class="val">${r.paybackYears} yrs</span>
        </li>
      </ul>

      <div class="calc-carry-callout">
        <strong>Modular Upgrade Protection:</strong> 100% of your ${usd.format(r.baseCost)} ${r.tier.name} hardware carries forward into larger Electric Gnome tiers. ${r.futureRebateNote}
      </div>

      <button type="button" class="btn btn-primary" id="calc-to-planner-btn" style="width: 100%;">
        Step 05: Lock Into Your Build Sheet →
      </button>

      <p class="calc-disclaimer">
        Illustrative SE Wisconsin estimate based on 2026 We Energies Rg-1 energy charge ($0.1934/kWh), CGS-NM avoided-cost export baseline ($0.04/kWh), 1,220 kWh/kW/yr local solar yield, $3.25/gal gasoline vs. 27 MPG vehicle, and 2026 Focus on Energy terms ($600/kW up to $2,400; requires pre-install reservation). Exact pricing confirmed on site.
      </p>
    `;

    const sendBtn = document.getElementById('calc-to-planner-btn');
    if (sendBtn && onSendToPlanner) {
      sendBtn.addEventListener('click', () => {
        onSendToPlanner({
          tierId: state.tierId,
          track: state.track,
          monthlyBill: state.monthlyBill,
          weeklyMiles: state.weeklyMiles,
          netCost: r.netCost,
          year1Savings: r.year1TotalSavings,
        });
        const planner = document.getElementById('planner');
        if (planner) planner.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  tierGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-calc-tier]');
    if (!btn) return;
    state.tierId = btn.dataset.calcTier;
    renderTierButtons();
    renderResults();
  });

  trackGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-calc-track]');
    if (!btn) return;
    state.track = btn.dataset.calcTrack;
    renderTrackButtons();
    renderResults();
  });

  billInput.addEventListener('input', () => {
    state.monthlyBill = Number(billInput.value);
    renderResults();
  });

  milesInput.addEventListener('input', () => {
    state.weeklyMiles = Number(milesInput.value);
    renderResults();
  });

  if (gasToggle) {
    gasToggle.addEventListener('change', () => {
      state.replacesGasCar = gasToggle.checked;
      renderResults();
    });
  }

  renderTierButtons();
  renderTrackButtons();
  renderResults();

  return {
    setTier(tierId) {
      if (!TIERS.some((t) => t.id === tierId)) return;
      state.tierId = tierId;
      renderTierButtons();
      renderResults();
    },
    setTrack(track) {
      if (track !== 'certified' && track !== 'offgrid') return;
      state.track = track;
      renderTrackButtons();
      renderResults();
    },
  };
}
