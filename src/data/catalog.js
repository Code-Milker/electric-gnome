import dollyCartImg from '../assets/images/dolly-cart-fractal.jpg';
import evCanopyImg from '../assets/images/ev-solar-canopy.jpg';
import homesteadSaturnaliaImg from '../assets/images/homestead-saturnalia.jpg';
import fractalWoodlandImg from '../assets/images/fractal-gnome-woodland.jpg';
import ultraWizardImg from '../assets/images/ultra-cyber-wizard.jpg';

/**
 * Electric Gnome — Modular Solar Catalog & SE Wisconsin Economic Constants
 * Edit pricing, capacities, and utility constants here to update the entire site.
 */

export const SE_WI_CONSTANTS = {
  // We Energies 2026 Rg-1 all-in volumetric rate: $0.19342 energy + $0.00199 fuel + $0.00052 env = $0.19593/kWh
  weEnergiesRate2026: 0.1959,
  // We Energies fixed monthly fees solar cannot offset while grid-tied ($15.00 customer charge + $3.15 WI low-income fee)
  weEnergiesFixedMonthly: 18.15,
  // Approved PSC Docket 5-UR-112 increases (3.9% in 2027, 3.5% in 2028) -> conservative 4.0%/yr long-term escalation
  weEnergiesRate2027: 0.2035,
  weEnergiesPeakTOU: 0.3034,
  // We Energies 2026 CGS-NM flat avoided-energy export credit ($0.03636/kWh)
  weEnergiesAvoidedExportRate: 0.03636,
  annualRateEscalation: 0.04,
  // Southeast Wisconsin PVWatts TMY solar yield (Milwaukee/Waukesha avg ~1,220 kWh per kW DC/yr)
  wiSolarYieldPerKw: 1220,
  // 12-month Milwaukee PVWatts solar production distribution (Jan..Dec, sums to 1.000)
  wiMonthlySolarWeights: [0.044, 0.058, 0.088, 0.104, 0.12, 0.125, 0.126, 0.112, 0.091, 0.062, 0.039, 0.031],
  // Typical SE WI residential electric consumption profile (Jan..Dec, sums to 1.000)
  wiMonthlyLoadWeights: [0.088, 0.08, 0.078, 0.072, 0.076, 0.092, 0.104, 0.1, 0.082, 0.074, 0.074, 0.08],
  // Focus on Energy 2026 residential rebate: $600/kW DC up to $2,400 max (grid-tied qualified install; hits cap at 4 kW)
  focusOnEnergyPerKw: 600,
  focusOnEnergyCap: 2400,
  // Wisconsin 100% sales tax exemption on qualifying solar equipment (~5.5% avg SE WI rate)
  wiSalesTaxRate: 0.055,
  // EV vs. gas assumptions for 4-season SE Wisconsin driving
  gasPricePerGallon: 3.25,
  avgGasMpg: 27,
  evMilesPerKwh: 3.2,
};

