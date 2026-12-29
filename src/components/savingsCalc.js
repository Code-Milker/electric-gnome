import {
  BUILD_ADDON_ITEMS,
  SE_WI_CONSTANTS,
  TIERS,
} from '../data/catalog.js';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const num = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

function round1(val) {
  return Math.round(val * 10) / 10;
}

const CUSTOM_UNIT_RATES = {
  solarPerKw: 600,
  batteryPerKwhOffgrid: 240,
  batteryPerKwhCertified: 355,
  inverterPerKwOffgrid: 260,
  inverterPerKwCertified: 260,
};

const TIER_CUSTOM_PRESETS = {
  empty: { solarKw: 0, batteryKwh: 0, inverterKw: 0, addons: [] },
  dolly: { solarKw: 1.2, batteryKwh: 5.1, inverterKw: 3, addons: ['dollyFrame'] },
  'ev-solar': { solarKw: 4.4, batteryKwh: 15.4, inverterKw: 6.5, addons: ['evCircuit'] },
  homestead: { solarKw: 8.4, batteryKwh: 25.6, inverterKw: 12, addons: ['evCircuit', 'transferPanel'] },
  sovereign: { solarKw: 19.6, batteryKwh: 45, inverterKw: 19.2, addons: ['evCircuit', 'transferPanel', 'coldKit'] },
  'arcane-ultra': { solarKw: 24, batteryKwh: 76.8, inverterKw: 28, addons: ['evCircuit', 'transferPanel', 'coldKit'] },
};

function closestTierIdForKw(solarKw, batteryKwh) {
  if (solarKw > 20.5 || batteryKwh >= 60) return 'arcane-ultra';
  if (solarKw >= 14 || batteryKwh >= 36) return 'sovereign';
  if (solarKw >= 6.5 || batteryKwh >= 20) return 'homestead';
  if (solarKw >= 2.5 || batteryKwh >= 10) return 'ev-solar';
  return 'dolly';
}

