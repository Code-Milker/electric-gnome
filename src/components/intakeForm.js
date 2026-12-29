import { SE_WI_COUNTIES, TIERS } from '../data/catalog.js';

export function initIntakeForm() {
  const form = document.getElementById('planner-form');
  const countySelect = document.getElementById('planner-county');
  const tierSelect = document.getElementById('planner-tier');
  const trackSelect = document.getElementById('planner-track');
  const notesInput = document.getElementById('planner-notes');
  const outputBox = document.getElementById('planner-output');
  const outputPre = document.getElementById('planner-output-pre');
  const copyBtn = document.getElementById('planner-copy-btn');

  if (!form || !countySelect || !tierSelect || !trackSelect) return null;

  countySelect.innerHTML = SE_WI_COUNTIES.map(
    (county) => `<option value="${county}">${county}</option>`
  ).join('');

  tierSelect.innerHTML = TIERS.map(
    (t) => `<option value="${t.id}">${t.code} · ${t.name}</option>`
  ).join('');
  tierSelect.value = 'ev-solar';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const tier = TIERS.find((t) => t.id === data.get('tier')) || TIERS[1];
    const trackLabel =
      data.get('track') === 'certified'
        ? 'UL-Certified (UL 9540 / Grid-Tie Upgrade Ready)'
        : 'Off-Grid Value (Non-Certified LiFePO4)';

    const brief = [
      '=== ELECTRIC GNOME · SE WISCONSIN MODULAR BUILD SHEET ===',
      `Homeowner / Contact : ${data.get('name') || 'Not provided'}`,
      `Email / Phone       : ${data.get('contact') || 'Not provided'}`,
      `County              : ${data.get('county')}`,
      `Starting Package    : ${tier.code} — ${tier.name} (${tier.solarKw} kW / ${tier.batteryKwh} kWh)`,
      `Battery Track       : ${trackLabel}`,
      `Future Goal         : ${data.get('goal')}`,
      `Notes               : ${data.get('notes') || 'None'}`,
      '=========================================================',
    ].join('\n');

    if (outputPre && outputBox) {
      outputPre.textContent = brief;
      outputBox.classList.add('is-visible');
      outputBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  if (copyBtn && outputPre) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(outputPre.textContent);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied Build Sheet ✓';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      } catch {
        copyBtn.textContent = 'Select & Copy Text Above';
      }
    });
  }

  return {
    prefill({ tierId, track, monthlyBill, weeklyMiles, netCost, year1Savings }) {
      if (tierId) tierSelect.value = tierId;
      if (track) trackSelect.value = track;
      if (notesInput) {
        notesInput.value = `Configured via calculator: ~$${monthlyBill}/mo We Energies bill, ${weeklyMiles} mi/wk driving. Est. net system ~$${netCost.toLocaleString()}, est. Year-1 savings ~$${year1Savings.toLocaleString()}/yr.`;
      }
    },
  };
}