export const TIERS = [
  {
    id: 'dolly',
    code: 'Tier 01',
    name: 'The Spark Cart',
    shortName: 'Dolly Cart Generator',
    tagline: 'Portable rolling modular solar power station built on a heavy-duty steel hand truck.',
    image: dollyCartImg,
    imageAlt: 'Electric Gnome rolling steel dolly cart solar battery generator in a Wisconsin forest',
    solarKw: 1.2,
    batteryKwh: 5.12,
    inverterKw: 3.0,
    priceOffgrid: 3250,
    priceCertified: 3950,
    installNote: 'Hand-built in SE WI · Ready to roll out of your garage on Day 1',
    bubbleNote: 'Roll-out 48V backup · Unbolts into wall rack later',
    gridRebateEligible: false,
    outcomeBadge: 'Storm Backup & Zero-Gas Utility',
    coverageGist: 'Covers emergency essentials (fridge, sump pump, furnace blower, Wi-Fi) + cordless shop power.',
    gridRole: 'Portable Off-Grid Starter',
    paybackGist: 'Replaces loud $1,500+ gas generators & fuel cans while serving as your first reusable 48V battery brick.',
    summary:
      'Ditch loud, smelly gas generators forever. The Spark Cart bolts a full-sized 48V 5.12 kWh LiFePO4 server-rack battery and 3 kW pure-sine hybrid inverter onto a pneumatic-tire steel dolly, paired with portable or ground-stand solar panels. Roll it to your workshop, keep your sump pump and fridge humming during winter ice storms, or trickle-charge an EV.',
    included: [
      '1× 5.12 kWh 48V LiFePO4 rack battery module',
      '3 kW / 120V pure-sine solar hybrid inverter + MPPT',
      '1.2 kW bifacial solar starter kit (folding or yard rack)',
      'Heavy-duty welded steel dolly w/ pneumatic all-terrain wheels',
      'Copper busbar distribution, breaker protection & 120V/30A RV outlets',
    ],
    bestFor: [
      'Silent storm backup (sump pump, fridge, furnace blower, Wi-Fi)',
      'Jobsite, detached shed, barn, or off-grid cabin power',
      'Renters or homeowners testing solar before a roof/carport install',
      'Emergency EV top-off without burning a drop of gasoline',
    ],
    carryForward:
      '100% Carry-Forward: When you step up to an EV Solar Setup or Whole-Home wall rack, we unbolt your exact 5.12 kWh 48V battery and solar panels straight off the dolly and slide them into your permanent stack. Zero stranded hardware.',
    nextTierName: 'The Woodland Charger (Off-Grid EV Solar)',
  },
  {
    id: 'ev-solar',
    code: 'Tier 02',
    name: 'The Woodland Charger',
    shortName: 'Off-Grid EV Solar Setup',
    tagline: 'Dedicated off-grid solar + battery bank wired directly into your Level 2 EV charger.',
    image: evCanopyImg,
    imageAlt: 'Timber and steel off-grid EV solar carport in Southeast Wisconsin charging an electric vehicle',
    solarKw: 4.4,
    batteryKwh: 15.36,
    inverterKw: 6.5,
    priceOffgrid: 9400,
    priceCertified: 11200,
    installNote: 'Zero utility interconnection red tape · Drives ~11,000–13,000 Wisconsin solar miles/year',
    bubbleNote: 'Zero utility red tape · ~11k–13k WI solar mi/yr',
    gridRebateEligible: false,
    outcomeBadge: 'Drive 80–90% of Miles on Sunshine',
    coverageGist: 'Expect to cover ~80–90% of a typical Wisconsin EV commute (~11,000–13,000 solar mi/yr)—saving ~$1,400–$1,800/yr vs. gasoline.',
    gridRole: 'Zero-Red-Tape Off-Grid Fueling',
    paybackGist: 'Fastest payback in the lineup (~6–7 yrs vs. gasoline) with zero utility permission queue or rate-hike exposure.',
    summary:
      'Turn sunshine directly into miles without waiting on utility paperwork or paying 19.6–30.3¢/kWh. A 4.4 kW solar array (garage roof, ground mount, or timber carport) charges 15.36 kWh of modular 48V storage all day, then dumps fast 240V Level 2 power into your EV when you pull in at night—plus an auxiliary outlet for workshop tools or outage backup.',
    included: [
      '4.4 kW bifacial solar array (garage roof, ground mount, or carport-ready)',
      '15.36 kWh modular 48V LiFePO4 battery bank (3× 5.12 kWh stack)',
      '6.5 kW split-phase 240V hybrid inverter (expandable in parallel)',
      'Dedicated 240V Level 2 EVSE circuit (up to 32A solar charging)',
      'Auxiliary 120V/240V backup sub-outlet for outages & garage loads',
    ],
    bestFor: [
      'EV drivers cutting ~$1,400–$1,800/yr in gasoline (or ~$800/yr in grid charging)',
      'Homeowners wanting fast install with zero We Energies permission delays',
      'Two-stage planners: start off-grid today, tie into home loads tomorrow',
      'Cutting household petroleum dependence immediately',
    ],
    carryForward:
      '100% Carry-Forward: Choose UL 9540 certified batteries now if you plan to tie into your main house panel and We Energies later—or choose high-value non-certified batteries if you plan to expand purely off-grid. Every panel, cable, and battery stays in service.',
    nextTierName: 'The Homestead Core (Critical Loads & Storm Hybrid)',
  },
  {
    id: 'homestead',
    code: 'Tier 03',
    name: 'The Homestead Core',
    shortName: 'Critical Loads Hybrid',
    tagline: 'Power your EV plus your home’s critical circuits—furnace, well, fridges, and office.',
    image: homesteadSaturnaliaImg,
    imageAlt: 'Three festive Saturnalia Electric Gnomes in glowing brass goggles celebrating winter solstice around a 5-module 48V solar battery stack, bifacial panels, and a warm lit Wisconsin timber homestead',
    solarKw: 8.4,
    batteryKwh: 25.6,
    inverterKw: 12.0,
    priceOffgrid: 17200,
    priceCertified: 19900,
    installNote: 'Automatic <10ms switchover · Eligible for Focus on Energy if grid-tied',
    bubbleNote: '<10ms storm backup · Focus on Energy eligible',
    gridRebateEligible: true,
    outcomeBadge: 'Slash 65–85% of Bills + Peak Shave',
    coverageGist: 'Expect to cover your EV plus 65–85% of a typical Wisconsin home electric bill—while dodging 30.1¢/kWh peaks.',
    gridRole: 'Peak-Shaving & Storm Autonomy',
    paybackGist: 'Unlocks the max $2,400 Focus on Energy cash rebate on the Certified track and shields you from multi-day blackouts.',
    summary:
      'Expand your existing array and stack up to 25.6 kWh of 48V batteries paired with a 12 kW split-phase hybrid inverter and critical-loads subpanel. Run your home’s essentials on sunshine day and night, shave We Energies 30¢/kWh peak rates, keep your EV fueled, and sail through multi-day Wisconsin blizzards without blinking.',
    included: [
      '8.4 kW high-efficiency bifacial solar array (cold-weather rated)',
      '25.6 kWh stackable 48V LiFePO4 battery cabinet (5× modules)',
      '12 kW split-phase 120/240V hybrid inverter w/ 200A pass-through',
      'Dedicated critical-loads transfer panel (furnace, well, fridge, EV, office)',
      'Smart load-shedding + We Energies Time-of-Use peak-shaving programming',
    ],
    bestFor: [
      'Cutting We Energies electric bills by 65–85% while keeping storm backup',
      'Homes transitioning from gas/oil to heat pumps, induction, and EVs',
      'Rural SE Wisconsin properties with well pumps & septic systems',
      'Ratepayers protecting themselves from AI data center rate hikes',
    ],
    carryForward:
      '100% Carry-Forward: Already own The Spark Cart or Woodland Charger? We credit 100% of your working panels and batteries right into The Homestead Core—you only pay for the new modules, inverter upgrade, and panel tie-in.',
    nextTierName: 'The Residential Max (20 kW Wisconsin Ceiling)',
  },
  {
    id: 'sovereign',
    code: 'Tier 04',
    name: 'The Residential Max',
    shortName: '20 kW Residential Cap',
    tagline: 'Maxes out Wisconsin’s streamlined ≤ 20 kW residential net-metering sweet spot.',
    image: fractalWoodlandImg,
    imageAlt: 'Electric Gnome calibrating a toroidal copper hybrid inverter surrounded by vibrant fractal energy',
    solarKw: 19.6,
    batteryKwh: 45.0,
    inverterKw: 19.2,
    priceOffgrid: 33800,
    priceCertified: 38600,
    installNote: 'Engineered right up to Wisconsin’s ≤ 20 kW Category 1 residential cap (zero standby fees)',
    bubbleNote: 'WI ≤ 20 kW residential cap · Zero standby fees',
    gridRebateEligible: true,
    outcomeBadge: 'Cover ~100% of Home + EVs + Heat Pumps',
    coverageGist: 'Expect to cover ~95–100%+ of an entire all-electric SE WI home, dual EVs, and heat pumps (~24,000 kWh/yr).',
    gridRole: 'Max-Cap Net-Metered Exporter',
    paybackGist: 'Captures max $2,400 Focus on Energy rebate + banks/credits summer net-excess exports under We Energies ≤ 20 kW rules with zero standby fees.',
    summary:
      'Hit the maximum residential envelope under Wisconsin PSC 119 / We Energies Category 1 (≤ 20 kW) rules—full streamlined residential net metering with zero standby charges and the maximum $2,400 Focus on Energy rebate. Run an entire 200A all-electric home, cold-climate heat pumps, dual EV chargers, and central A/C on sunshine, backed by 45 kWh of heated 48V storage.',
    included: [
      '19.6 kW bifacial solar array (snow-shedding tilt & winter albedo boost)',
      '45 kWh heated 48V LiFePO4 battery bank (9× rack modules)',
      '19.2 kW continuous split-phase hybrid inverter capacity (200A pass-through)',
      'Full 200A whole-home backup + smart circuit load orchestration',
      'Complete Wisconsin permitting, Focus on Energy reservation & We Energies ≤ 20 kW interconnect (Certified track)',
    ],
    bestFor: [
      'All-electric SE Wisconsin homes with cold-climate heat pumps & two EVs',
      'Maximizing streamlined We Energies ≤ 20 kW net metering & $2,400 cash rebates',
      'Eliminating electricity, gasoline, and propane/oil bills almost completely',
      'Whole-home storm autonomy with room to expand past 20 kW later',
    ],
    carryForward:
      'Zero Dead Ends: Every battery module, string, and inverter bus in The Residential Max is parallel-ready—if you ever add a heated shop, barn, guest house, or home compute cluster, you can bolt straight into Tier 05 Ultra.',
    nextTierName: 'The Cyber Wizard Ultra (Starts at 24 kW → ???)',
  },
  {
    id: 'arcane-ultra',
    code: 'Tier 05 · ULTRA',
    name: 'The Cyber Wizard Ultra',
    shortName: 'Starts at 24 kW — Scale to ???',
    tagline: 'Starting at 24 kW with no upper ceiling—scale as big as you want into a sovereign microgrid or grid-payback powerhouse.',
    image: ultraWizardImg,
    imageAlt: 'Cyber-wizard Electric Gnome in glowing emerald goggles conducting fractal energy above a triple-stack modular microgrid and solar array',
    solarKw: 24.0,
    solarDisplay: '24+ kW → ???',
    batteryKwh: 76.8,
    batteryDisplay: '76.8+ kWh → ???',
    inverterKw: 28.0,
    inverterDisplay: '28+ kW → ???',
    priceOffgrid: 47500,
    priceCertified: 54200,
    priceDisplay: '$47,500 – ???',
    priceSubDisplay: 'Starting at 24 kW · Scale as much as you want',
    tabMeta: 'From $47,500 · 24+ kW → ???',
    calcSubDisplay: 'Starts at 24 kW → ??? · Scale infinitely',
    installNote: 'Starts at 24 kW (> 20 kW Ultra Class) · Stack parallel towers as big as you want (40 kW, 60 kW, 100+ kW → ???)',
    bubbleNote: 'Starts at 24 kW · Scale to 40, 60, 100+ kW → ???',
    gridRebateEligible: true,
    isUltra: true,
    outcomeBadge: 'Grid Payback Power-User & Zero-Ceiling Scaling',
    coverageGist: 'Starts at 24 kW (~29,300+ kWh/yr) and scales as much as you want—wipe out massive estate/shop/compute bills AND export surplus power back to a tight grid.',
    gridRole: 'Power Producer / Future VPP Ready',
    paybackGist: 'Smart hedge as AI data centers drive +40% WI power demand: earn export credits today (We Energies CGS-NM / CGS-DS) and stay ready for high-value peak-dispatch & Virtual Power Plant payback programs.',
    summary:
      'Built for estates, hobby farms, heavy workshops, multi-EV fleets, home AI/compute labs, and forward-looking energy power-users who refuse a 20 kW cap. Starting at 24 kW of bifacial glass, 76.8 kWh of heated LiFePO4 battery towers, and 28 kW of stacked parallel hybrid inverters—there is no hard upper ceiling. Scale as much as you want (40 kW, 60 kW, 100+ kW+) completely off-grid OR as a grid-payback powerhouse as Wisconsin compute demand surges.',
    included: [
      'Starting at 24 kW bifacial ground-mount, carport & roof solar — scale as big as you want (40 kW, 60 kW, 100+ kW)',
      'Starting at 76.8 kWh heated 48V LiFePO4 server-rack tower bank (15× modules, stack to 150–300+ kWh)',
      'Starting at 28 kW parallel split-phase hybrid inverters (400A+ service / heavy motor start capable)',
      'Open local telemetry & automated load wizardry (EV fleet, heat pumps, welders, home compute racks)',
      'Auto-start backup generator integration + optional zero-export or We Energies CGS-NM (> 20 kW) engineering',
    ],
    bestFor: [
      'Becoming a grid payback power-user as AI compute demand makes peak power pricier',
      'Large SE Wisconsin properties, hobby farms, heated barns, and 400A estates',
      'Heavy-load workshops (welders, CNCs, compressors) & multi-EV households',
      'Home AI/compute racks & off-grid builders who want zero-ceiling utility sovereignty',
    ],
    carryForward:
      'Infinite Fractal Scaling: Because it runs on the exact same open 48V bus and standard MC4 solar architecture as Tier 01 through Tier 04, every single watt you ever bought from Electric Gnome plugs straight into The Cyber Wizard Ultra—start at 24 kW and keep bolting on new wings as far as you want to go.',
    nextTierName: 'No Upper Ceiling (40 kW · 60 kW · 100+ kW → ???)',
  },
];