export function initSavingsCalculator({ onSendToPlanner, onStateChange }) {
  const modeTabs = document.getElementById('calc-mode-tabs');
  const packagePanel = document.getElementById('calc-package-panel');
  const itemsPanel = document.getElementById('calc-items-panel');
  const tierGroup = document.getElementById('calc-tier-group');
  const presetRow = document.getElementById('calc-preset-row');
  const stepperList = document.getElementById('calc-stepper-list');
  const addonList = document.getElementById('calc-addon-list');
  const customTotalsEl = document.getElementById('calc-custom-totals');
  const trackGroup = document.getElementById('calc-track-group');
  const billInput = document.getElementById('calc-bill');
  const billReadout = document.getElementById('calc-bill-readout');
  const milesInput = document.getElementById('calc-miles');
  const milesReadout = document.getElementById('calc-miles-readout');
  const gasToggle = document.getElementById('calc-replace-gas');
  const resultsEl = document.getElementById('calc-results');

  if (!tierGroup || !trackGroup || !billInput || !milesInput || !resultsEl) return null;

  const state = {
    mode: 'package', // 'package' | 'items'
    tierId: 'ev-solar',
    track: 'certified',
    monthlyBill: Number(billInput.value) || 185,
    weeklyMiles: Number(milesInput.value) || 220,
    replacesGasCar: gasToggle ? gasToggle.checked : true,
    includeInstall: true,
    customSolarKw: TIER_CUSTOM_PRESETS['ev-solar'].solarKw,
    customBatteryKwh: TIER_CUSTOM_PRESETS['ev-solar'].batteryKwh,
    customInverterKw: TIER_CUSTOM_PRESETS['ev-solar'].inverterKw,
    addons: new Set(TIER_CUSTOM_PRESETS['ev-solar'].addons),
  };

  function loadPresetIntoItems(presetId) {
    const preset = TIER_CUSTOM_PRESETS[presetId] || TIER_CUSTOM_PRESETS['ev-solar'];
    state.customSolarKw = preset.solarKw;
    state.customBatteryKwh = preset.batteryKwh;
    state.customInverterKw = preset.inverterKw;
    state.addons = new Set(preset.addons || []);
  }

  function setMode(nextMode) {
    state.mode = nextMode === 'items' ? 'items' : 'package';
    if (modeTabs) {
      modeTabs.querySelectorAll('[data-calc-mode]').forEach((btn) => {
        const active = btn.dataset.calcMode === state.mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    if (packagePanel) packagePanel.classList.toggle('is-hidden', state.mode !== 'package');
    if (itemsPanel) itemsPanel.classList.toggle('is-hidden', state.mode !== 'items');
    renderItemsBuilder();
    renderResults();
  }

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

  function syncCustomSpecLabels() {
    const batRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.batteryPerKwhCertified
        : CUSTOM_UNIT_RATES.batteryPerKwhOffgrid;
    const invRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.inverterPerKwCertified
        : CUSTOM_UNIT_RATES.inverterPerKwOffgrid;

    const solarPriceEl = document.getElementById('custom-solar-price');
    const batPriceEl = document.getElementById('custom-battery-price');
    const invPriceEl = document.getElementById('custom-inverter-price');
    const batBricksEl = document.getElementById('custom-battery-bricks');

    if (solarPriceEl) {
      solarPriceEl.textContent = usd.format(Math.round(state.customSolarKw * CUSTOM_UNIT_RATES.solarPerKw));
    }
    if (batPriceEl) {
      batPriceEl.textContent = usd.format(Math.round(state.customBatteryKwh * batRate));
    }
    if (invPriceEl) {
      invPriceEl.textContent = usd.format(Math.round(state.customInverterKw * invRate));
    }
    if (batBricksEl) {
      const bricks = state.customBatteryKwh > 0 ? Math.max(1, Math.round(state.customBatteryKwh / 5.12)) : 0;
      batBricksEl.textContent = `${usd.format(batRate)}/kWh · ~${bricks}× 5.12 kWh 48V rack modules`;
    }
  }

  function renderItemsBuilder() {
    if (!presetRow || !stepperList || !addonList) return;

    const presets = [
      { id: 'empty', label: 'Clear All' },
      { id: 'dolly', label: 'Spark Cart' },
      { id: 'ev-solar', label: 'EV Solar' },
      { id: 'homestead', label: 'Homestead' },
      { id: 'sovereign', label: '20 kW Max' },
      { id: 'arcane-ultra', label: '24+ kW Ultra' },
    ];

    presetRow.innerHTML = presets
      .map(
        (p) => `<button type="button" class="calc-preset-chip" data-preset-id="${p.id}">${p.label}</button>`
      )
      .join('');

    const batRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.batteryPerKwhCertified
        : CUSTOM_UNIT_RATES.batteryPerKwhOffgrid;
    const invRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.inverterPerKwCertified
        : CUSTOM_UNIT_RATES.inverterPerKwOffgrid;
    const approxBricks =
      state.customBatteryKwh > 0 ? Math.max(1, Math.round(state.customBatteryKwh / 5.12)) : 0;

    stepperList.innerHTML = `
      <div class="custom-spec-card ${state.customSolarKw > 0 ? 'has-qty' : ''}">
        <div class="custom-spec-top">
          <div>
            <label for="custom-solar-num" class="custom-spec-title">Solar Array Size (kW)</label>
            <span class="custom-spec-sub">${usd.format(CUSTOM_UNIT_RATES.solarPerKw)}/kW · Bifacial panels, racking &amp; MC4 leads (type up to 200 kW)</span>
          </div>
          <div class="custom-spec-input-wrap">
            <span class="mono custom-spec-cost" id="custom-solar-price">${usd.format(Math.round(state.customSolarKw * CUSTOM_UNIT_RATES.solarPerKw))}</span>
            <div class="num-unit-box">
              <input type="number" id="custom-solar-num" data-spec-num="solar" min="0" max="200" step="0.5" value="${state.customSolarKw}" />
              <span class="mono">kW</span>
            </div>
          </div>
        </div>
        <input type="range" id="custom-solar-range" data-spec-range="solar" min="0" max="60" step="0.5" value="${Math.min(60, state.customSolarKw)}" aria-label="Solar array kilowatts" />
        <div class="range-scale">
          <span>0 kW</span>
          <span>20 kW WI Cap</span>
          <span>60+ kW (type higher)</span>
        </div>
      </div>

      <div class="custom-spec-card ${state.customBatteryKwh > 0 ? 'has-qty' : ''}">
        <div class="custom-spec-top">
          <div>
            <label for="custom-battery-num" class="custom-spec-title">48V Battery Storage (kWh)</label>
            <span class="custom-spec-sub" id="custom-battery-bricks">${usd.format(batRate)}/kWh · ~${approxBricks}× 5.12 kWh 48V rack modules</span>
          </div>
          <div class="custom-spec-input-wrap">
            <span class="mono custom-spec-cost" id="custom-battery-price">${usd.format(Math.round(state.customBatteryKwh * batRate))}</span>
            <div class="num-unit-box">
              <input type="number" id="custom-battery-num" data-spec-num="battery" min="0" max="500" step="1" value="${state.customBatteryKwh}" />
              <span class="mono">kWh</span>
            </div>
          </div>
        </div>
        <input type="range" id="custom-battery-range" data-spec-range="battery" min="0" max="150" step="1" value="${Math.min(150, state.customBatteryKwh)}" aria-label="Battery storage kilowatt-hours" />
        <div class="range-scale">
          <span>0 kWh</span>
          <span>45 kWh Home</span>
          <span>150+ kWh Ultra</span>
        </div>
      </div>

      <div class="custom-spec-card ${state.customInverterKw > 0 ? 'has-qty' : ''}">
        <div class="custom-spec-top">
          <div>
            <label for="custom-inverter-num" class="custom-spec-title">Hybrid Inverter Output (kW)</label>
            <span class="custom-spec-sub">${usd.format(invRate)}/kW · Parallel-ready split-phase hybrid inverter capacity</span>
          </div>
          <div class="custom-spec-input-wrap">
            <span class="mono custom-spec-cost" id="custom-inverter-price">${usd.format(Math.round(state.customInverterKw * invRate))}</span>
            <div class="num-unit-box">
              <input type="number" id="custom-inverter-num" data-spec-num="inverter" min="0" max="200" step="0.5" value="${state.customInverterKw}" />
              <span class="mono">kW</span>
            </div>
          </div>
        </div>
        <input type="range" id="custom-inverter-range" data-spec-range="inverter" min="0" max="60" step="0.5" value="${Math.min(60, state.customInverterKw)}" aria-label="Hybrid inverter kilowatts" />
        <div class="range-scale">
          <span>0 kW</span>
          <span>12–20 kW Home</span>
          <span>60+ kW Microgrid</span>
        </div>
      </div>
    `;

    const installChecked = state.includeInstall;
    addonList.innerHTML =
      BUILD_ADDON_ITEMS.map((addon) => {
        const checked = state.addons.has(addon.id);
        return `
          <label class="item-addon-card ${checked ? 'is-checked' : ''}">
            <input type="checkbox" data-addon-id="${addon.id}" ${checked ? 'checked' : ''} />
            <span class="item-addon-text">
              <strong>${addon.name}</strong>
              <span class="mono">+${usd.format(addon.cost)}</span>
            </span>
          </label>
        `;
      }).join('') +
      `
        <label class="item-addon-card is-install-toggle ${installChecked ? 'is-checked' : ''}">
          <input type="checkbox" id="calc-include-install" ${installChecked ? 'checked' : ''} />
          <span class="item-addon-text">
            <strong>Include SE WI Craft Install, Copper BOS &amp; Permitting</strong>
            <span class="mono">${installChecked ? 'Full Turnkey-Modular Install' : 'Hardware-Only / Expansion Kit'}</span>
          </span>
        </label>
      `;
  }

  function computeEnergyAndSavings({
    solarKw,
    batteryKwh,
    baseCost,
    equipmentCost,
    rebateEligibleNow,
    tierId,
  }) {
    const wiSalesTaxSaved = Math.round(equipmentCost * SE_WI_CONSTANTS.wiSalesTaxRate);
    const focusRebate =
      rebateEligibleNow && solarKw >= 1.5
        ? Math.min(SE_WI_CONSTANTS.focusOnEnergyCap, Math.round(solarKw * SE_WI_CONSTANTS.focusOnEnergyPerKw))
        : 0;
    const netCost = Math.max(0, baseCost - focusRebate);

    // Portable dolly starter panels are deployed intermittently (~70% annual utilization vs. fixed mounts)
    const utilizationFactor = tierId === 'dolly' && state.mode === 'package' ? 0.7 : 1.0;
    const annualSolarKwh = Math.round(solarKw * SE_WI_CONSTANTS.wiSolarYieldPerKw * utilizationFactor);

    // Exclude We Energies fixed monthly customer + WI low-income fees ($18.15/mo) that grid-tied solar cannot erase
    const volumetricMonthlyBill = Math.max(0, state.monthlyBill - SE_WI_CONSTANTS.weEnergiesFixedMonthly);
    const annualHomeKwhNeeded = (volumetricMonthlyBill * 12) / SE_WI_CONSTANTS.weEnergiesRate2026;
    const annualMiles = state.weeklyMiles * 52;
    const annualEvKwhNeeded = annualMiles / SE_WI_CONSTANTS.evMilesPerKwh;

    // 12-month Milwaukee PVWatts seasonal simulation + We Energies monthly CGS-NM netting
    const deliveryEfficiency = rebateEligibleNow ? 0.96 : 0.9; // 96% grid-tied AC vs. 90% battery-buffered off-grid
    const solarWeights = SE_WI_CONSTANTS.wiMonthlySolarWeights;
    const loadWeights = SE_WI_CONSTANTS.wiMonthlyLoadWeights;

    let evSolarKwh = 0;
    let homeSolarKwh = 0;
    let surplusExportKwh = 0;

    if (annualSolarKwh > 0) {
      for (let m = 0; m < 12; m++) {
        let rem = annualSolarKwh * solarWeights[m] * deliveryEfficiency;
        const monthEvNeed = annualEvKwhNeeded / 12;
        const monthHomeNeed = annualHomeKwhNeeded * loadWeights[m];
        let mEv = 0;
        let mHome = 0;

        if (tierId === 'ev-solar' && state.mode === 'package') {
          mEv = Math.min(rem, monthEvNeed);
          rem -= mEv;
          mHome = Math.min(rem * 0.65, monthHomeNeed * 0.45);
          rem -= mHome;
        } else if (tierId === 'dolly' && state.mode === 'package') {
          mEv = Math.min(rem * 0.35, monthEvNeed);
          rem -= mEv;
          mHome = Math.min(rem, monthHomeNeed * 0.25);
          rem -= mHome;
        } else {
          mEv = Math.min(rem * 0.45, monthEvNeed);
          rem -= mEv;
          // Off-grid self-consumption is bounded by battery buffer without monthly grid net-metering
          const offgridMatchFactor = Math.min(0.92, 0.55 + batteryKwh / 80);
          const homeCap = rebateEligibleNow ? monthHomeNeed : monthHomeNeed * offgridMatchFactor;
          mHome = Math.min(rem, homeCap);
          rem -= mHome;
          if (rem > 0 && mEv < monthEvNeed) {
            const extraEv = Math.min(rem, monthEvNeed - mEv);
            mEv += extraEv;
            rem -= extraEv;
          }
        }

        evSolarKwh += mEv;
        homeSolarKwh += mHome;
        if (rebateEligibleNow) {
          surplusExportKwh += rem;
        }
      }
    }

    surplusExportKwh = Math.max(0, Math.round(surplusExportKwh));
    const exportCreditEligible = rebateEligibleNow && surplusExportKwh > 0;
    const year1ExportCredit = exportCreditEligible
      ? Math.round(surplusExportKwh * SE_WI_CONSTANTS.weEnergiesAvoidedExportRate)
      : 0;

    const solarEvMiles = Math.round(evSolarKwh * SE_WI_CONSTANTS.evMilesPerKwh);
    const evValuePerKwh = state.replacesGasCar
      ? (SE_WI_CONSTANTS.gasPricePerGallon / SE_WI_CONSTANTS.avgGasMpg) * SE_WI_CONSTANTS.evMilesPerKwh
      : SE_WI_CONSTANTS.weEnergiesRate2026;

    const year1EvSavings = Math.round(evSolarKwh * evValuePerKwh);
    // Conservative 5% TOU peak-shaving uplift on grid-tied systems with >= 20 kWh storage
    const effectiveHomeRate =
      rebateEligibleNow && batteryKwh >= 20
        ? SE_WI_CONSTANTS.weEnergiesRate2026 * 1.05
        : SE_WI_CONSTANTS.weEnergiesRate2026;
    const year1HomeSavings = Math.round(homeSolarKwh * effectiveHomeRate);
    const year1TotalSavings = year1EvSavings + year1HomeSavings + year1ExportCredit;

    const totalNeededKwh = Math.max(1, annualHomeKwhNeeded + annualEvKwhNeeded);
    const loadCoveragePct = Math.min(100, Math.round(((evSolarKwh + homeSolarKwh) / totalNeededKwh) * 100));

    let tenYearSavings = 0;
    let cumulative = 0;
    let paybackYears = null;
    if (year1TotalSavings > 0 && netCost > 0) {
      for (let yr = 1; yr <= 25; yr++) {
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
    }

    return {
      wiSalesTaxSaved,
      focusRebate,
      netCost,
      annualSolarKwh,
      solarEvMiles,
      year1EvSavings,
      year1HomeSavings,
      surplusExportKwh,
      year1ExportCredit,
      exportCreditEligible,
      year1TotalSavings,
      loadCoveragePct,
      tenYearSavings: Math.round(tenYearSavings),
      paybackYears: paybackYears || (year1TotalSavings > 0 ? '25+' : '—'),
    };
  }

  function computePackage() {
    const tier = TIERS.find((t) => t.id === state.tierId) || TIERS[1];
    const baseCost = state.track === 'certified' ? tier.priceCertified : tier.priceOffgrid;
    const rebateEligibleNow = state.track === 'certified' && tier.gridRebateEligible;

    const rawSolar = tier.solarKw * CUSTOM_UNIT_RATES.solarPerKw;
    const rawBat =
      tier.batteryKwh *
      (state.track === 'certified'
        ? CUSTOM_UNIT_RATES.batteryPerKwhCertified
        : CUSTOM_UNIT_RATES.batteryPerKwhOffgrid);
    const rawInv = tier.inverterKw * CUSTOM_UNIT_RATES.inverterPerKwOffgrid + 450;
    const rawInst = 300 + tier.solarKw * 180 + tier.batteryKwh * 15;
    const scale = baseCost / Math.max(1, rawSolar + rawBat + rawInv + rawInst);

    const solarShare = Math.round(rawSolar * scale);
    const batteryShare = Math.round(rawBat * scale);
    const inverterAndBosShare = Math.round(rawInv * scale);
    const installCost = Math.max(0, baseCost - solarShare - batteryShare - inverterAndBosShare);
    const equipmentCost = solarShare + batteryShare + inverterAndBosShare;

    const energy = computeEnergyAndSavings({
      solarKw: tier.solarKw,
      batteryKwh: tier.batteryKwh,
      baseCost,
      equipmentCost,
      rebateEligibleNow,
      tierId: tier.id,
    });

    const lineItems = [
      { label: `Bifacial solar array & racking (${tier.solarKw} kW${tier.isUltra ? '+' : ''})`, cost: solarShare },
      {
        label: `48V LiFePO4 battery bank (${tier.batteryKwh} kWh${tier.isUltra ? '+' : ''} · ${
          state.track === 'certified' ? 'UL-Cert' : 'Off-Grid'
        })`,
        cost: batteryShare,
      },
      { label: `Hybrid inverter (${tier.inverterKw} kW) & copper BOS`, cost: inverterAndBosShare },
      { label: 'SE WI craft install, commissioning & upgrade blueprint', cost: installCost },
    ];

    const futureRebateNote =
      !rebateEligibleNow && state.track === 'certified'
        ? `When you later tie this UL-certified system into We Energies, your upgraded array unlocks up to $2,400 in Focus on Energy rebates.`
        : state.track === 'offgrid'
          ? `Off-Grid track saves you ${usd.format(tier.priceCertified - tier.priceOffgrid)} up front versus certified batteries while staying 100% utility-independent.`
          : `Includes estimated ${usd.format(energy.focusRebate)} Focus on Energy cash rebate (requires pre-install reservation).`;

    return {
      mode: 'package',
      tier,
      solarKw: tier.solarKw,
      batteryKwh: tier.batteryKwh,
      inverterKw: tier.inverterKw,
      baseCost,
      equipmentCost,
      installCost,
      lineItems,
      rebateEligibleNow,
      futureRebateNote,
      ...energy,
    };
  }

  function computeCustomItems() {
    const solarKw = round1(Math.max(0, state.customSolarKw));
    const batteryKwh = round1(Math.max(0, state.customBatteryKwh));
    const inverterKw = round1(Math.max(0, state.customInverterKw));

    const batRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.batteryPerKwhCertified
        : CUSTOM_UNIT_RATES.batteryPerKwhOffgrid;
    const invRate =
      state.track === 'certified'
        ? CUSTOM_UNIT_RATES.inverterPerKwCertified
        : CUSTOM_UNIT_RATES.inverterPerKwOffgrid;

    let equipmentCost = 0;
    const lineItems = [];
    const summaryParts = [];

    if (solarKw > 0) {
      const solarCost = Math.round(solarKw * CUSTOM_UNIT_RATES.solarPerKw);
      equipmentCost += solarCost;
      lineItems.push({ label: `Bifacial solar array & racking (${solarKw} kW)`, cost: solarCost });
      summaryParts.push(`${solarKw} kW Solar`);
    }

    if (batteryKwh > 0) {
      const batCost = Math.round(batteryKwh * batRate);
      equipmentCost += batCost;
      const trackTag = state.track === 'certified' ? 'UL-Cert' : 'Off-Grid';
      lineItems.push({ label: `48V LiFePO4 storage (${batteryKwh} kWh · ${trackTag})`, cost: batCost });
      summaryParts.push(`${batteryKwh} kWh ${trackTag} Battery`);
    }

    if (inverterKw > 0) {
      const invCost = Math.round(inverterKw * invRate);
      equipmentCost += invCost;
      lineItems.push({ label: `Hybrid inverter capacity (${inverterKw} kW)`, cost: invCost });
      summaryParts.push(`${inverterKw} kW Inverter`);
    }

    BUILD_ADDON_ITEMS.forEach((addon) => {
      if (!state.addons.has(addon.id)) return;
      equipmentCost += addon.cost;
      lineItems.push({
        label: addon.name,
        cost: addon.cost,
      });
      summaryParts.push(addon.name);
    });

    const hasAnything = equipmentCost > 0;
    const installCost =
      hasAnything && state.includeInstall
        ? Math.round(
            300 +
              solarKw * 180 +
              batteryKwh * 15 +
              (state.addons.has('transferPanel') ? 350 : 0) +
              (state.addons.has('carportStructure') ? 850 : 0)
          )
        : 0;

    if (installCost > 0) {
      lineItems.push({
        label: 'SE WI craft install, copper BOS & permitting',
        cost: installCost,
      });
    }

    const baseCost = equipmentCost + installCost;
    const rebateEligibleNow =
      state.track === 'certified' && state.includeInstall && solarKw >= 2.0 && inverterKw >= 5.0;

    const mappedTierId = closestTierIdForKw(solarKw, batteryKwh);
    const energy = computeEnergyAndSavings({
      solarKw,
      batteryKwh,
      baseCost,
      equipmentCost,
      rebateEligibleNow,
      tierId: mappedTierId,
    });

    const isUltraScale = solarKw > 20.5;
    const isExpansionOnly = hasAnything && solarKw === 0;

    let futureRebateNote = '';
    if (!hasAnything) {
      futureRebateNote = 'Dial in any Solar kW, Battery kWh, Inverter kW, or add-on on the left to calculate your build.';
    } else if (isExpansionOnly) {
      futureRebateNote =
        'Modular expansion build: every 48V battery brick, inverter, and add-on plugs straight into an existing Electric Gnome busbar.';
    } else if (!state.includeInstall) {
      futureRebateNote =
        'Hardware-only estimate shown. Focus on Energy cash rebates require a qualified SE Wisconsin grid-tied installation.';
    } else if (state.track === 'offgrid') {
      futureRebateNote =
        'Off-Grid Value Track selected — maximum LiFePO4 storage per dollar with zero utility interconnection queue.';
    } else if (rebateEligibleNow) {
      futureRebateNote = `Includes estimated ${usd.format(energy.focusRebate)} Focus on Energy cash rebate ($600/kW up to $2,400, requires pre-install reservation).`;
    } else {
      futureRebateNote =
        'Set Solar ≥ 2 kW and Hybrid Inverter ≥ 5 kW on the UL-Certified track to unlock Focus on Energy rebates.';
    }

    return {
      mode: 'items',
      mappedTierId,
      isUltraScale,
      isExpansionOnly,
      hasAnything,
      solarKw,
      batteryKwh,
      inverterKw,
      baseCost,
      equipmentCost,
      installCost,
      lineItems,
      summaryText: summaryParts.join(', '),
      rebateEligibleNow,
      futureRebateNote,
      ...energy,
    };
  }

  function renderResults() {
    billReadout.textContent = `${usd.format(state.monthlyBill)} / mo`;
    milesReadout.textContent = `${num.format(state.weeklyMiles)} mi / wk`;

    const trackLabel =
      state.track === 'certified' ? 'UL-Certified (Grid-Upgrade Ready)' : 'Off-Grid Value (Non-Certified LiFePO4)';

    if (state.mode === 'items') {
      const r = computeCustomItems();
      if (customTotalsEl) {
        customTotalsEl.textContent = `${r.solarKw} kW · ${r.batteryKwh} kWh · ${r.inverterKw} kW inv`;
      }

      if (onStateChange) {
        onStateChange({
          tierId: r.mappedTierId,
          tierName: `Custom Build (${r.solarKw} kW / ${r.batteryKwh} kWh)`,
          isCustomBuild: true,
          track: state.track,
          monthlyBill: state.monthlyBill,
          weeklyMiles: state.weeklyMiles,
          netCost: r.netCost,
          year1Savings: r.year1TotalSavings,
          customSummary: r.summaryText,
        });
      }

      if (!r.hasAnything) {
        resultsEl.innerHTML = `
          <div class="calc-res-header">
            <div class="calc-res-kicker">Build Items &amp; Custom kW/kWh · ${trackLabel}</div>
            <h3 class="calc-res-title">Dial In Any kW, kWh &amp; Build Items</h3>
            <p class="calc-res-outcome">Slide or type your exact Solar kW, 48V Battery kWh, Inverter kW, and add-ons on the left—or tap a quick-load preset to start from a full tier.</p>
          </div>
          <div class="calc-headline-numbers">
            <div class="calc-kpi">
              <span class="calc-kpi-label">Selected Build Cost</span>
              <span class="calc-kpi-val">$0</span>
            </div>
            <div class="calc-kpi is-accent">
              <span class="calc-kpi-label">System Capacity</span>
              <span class="calc-kpi-val">0 kW</span>
            </div>
          </div>
          <div class="calc-carry-callout">
            <strong>Tip:</strong> Want to price just an upgrade add-on (like +15 kWh of extra batteries or a 40 kW Ultra array)? Set any combination on the left for instant line-item pricing.
          </div>
        `;
        return;
      }

      const itemRowsHtml = r.lineItems
        .map(
          (li) => `
          <li>
            <span>${li.label}</span>
            <span class="val">${usd.format(li.cost)}</span>
          </li>
        `
        )
        .join('');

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

      const energyRowsHtml = r.isExpansionOnly
        ? `
          <li>
            <span>Build type</span>
            <span class="val is-credit">Modular Expansion / Storage Add-On</span>
          </li>
        `
        : `
          <li>
            <span>Est. SE Wisconsin solar production</span>
            <span class="val">${num.format(r.annualSolarKwh)} kWh / yr</span>
          </li>
          <li>
            <span>Solar EV driving offset (${num.format(r.solarEvMiles)} mi/yr)</span>
            <span class="val is-credit">${usd.format(r.year1EvSavings)} / yr</span>
          </li>
          <li>
            <span>We Energies bill offset (@ 19.6¢/kWh volumetric)</span>
            <span class="val is-credit">${usd.format(r.year1HomeSavings)} / yr</span>
          </li>
          ${surplusRow}
          <li>
            <span>10-yr projected savings (4.0%/yr rate escalation)</span>
            <span class="val is-credit">${usd.format(r.tenYearSavings)}</span>
          </li>
          <li>
            <span>Estimated simple payback</span>
            <span class="val">${r.paybackYears} yrs</span>
          </li>
        `;

      resultsEl.innerHTML = `
        <div class="calc-res-header">
          <div class="calc-res-kicker">Build Items &amp; Custom Sizing · ${trackLabel}</div>
          <h3 class="calc-res-title">${r.solarKw} kW Solar · ${r.batteryKwh} kWh Storage${r.isUltraScale ? ' · ULTRA SCALE' : ''}</h3>
          <p class="calc-res-outcome">
            <strong>${r.isExpansionOnly ? 'Modular Expansion:' : 'Custom Output:'}</strong>
            ${
              r.isExpansionOnly
                ? `${r.batteryKwh} kWh / ${r.inverterKw} kW hardware stack — bolts straight onto your 48V bus.`
                : `Offsets ~${r.loadCoveragePct}% of your dialed-in home + EV energy (${
                    state.includeInstall ? 'installed in SE WI' : 'hardware-only kit'
                  }).`
            }
          </p>
        </div>

        <div class="calc-headline-numbers">
          <div class="calc-kpi">
            <span class="calc-kpi-label">${state.includeInstall ? 'Est. Net Installed Cost' : 'Est. Hardware-Only Cost'}</span>
            <span class="calc-kpi-val">${usd.format(r.netCost)}</span>
          </div>
          <div class="calc-kpi is-accent">
            <span class="calc-kpi-label">${r.isExpansionOnly ? 'Storage Added' : 'Est. Year-1 Savings'}</span>
            <span class="calc-kpi-val">${r.isExpansionOnly ? `${r.batteryKwh} kWh` : `${usd.format(r.year1TotalSavings)}/yr`}</span>
          </div>
        </div>

        <div class="calc-ledger-section-title">Itemized Build Cost Breakdown</div>
        <ul class="calc-ledger">
          ${itemRowsHtml}
          <li>
            <span>WI Focus on Energy rebate (2026)</span>
            <span class="val ${r.focusRebate > 0 ? 'is-credit' : ''}">${
              r.focusRebate > 0 ? `−${usd.format(r.focusRebate)}` : '$0'
            }</span>
          </li>
          <li>
            <span>WI 5.5% sales tax avoided on solar hardware</span>
            <span class="val is-credit">Saved ${usd.format(r.wiSalesTaxSaved)}</span>
          </li>
          ${energyRowsHtml}
        </ul>

        <div class="calc-carry-callout">
          <strong>100% Modular Line-Item Pricing:</strong> ${r.futureRebateNote}
        </div>

        <button type="button" class="btn btn-primary" id="calc-to-planner-btn" style="width: 100%;">
          Step 05: Lock Custom Build Into Build Sheet →
        </button>

        <p class="calc-disclaimer">
          12-month Milwaukee PVWatts seasonal model (1,220 kWh/kW/yr) using 2026 We Energies Rg-1 volumetric rate ($0.1959/kWh, excluding $18.15/mo fixed utility fees), CGS-NM monthly netting ($0.03636/kWh excess credit), 4.0%/yr escalation, 3.2 mi/kWh WI 4-season EV efficiency, and 2026 Focus on Energy rebate ($600/kW up to $2,400; pre-install reservation required). Exact quote confirmed on site.
        </p>
      `;

      const sendBtn = document.getElementById('calc-to-planner-btn');
      if (sendBtn && onSendToPlanner) {
        sendBtn.addEventListener('click', () => {
          onSendToPlanner({
            tierId: r.mappedTierId,
            track: state.track,
            monthlyBill: state.monthlyBill,
            weeklyMiles: state.weeklyMiles,
            netCost: r.netCost,
            year1Savings: r.year1TotalSavings,
            customSummary: `${r.summaryText}${state.includeInstall ? ' + SE WI Pro Install' : ' (Hardware-Only)'}`,
          });
          const planner = document.getElementById('planner');
          if (planner) planner.scrollIntoView({ behavior: 'smooth' });
        });
      }
      return;
    }

    // FULL PACKAGE MODE
    const r = computePackage();

    if (onStateChange) {
      onStateChange({
        tierId: state.tierId,
        tierName: `${r.tier.code} · ${r.tier.name}`,
        isCustomBuild: false,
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

    const pkgBreakdownRows = r.lineItems
      .map(
        (li) => `
        <li>
          <span>${li.label}</span>
          <span class="val">${usd.format(li.cost)}</span>
        </li>
      `
      )
      .join('');

    resultsEl.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-kicker">${r.tier.code} · Full Package · ${trackLabel}</div>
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

      <div class="calc-ledger-section-title">Full Package Line-Item Breakdown</div>
      <ul class="calc-ledger">
        ${pkgBreakdownRows}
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
          <span>We Energies bill offset (@ 19.6¢/kWh volumetric)</span>
          <span class="val is-credit">${usd.format(r.year1HomeSavings)} / yr</span>
        </li>
        ${surplusRow}
        <li>
          <span>10-yr projected savings (4.0%/yr rate escalation)</span>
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

      <div class="calc-result-actions">
        <button type="button" class="btn btn-secondary-light btn-sm" id="calc-customize-items-btn">
          ${r.tier.isUltra ? 'Dial Custom kW / kWh for Ultra →' : 'Customize kW, kWh & Build Items →'}
        </button>
        <button type="button" class="btn btn-primary" id="calc-to-planner-btn">
          Step 05: Lock Into Your Build Sheet →
        </button>
      </div>

      <p class="calc-disclaimer">
        12-month Milwaukee PVWatts seasonal model (1,220 kWh/kW/yr) using 2026 We Energies Rg-1 volumetric rate ($0.1959/kWh, excluding $18.15/mo fixed utility fees), CGS-NM monthly netting ($0.03636/kWh excess credit), 4.0%/yr escalation, 3.2 mi/kWh WI 4-season EV efficiency, $3.25/gal gasoline @ 27 MPG, and 2026 Focus on Energy rebate ($600/kW up to $2,400; pre-install reservation required). Exact pricing confirmed on site.
      </p>
    `;

    const customizeBtn = document.getElementById('calc-customize-items-btn');
    if (customizeBtn) {
      customizeBtn.addEventListener('click', () => {
        loadPresetIntoItems(state.tierId);
        setMode('items');
      });
    }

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

  if (modeTabs) {
    modeTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-calc-mode]');
      if (!btn) return;
      setMode(btn.dataset.calcMode);
    });
  }

  if (presetRow) {
    presetRow.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset-id]');
      if (!btn) return;
      loadPresetIntoItems(btn.dataset.presetId);
      renderItemsBuilder();
      renderResults();
    });
  }

  if (stepperList) {
    stepperList.addEventListener('input', (e) => {
      const el = e.target;
      const rangeKey = el.dataset?.specRange;
      const numKey = el.dataset?.specNum;
      if (!rangeKey && !numKey) return;

      const raw = Number(el.value);
      const val = Number.isFinite(raw) ? Math.max(0, raw) : 0;

      if (rangeKey === 'solar' || numKey === 'solar') {
        state.customSolarKw = Math.min(200, val);
        const numInput = document.getElementById('custom-solar-num');
        const rngInput = document.getElementById('custom-solar-range');
        if (rangeKey && numInput) numInput.value = state.customSolarKw;
        if (numKey && rngInput) rngInput.value = Math.min(60, state.customSolarKw);
      } else if (rangeKey === 'battery' || numKey === 'battery') {
        state.customBatteryKwh = Math.min(500, val);
        const numInput = document.getElementById('custom-battery-num');
        const rngInput = document.getElementById('custom-battery-range');
        if (rangeKey && numInput) numInput.value = state.customBatteryKwh;
        if (numKey && rngInput) rngInput.value = Math.min(150, state.customBatteryKwh);
      } else if (rangeKey === 'inverter' || numKey === 'inverter') {
        state.customInverterKw = Math.min(200, val);
        const numInput = document.getElementById('custom-inverter-num');
        const rngInput = document.getElementById('custom-inverter-range');
        if (rangeKey && numInput) numInput.value = state.customInverterKw;
        if (numKey && rngInput) rngInput.value = Math.min(60, state.customInverterKw);
      }

      syncCustomSpecLabels();
      renderResults();
    });
  }

  if (addonList) {
    addonList.addEventListener('change', (e) => {
      const input = e.target;
      if (input.id === 'calc-include-install') {
        state.includeInstall = input.checked;
        renderItemsBuilder();
        renderResults();
        return;
      }
      if (input.dataset.addonId) {
        if (input.checked) state.addons.add(input.dataset.addonId);
        else state.addons.delete(input.dataset.addonId);
        renderItemsBuilder();
        renderResults();
      }
    });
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
    renderItemsBuilder();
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
  renderItemsBuilder();
  renderResults();

  return {
    setTier(tierId) {
      if (!TIERS.some((t) => t.id === tierId)) return;
      state.tierId = tierId;
      loadPresetIntoItems(tierId);
      renderTierButtons();
      renderItemsBuilder();
      renderResults();
    },
    setTrack(track) {
      if (track !== 'certified' && track !== 'offgrid') return;
      state.track = track;
      renderTrackButtons();
      renderItemsBuilder();
      renderResults();
    },
  };
}