export const BATTERY_TRACKS = {
  certified: {
    id: 'certified',
    tag: 'Track A · On-Grid Upgrade Path',
    title: 'UL-Certified Batteries',
    subtitle: 'UL 9540 / UL 9540A / UL 1973 Listed',
    costPerKwh: '~$360–$410 / kWh',
    bestPath: 'Future We Energies Interconnect & Rebates',
    description:
      'Start off-grid today with an EV Solar Setup or Spark Cart, knowing your battery bank already meets Wisconsin residential fire code (IRC/NFPA 855) and We Energies interconnection standards when you tie into the grid later.',
    points: [
      'Passes municipal electrical inspection & utility interconnect smoothly',
      'Qualifies your upgraded grid-tied system for Focus on Energy cash rebates (up to $2,400)',
      'Closed-loop BMS communication with UL 1741 SA / IEEE 1547 hybrid inverters',
      '10-year manufacturer warranty + homeowner insurance peace of mind',
    ],
  },
  offgrid: {
    id: 'offgrid',
    tag: 'Track B · Pure Off-Grid Value Path',
    title: 'Non-Certified Off-Grid Batteries',
    subtitle: 'Grade-A Prismatic LiFePO4 · Heavy-Duty BMS',
    costPerKwh: '~$230–$275 / kWh',
    bestPath: 'Dedicated Off-Grid EV, Shop, Dolly & Homesteads',
    description:
      'Staying completely off the utility meter? Skip the expensive utility-interconnect certification markup and put that budget straight into 30–40% more kilowatt-hours of safe, long-life LiFePO4 storage.',
    points: [
      '30–40% more battery capacity per dollar using the same safe LiFePO4 chemistry',
      'Ideal for rolling dolly carts, dedicated EV chargers, barns, sheds & full off-grid builds',
      'Self-heating winter options built for sub-zero Wisconsin garages and outbuildings',
      'Still 100% modular—stack additional 5.12 kWh / 15 kWh packs anytime as off-grid needs grow',
    ],
  },
};

export const SE_WI_COUNTIES = [
  'Milwaukee County',
  'Waukesha County',
  'Racine County',
  'Kenosha County',
  'Ozaukee County',
  'Washington County',
  'Walworth County',
];

export const BUILD_STEPPER_ITEMS = [
  {
    id: 'solarBlocks',
    name: '2.2 kW Bifacial Solar Block',
    meta: 'Panels + racking + MC4 leads',
    unitCostOffgrid: 1450,
    unitCostCertified: 1450,
    solarKw: 2.2,
    batteryKwh: 0,
    inverterKw: 0,
    max: 45,
    unitLabel: 'blocks',
  },
  {
    id: 'batteryBricks',
    name: '5.12 kWh 48V LiFePO4 Battery Brick',
    meta: 'Server-rack module (Track A UL-Cert or Track B Off-Grid)',
    unitCostOffgrid: 1280,
    unitCostCertified: 1950,
    solarKw: 0,
    batteryKwh: 5.12,
    inverterKw: 0,
    max: 40,
    unitLabel: 'bricks',
  },
  {
    id: 'inverter3k',
    name: '3 kW / 120V Portable Hybrid Inverter',
    meta: 'Pure-sine MPPT · Ideal for Dolly Cart & shed backup',
    unitCostOffgrid: 950,
    unitCostCertified: 1050,
    solarKw: 0,
    batteryKwh: 0,
    inverterKw: 3.0,
    max: 4,
    unitLabel: 'units',
  },
  {
    id: 'inverter6k',
    name: '6.5 kW Split-Phase 240V Hybrid Inverter',
    meta: 'Parallel-ready · Dedicated EV & garage hybrid',
    unitCostOffgrid: 2100,
    unitCostCertified: 2450,
    solarKw: 0,
    batteryKwh: 0,
    inverterKw: 6.5,
    max: 6,
    unitLabel: 'units',
  },
  {
    id: 'inverter12k',
    name: '12 kW / 200A Whole-Home Hybrid Inverter',
    meta: 'Stackable in parallel for 20 kW Max or 24+ kW Ultra',
    unitCostOffgrid: 3850,
    unitCostCertified: 4450,
    solarKw: 0,
    batteryKwh: 0,
    inverterKw: 12.0,
    max: 8,
    unitLabel: 'units',
  },
];

export const BUILD_ADDON_ITEMS = [
  {
    id: 'dollyFrame',
    name: 'Steel Rolling Dolly Frame + Pneumatic Tires',
    cost: 450,
  },
  {
    id: 'evCircuit',
    name: 'Dedicated 240V Level 2 EV Charger Circuit',
    cost: 850,
  },
  {
    id: 'transferPanel',
    name: 'Critical-Loads Transfer Subpanel & Breakers',
    cost: 1250,
  },
  {
    id: 'coldKit',
    name: 'Sub-Zero WI Heated Battery Enclosure Kit',
    cost: 500,
  },
  {
    id: 'carportStructure',
    name: 'Timber & Steel Solar Carport Structure',
    cost: 3600,
  },
];

export const TIER_PRESET_ITEMS = {
  dolly: {
    solarBlocks: 1,
    batteryBricks: 1,
    inverter3k: 1,
    inverter6k: 0,
    inverter12k: 0,
    addons: ['dollyFrame'],
  },
  'ev-solar': {
    solarBlocks: 2,
    batteryBricks: 3,
    inverter3k: 0,
    inverter6k: 1,
    inverter12k: 0,
    addons: ['evCircuit'],
  },
  homestead: {
    solarBlocks: 4,
    batteryBricks: 5,
    inverter3k: 0,
    inverter6k: 0,
    inverter12k: 1,
    addons: ['evCircuit', 'transferPanel'],
  },
  sovereign: {
    solarBlocks: 9,
    batteryBricks: 9,
    inverter3k: 0,
    inverter6k: 0,
    inverter12k: 2,
    addons: ['evCircuit', 'transferPanel', 'coldKit'],
  },
  'arcane-ultra': {
    solarBlocks: 11,
    batteryBricks: 15,
    inverter3k: 0,
    inverter6k: 0,
    inverter12k: 3,
    addons: ['evCircuit', 'transferPanel', 'coldKit'],
  },
};

